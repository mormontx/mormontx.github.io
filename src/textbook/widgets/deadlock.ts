import { box, btn, buttons, C, line, note, readouts, row, seg, svg, text } from '../kit';

/** A1.3.5 — Contention, Race Conditions & Deadlock Breaker (Coffman conditions live!). */
export default function (host: HTMLElement) {
  type Policy = 'nolock' | 'naive' | 'ordered' | 'timeout';

  let policy: Policy = 'naive';
  let pStep = 0; // 0..3
  let qStep = 0; // 0..3
  let balance = 100;
  let f1Owner: '' | 'P' | 'Q' = '';
  let f2Owner: '' | 'P' | 'Q' = '';
  let pLocal = 0;
  let qLocal = 0;
  let pWait = '';
  let qWait = '';
  let pDone = false;
  let qDone = false;
  let msg = 'Step <strong>P</strong> and <strong>Q</strong> interactively, or press <strong>Auto-Interleave Trap</strong> to trigger the classic bug.';

  const pic = svg(680, 235, 'Resource-allocation graph showing processes P and Q holding or waiting for File 1 and File 2', 500);
  const r = readouts('Shared Balance (Target $180)', 'Process P', 'Process Q', 'Deadlock?');
  const n = note();

  const reset = () => {
    pStep = 0;
    qStep = 0;
    balance = 100;
    f1Owner = '';
    f2Owner = '';
    pLocal = 0;
    qLocal = 0;
    pWait = '';
    qWait = '';
    pDone = false;
    qDone = false;
    msg =
      policy === 'nolock'
        ? 'No locks! Both P (+$50) and Q (+$30) read balance $100 without coordination. Try interleaving them!'
        : policy === 'naive'
          ? 'Naive locks: P locks File 1→2, while Q locks File 2→1. Step P, then Q, then P, then Q!'
          : policy === 'ordered'
            ? 'Ordered locks: BOTH processes lock File 1 first, then File 2 — breaking Coffman’s circular-wait ring!'
            : 'Timeout & rollback: if a process waits too long, it releases what it holds and retries — breaking No Preemption!';
    draw();
  };

  const stepProcess = (who: 'P' | 'Q') => {
    const isP = who === 'P';
    if (isP ? pDone : qDone) return;
    const add = isP ? 50 : 30;

    if (policy === 'nolock') {
      const s = isP ? pStep : qStep;
      if (s === 0) {
        if (isP) { pLocal = balance; pStep = 1; } else { qLocal = balance; qStep = 1; }
        msg = `${who} read balance <strong>$${balance}</strong> into its private register.`;
      } else if (s === 1) {
        balance = (isP ? pLocal : qLocal) + add;
        if (isP) { pStep = 2; pDone = true; } else { qStep = 2; qDone = true; }
        msg = `${who} wrote back <strong>$${balance}</strong>! ${pDone && qDone && balance !== 180 ? '<strong>✗ LOST UPDATE (Race condition)!</strong> $' + (180 - balance) + ' vanished!' : ''}`;
      }
      draw();
      return;
    }

    // Lock-based policies
    const wantFirst = policy === 'ordered' ? 'F1' : isP ? 'F1' : 'F2';
    const wantSecond = wantFirst === 'F1' ? 'F2' : 'F1';
    const ownerOf = (f: string) => (f === 'F1' ? f1Owner : f2Owner);
    const setOwner = (f: string, v: '' | 'P' | 'Q') => { if (f === 'F1') f1Owner = v; else f2Owner = v; };

    const s = isP ? pStep : qStep;
    if (s === 0) {
      if (ownerOf(wantFirst) === '' || ownerOf(wantFirst) === who) {
        setOwner(wantFirst, who);
        if (isP) { pWait = ''; pStep = 1; } else { qWait = ''; qStep = 1; }
        msg = `${who} locked <strong>${wantFirst === 'F1' ? 'File 1' : 'File 2'}</strong>.`;
      } else {
        if (isP) pWait = wantFirst; else qWait = wantFirst;
        msg = `${who} waits for ${wantFirst === 'F1' ? 'File 1' : 'File 2'} (held by ${ownerOf(wantFirst)}).`;
      }
    } else if (s === 1) {
      if (ownerOf(wantSecond) === '' || ownerOf(wantSecond) === who) {
        setOwner(wantSecond, who);
        if (isP) { pWait = ''; pStep = 2; } else { qWait = ''; qStep = 2; }
        msg = `${who} locked <strong>${wantSecond === 'F1' ? 'File 1' : 'File 2'}</strong>! Ready to update safely.`;
      } else {
        if (isP) pWait = wantSecond; else qWait = wantSecond;
        if (policy === 'timeout') {
          setOwner(wantFirst, '');
          if (isP) { pWait = ''; pStep = 0; } else { qWait = ''; qStep = 0; }
          msg = `<strong>Timeout triggered!</strong> ${who} couldn’t grab ${wantSecond === 'F1' ? 'File 1' : 'File 2'}, so it <strong>released ${wantFirst === 'F1' ? 'File 1' : 'File 2'}</strong> and backed off — breaking deadlock!`;
        } else {
          msg = `${who} waits for ${wantSecond === 'F1' ? 'File 1' : 'File 2'} (held by ${ownerOf(wantSecond)}).`;
        }
      }
    } else if (s === 2) {
      balance += add;
      setOwner('F1', '');
      setOwner('F2', '');
      if (isP) { pWait = ''; pDone = true; pStep = 3; } else { qWait = ''; qDone = true; qStep = 3; }
      msg = `<strong>✓ ${who} committed +$${add}</strong> (balance now $${balance}) and released both locks!`;
    }
    draw();
  };

  const draw = () => {
    const deadlocked = Boolean(pWait && qWait && pWait !== qWait);
    let o = '';

    // Nodes
    o += box(40, 26, 175, 58, pDone ? C.mint : C.night, pDone ? C.green : deadlocked ? C.amber : C.neon, 2, 10);
    o += text(127, 50, 'Process P (+$50)', pDone ? 'mono' : 'mono neon');
    o += text(127, 71, pDone ? 'done' : pWait ? `waits: ${pWait}` : `step ${pStep}`, pDone ? 'small' : 'small pale');

    o += box(465, 146, 175, 58, qDone ? C.mint : C.night, qDone ? C.green : deadlocked ? C.amber : C.neon, 2, 10);
    o += text(552, 170, 'Process Q (+$30)', qDone ? 'mono' : 'mono neon');
    o += text(552, 191, qDone ? 'done' : qWait ? `waits: ${qWait}` : `step ${qStep}`, qDone ? 'small' : 'small pale');

    o += box(465, 26, 175, 58, f1Owner ? C.mint : C.paper, f1Owner ? C.green : C.line, 2, 10);
    o += text(552, 50, 'Account File 1', 'mono');
    o += text(552, 71, f1Owner ? `held by ${f1Owner}` : 'unlocked', 'small');

    o += box(40, 146, 175, 58, f2Owner ? C.mint : C.paper, f2Owner ? C.green : C.line, 2, 10);
    o += text(127, 170, 'Audit File 2', 'mono');
    o += text(127, 191, f2Owner ? `held by ${f2Owner}` : 'unlocked', 'small');

    // Held edges (solid green)
    if (f1Owner === 'P') o += line(215, 55, 465, 55, C.green, 3) + text(340, 44, 'P holds File 1', 'small');
    if (f1Owner === 'Q') o += line(552, 84, 552, 146, C.green, 3) + text(562, 118, 'Q holds', 'small', 'start');
    if (f2Owner === 'Q') o += line(215, 175, 465, 175, C.green, 3) + text(340, 193, 'Q holds File 2', 'small');
    if (f2Owner === 'P') o += line(127, 84, 127, 146, C.green, 3) + text(117, 118, 'P holds', 'small', 'end');

    // Wait edges (dashed purple/amber)
    if (pWait === 'F2') o += line(127, 84, 127, 146, deadlocked ? C.amber : C.purple, 3, '6 4') + text(117, 118, 'P waits!', 'small', 'end');
    if (pWait === 'F1') o += line(215, 55, 465, 55, C.purple, 3, '6 4') + text(340, 44, 'P waits', 'small');
    if (qWait === 'F1') o += line(552, 84, 552, 146, deadlocked ? C.amber : C.purple, 3, '6 4') + text(562, 118, 'Q waits!', 'small', 'start');
    if (qWait === 'F2') o += line(215, 175, 465, 175, C.purple, 3, '6 4') + text(340, 193, 'Q waits', 'small');

    if (deadlocked) {
      o += box(252, 92, 176, 44, '#fef3c7', C.amber, 2.5, 8) + text(340, 119, 'CIRCULAR WAIT!', 'mono');
    }

    pic.draw(o);

    r.set({
      'Shared Balance (Target $180)': `$${balance}${pDone && qDone ? (balance === 180 ? ' ✓' : ' ✗') : ''}`,
      'Process P': pDone ? 'Done' : pWait ? `Blocked (${pWait})` : `Step ${pStep}`,
      'Process Q': qDone ? 'Done' : qWait ? `Blocked (${qWait})` : `Step ${qStep}`,
      'Deadlock?': deadlocked ? 'YES — Frozen!' : 'No',
    });
    n.set(
      deadlocked
        ? '<strong>✗ DEADLOCK!</strong> All 4 Coffman conditions hold: mutual exclusion, hold-and-wait, no preemption, and circular wait (P → File 2 → Q → File 1 → P). Switch to <strong>Ordered Locks</strong> or <strong>Timeout</strong>!'
        : msg,
    );
  };

  host.append(
    row(
      seg(
        'Locking policy',
        [
          ['nolock', 'No Locks'],
          ['naive', 'Naive (P:1→2, Q:2→1)'],
          ['ordered', 'Ordered (Both 1→2)'],
          ['timeout', 'Timeout & Rollback'],
        ],
        policy,
        (v) => {
          policy = v;
          reset();
        },
      ),
    ),
    buttons(
      btn('Step P (+$50)', () => stepProcess('P'), true),
      btn('Step Q (+$30)', () => stepProcess('Q'), true),
      btn('Auto-Interleave Trap', () => {
        reset();
        if (policy === 'nolock') {
          stepProcess('P');
          stepProcess('Q');
          stepProcess('P');
          stepProcess('Q');
        } else {
          stepProcess('P');
          stepProcess('Q');
          stepProcess('P');
          stepProcess('Q');
        }
      }),
      btn('Reset', reset),
    ),
    pic.wrap,
    r.el,
    n.el,
  );
  draw();
}
