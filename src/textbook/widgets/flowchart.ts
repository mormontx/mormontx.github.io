import { btn, buttons, C, cols, note, range, slot, svg, table, text } from '../kit';

/** Add up the even numbers from 1 to n, one symbol at a time. */
export default function (host: HTMLElement) {
  let n0 = 5;
  type S = { at: string; n: number; i: number | ''; total: number | ''; out: string; say: string };
  let steps: S[] = [];
  let k = 0;
  const build = () => {
    steps = [];
    let i: number | '' = '';
    let total: number | '' = '';
    const add = (at: string, say: string, out = '') => steps.push({ at, n: n0, i, total, out, say });
    add('start', 'Start here and follow the arrows.');
    add('in', `Input: n is ${n0}.`);
    i = 1; total = 0;
    add('init', 'Process: i becomes 1 and total becomes 0.');
    for (;;) {
      add('loop', `Decision: is ${i} ≤ ${n0}? ${i <= n0 ? 'Yes, so go into the loop.' : 'No, so leave the loop.'}`);
      if (i > n0) break;
      add('even', `Decision: is ${i} even? ${i % 2 ? 'No, so skip the addition.' : 'Yes.'}`);
      if (i % 2 === 0) { total += i; add('sum', `Process: total becomes ${total}.`); }
      i += 1;
      add('inc', `Process: i becomes ${i}. Go back to the first decision.`);
    }
    add('out', `Output: ${total}.`, String(total));
    add('end', `End. The even numbers from 1 to ${n0} add up to ${total}.`, String(total));
    k = 0;
  };
  const pic = svg(420, 520, 'A flowchart that adds up the even numbers from 1 to n');
  const tab = slot();
  const msg = note();
  const N: Record<string, [string, number, number, number, number, string]> = {
    start: ['oval', 200, 24, 100, 34, 'Start'], in: ['para', 200, 78, 130, 36, 'Input n'], init: ['rect', 200, 134, 170, 36, 'i = 1, total = 0'],
    loop: ['dia', 200, 208, 150, 66, 'i ≤ n ?'], even: ['dia', 200, 300, 150, 66, 'i even ?'], sum: ['rect', 200, 380, 150, 36, 'total = total + i'], inc: ['rect', 200, 446, 130, 36, 'i = i + 1'],
    out: ['para', 350, 300, 120, 36, 'Output total'], end: ['oval', 350, 380, 90, 34, 'End'],
  };
  const draw = () => {
    const s = steps[k];
    const p = (d: string) => `<path d="${d}" fill="none" stroke="#6b5f9d" stroke-width="1.8" marker-end="url(#fc-a)"/>`;
    let o = '<defs><marker id="fc-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#6b5f9d"/></marker></defs>';
    o += p('M200,41 V60') + p('M200,96 V116') + p('M200,152 V175') + p('M200,241 V267') + p('M200,333 V362') + p('M200,398 V428') + p('M125,300 H92 V446 H135') + p('M200,464 V492 H40 V208 H125') + p('M275,208 H350 V282') + p('M350,318 V363');
    o += text(212, 256, 'Yes', 'small', 'start') + text(212, 350, 'Yes', 'small', 'start') + text(110, 292, 'No', 'small') + text(292, 200, 'No', 'small');
    for (const [id, [shape, x, y, w, h, label]] of Object.entries(N)) {
      const on = id === s.at;
      const a = `fill="${on ? C.neon : shape === 'dia' ? C.lilac : shape === 'rect' ? C.paper : '#fff'}" stroke="${on ? C.green : C.purple}" stroke-width="${on ? 3 : 1.6}"`;
      const [l, t] = [x - w / 2, y - h / 2];
      o += shape === 'oval' ? `<rect x="${l}" y="${t}" width="${w}" height="${h}" rx="${h / 2}" ${a}/>` : shape === 'rect' ? `<rect x="${l}" y="${t}" width="${w}" height="${h}" rx="3" ${a}/>` : shape === 'para' ? `<path d="M${l + 14},${t} H${l + w} L${l + w - 14},${t + h} H${l} Z" ${a}/>` : `<path d="M${x},${t} L${l + w},${y} L${x},${t + h} L${l},${y} Z" ${a}/>`;
      o += text(x, y + 5, label);
    }
    pic.draw(o);
    const seen = steps.slice(0, k + 1).filter((q, j, a) => j === 0 || q.i !== a[j - 1].i || q.total !== a[j - 1].total || q.out !== a[j - 1].out || q.at === 'in');
    tab.put(table(['n', 'i', 'total', 'output'], seen.map((q) => [q.at === 'start' ? '' : q.n, q.i, q.total, q.out]), { on: seen.length - 1 }));
    msg.set(s.say);
    next.disabled = all.disabled = k === steps.length - 1;
  };
  const next = btn('Next symbol', () => { k += 1; draw(); }, true);
  const all = btn('Run to the end', () => { k = steps.length - 1; draw(); });
  const col = document.createElement('div');
  col.append(range('Input n', 0, 8, 1, n0, (v) => { n0 = v; build(); draw(); }), tab.el, msg.el);
  tab.el.style.margin = '1rem 0';
  host.append(buttons(next, all, btn('Start again', () => { k = 0; draw(); })), cols(pic.wrap, col));
  build();
  draw();
}
