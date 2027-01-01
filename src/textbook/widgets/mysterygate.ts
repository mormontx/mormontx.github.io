import { box, btn, buttons, C, h, line, note, readouts, row, seg, svg, table, text } from '../kit';

/** A1.2.3 — Black-Box Chip Detective & Half-Adder Wiring Puzzle. */
export default function (host: HTMLElement) {
  type GateName = 'AND' | 'OR' | 'XOR' | 'NAND' | 'NOR' | 'XNOR';
  const GATES: Record<GateName, (a: number, b: number) => number> = {
    AND: (a, b) => a & b,
    OR: (a, b) => a | b,
    XOR: (a, b) => a ^ b,
    NAND: (a, b) => 1 - (a & b),
    NOR: (a, b) => 1 - (a | b),
    XNOR: (a, b) => 1 - (a ^ b),
  };
  const ORDER: GateName[] = ['XOR', 'NAND', 'AND', 'NOR', 'XNOR', 'OR'];

  let mode: 'detective' | 'adder' = 'detective';
  let chipIdx = 0;
  let a = 0;
  let b = 0;
  let tested = new Set<string>(['00']);
  let guessMsg = '';
  let sumGate: GateName = 'OR';
  let carryGate: GateName = 'AND';

  const pic = svg(640, 150, 'Interactive black-box logic chip and half-adder wiring puzzle', 460);
  const labHost = h('div', {});
  const controlsHost = h('div', {});
  const r = readouts('Mode', 'Pairs Tested', 'Inputs Now', 'Status');
  const n = note();

  const drawDetective = () => {
    const secret = ORDER[chipIdx];
    const fn = GATES[secret];
    const out = fn(a, b);
    tested.add(`${a}${b}`);

    // Matching gates given observations so far
    const candidates = (Object.keys(GATES) as GateName[]).filter((g) =>
      [...tested].every((k) => GATES[g](Number(k[0]), Number(k[1])) === fn(Number(k[0]), Number(k[1]))),
    );

    let o = line(140, 48, 250, 48, a ? C.neon : C.line, a ? 3.5 : 2);
    o += line(140, 102, 250, 102, b ? C.neon : C.line, b ? 3.5 : 2);
    o += line(390, 75, 500, 75, out ? C.neon : C.line, out ? 3.5 : 2);
    o += box(250, 28, 140, 94, C.night, C.neon, 2.5, 12);
    o += text(320, 68, `CHIP #${chipIdx + 1}`, 'mono neon');
    o += text(320, 94, '?', 'small pale');
    o += `<circle cx="122" cy="48" r="18" fill="${a ? C.neon : '#fff'}" stroke="${a ? C.green : C.purple}" stroke-width="2"/>` + text(122, 53, `A=${a}`, 'mono');
    o += `<circle cx="122" cy="102" r="18" fill="${b ? C.neon : '#fff'}" stroke="${b ? C.green : C.purple}" stroke-width="2"/>` + text(122, 107, `B=${b}`, 'mono');
    o += `<circle cx="520" cy="75" r="21" fill="${out ? C.neon : '#fff'}" stroke="${out ? C.green : C.line}" stroke-width="2.5"/>` + text(520, 80, out, 'mono');
    o += text(520, 118, 'Output Q', 'small');
    pic.draw(o);

    const rows = [
      [0, 0],
      [0, 1],
      [1, 0],
      [1, 1],
    ].map(([ia, ib]) => {
      const seen = tested.has(`${ia}${ib}`);
      return [String(ia), String(ib), seen ? String(fn(ia, ib)) : 'untested'];
    });

    labHost.replaceChildren(
      table(['A', 'B', 'Observed Q'], rows, {
        cell: (ri, ci) => {
          const pairs = ['00', '01', '10', '11'];
          return ci === 2 && tested.has(pairs[ri]) ? 'is-on' : '';
        },
      }),
    );

    controlsHost.replaceChildren(
      buttons(
        btn(`Toggle A (${a})`, () => {
          a = 1 - a;
          draw();
        }, a === 1),
        btn(`Toggle B (${b})`, () => {
          b = 1 - b;
          draw();
        }, b === 1),
        ...(Object.keys(GATES) as GateName[]).map((g) =>
          btn(`Guess: ${g}`, () => {
            if (g === secret) {
              guessMsg =
                candidates.length > 1
                  ? `<strong>Lucky guess — ${g} is right, but NOT yet proven!</strong> ${candidates.join(' and ')} still match all ${tested.size} test(s) you ran. Test more pairs to rule out lookalikes!`
                  : `<strong>✓ Proven by experiment!</strong> Chip #${chipIdx + 1} is <strong>${secret}</strong> — no other gate matches all ${tested.size} observed rows.`;
            } else {
              const conflict = [...tested].find((k) => GATES[g](Number(k[0]), Number(k[1])) !== fn(Number(k[0]), Number(k[1])));
              guessMsg = conflict
                ? `<strong>✗ Falsified!</strong> ${g} predicts <code>${GATES[g](Number(conflict[0]), Number(conflict[1]))}</code> for (${conflict[0]}, ${conflict[1]}), but the chip output <code>${fn(Number(conflict[0]), Number(conflict[1]))}</code>.`
                : `<strong>Not ruled out yet — ${g} matches so far, but isn’t the chip!</strong> Test another (A, B) input pair to split ${candidates.join(' vs ')}.`;
            }
            draw();
          }),
        ),
      ),
    );

    r.set({
      Mode: `Chip #${chipIdx + 1}`,
      'Pairs Tested': `${tested.size} / 4`,
      'Inputs Now': `A=${a}, B=${b} → ${out}`,
      Status: candidates.length === 1 ? 'Uniquely pinned down!' : `${candidates.length} gates still fit`,
    });
    n.set(guessMsg || `Toggle A and B to collect empirical rows. Right now <strong>${candidates.length}</strong> candidate gates (${candidates.join(', ')}) agree with your notebook.`);
  };

  const drawAdder = () => {
    const pairs: [number, number][] = [[0, 0], [0, 1], [1, 0], [1, 1]];
    let right = 0;
    const rows = pairs.map(([ia, ib]) => {
      const wantS = ia ^ ib;
      const wantC = ia & ib;
      const gotS = GATES[sumGate](ia, ib);
      const gotC = GATES[carryGate](ia, ib);
      const ok = gotS === wantS && gotC === wantC;
      if (ok) right += 1;
      return [
        `${ia} + ${ib}`,
        `S=${wantS}, C=${wantC}`,
        `S=${gotS}, C=${gotC}`,
        ok ? 'MATCH' : 'MISMATCH',
      ];
    });

    let o = box(80, 20, 190, 48, C.night, sumGate === 'XOR' ? C.neon : C.purple, 2, 10) + text(175, 49, `Sum = ${sumGate}(A, B)`, 'mono neon');
    o += box(80, 84, 190, 48, C.night, carryGate === 'AND' ? C.neon : C.purple, 2, 10) + text(175, 113, `Carry = ${carryGate}(A, B)`, 'mono neon');
    o += line(270, 44, 410, 44, sumGate === 'XOR' ? C.green : C.purple, 2.5);
    o += line(270, 108, 410, 108, carryGate === 'AND' ? C.green : C.purple, 2.5);
    o += box(410, 22, 160, 108, right === 4 ? C.mint : '#fef3c7', right === 4 ? C.green : C.amber, 2, 12);
    o += text(490, 68, `${right} / 4 rows`, 'mono');
    o += text(490, 96, right === 4 ? 'HALF ADDER WORKS' : 'Keep wiring!', 'small');
    pic.draw(o);

    labHost.replaceChildren(
      table(['Add', 'Target', 'Your Circuit', 'Check'], rows, {
        cell: (ri, ci) => {
          if (ci !== 3) return '';
          return rows[ri][3] === 'MATCH' ? 'is-on' : 'is-bad';
        },
      }),
    );

    controlsHost.replaceChildren(
      row(
        seg('Sum gate', [['AND', 'AND'], ['OR', 'OR'], ['XOR', 'XOR'], ['NAND', 'NAND']], sumGate, (v) => { sumGate = v; draw(); }),
        seg('Carry gate', [['AND', 'AND'], ['OR', 'OR'], ['XOR', 'XOR'], ['NOR', 'NOR']], carryGate, (v) => { carryGate = v; draw(); }),
      ),
    );

    r.set({
      Mode: 'Half-Adder Puzzle',
      'Pairs Tested': 'All 4',
      'Inputs Now': `${sumGate} / ${carryGate}`,
      Status: right === 4 ? 'Solved!' : `${4 - right} row(s) wrong`,
    });
    n.set(
      right === 4
        ? '<strong>✓ You built a binary adder out of switches!</strong> <code>Sum = A XOR B</code> and <code>Carry = A AND B</code>. That exact 2-gate pair is the seed of every CPU ALU.'
        : 'Look at <code>1 + 1 = 10₂</code> (Sum=0, Carry=1). Only one gate gives 0 for (1,1) while giving 1 for (0,1) and (1,0)!',
    );
  };

  const draw = () => (mode === 'detective' ? drawDetective() : drawAdder());

  host.append(
    row(
      seg('Activity', [['detective', 'Mystery Chip Detective'], ['adder', 'Half-Adder Puzzle']], mode, (v) => {
        mode = v;
        guessMsg = '';
        draw();
      }),
      seg(
        'Mystery chip',
        ORDER.map((_, i) => [String(i), `#${i + 1}`] as [string, string]),
        String(chipIdx),
        (v) => {
          chipIdx = Number(v);
          mode = 'detective';
          tested = new Set(['00']);
          a = 0;
          b = 0;
          guessMsg = '';
          draw();
        },
      ),
    ),
    pic.wrap,
    controlsHost,
    labHost,
    r.el,
    n.el,
  );
  draw();
}
