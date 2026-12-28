import { C, cols, h, line, note, seg, slot, svg, table, text } from '../kit';

const G: Record<string, { f: (a: number, b: number) => number; say: string; not?: boolean; expr: string }> = {
  AND: { f: (a, b) => a & b, say: 'on only when both inputs are on', expr: 'A · B' },
  OR: { f: (a, b) => a | b, say: 'on when at least one input is on', expr: 'A + B' },
  NOT: { f: (a) => 1 - a, say: 'the opposite of its one input', expr: 'A̅' },
  NAND: { f: (a, b) => 1 - (a & b), say: 'off only when both inputs are on', not: true, expr: 'NOT (A · B)' },
  NOR: { f: (a, b) => 1 - (a | b), say: 'on only when both inputs are off', not: true, expr: 'NOT (A + B)' },
  XOR: { f: (a, b) => a ^ b, say: 'on when the inputs are different', expr: 'A ⊕ B' },
  XNOR: { f: (a, b) => 1 - (a ^ b), say: 'on when the inputs are the same', not: true, expr: 'NOT (A ⊕ B)' },
};

/** The standard gate outlines, in a 100 × 80 space. */
export function gatePath(name: string) {
  const s = `fill="#fff" stroke="${C.night}" stroke-width="2.5"`;
  const bubble = (x: number) => `<circle cx="${x + 6}" cy="40" r="6" ${s}/>`;
  if (name === 'NOT') return `<path d="M10,8 L80,40 L10,72 Z" ${s}/>${bubble(80)}`;
  if (name === 'AND' || name === 'NAND') return `<path d="M10,8 H48 A32,32 0 0 1 48,72 H10 Z" ${s}/>${name === 'NAND' ? bubble(80) : ''}`;
  const x = name.startsWith('X') ? `<path d="M0,8 Q18,40 0,72" fill="none" stroke="${C.night}" stroke-width="2.5"/>` : '';
  return `${x}<path d="M10,8 Q28,40 10,72 Q56,72 82,40 Q56,8 10,8 Z" ${s}/>${name === 'NOR' || name === 'XNOR' ? bubble(82) : ''}`;
}

export default function (host: HTMLElement) {
  let g = 'AND';
  let a = 1;
  let b = 0;
  const pic = svg(320, 170, 'A logic gate with its inputs and output');
  const tt = slot();
  const n = note();
  const lamp = (x: number, y: number, v: number, name: string) => `<circle cx="${x}" cy="${y}" r="17" fill="${v ? C.neon : '#fff'}" stroke="${v ? C.green : C.line}" stroke-width="2"/>` + text(x, y + 5, v, 'mono') + text(x, y - 24, name);
  const draw = () => {
    const one = g === 'NOT';
    const q = G[g].f(a, b);
    const wire = (v: number) => (v ? C.green : C.line);
    let o = one ? line(52, 85, 128, 85, wire(a), 4) : line(52, 55, 130, 55, wire(a), 4) + line(52, 115, 130, 115, wire(b), 4);
    o += line(186, 85, 262, 85, wire(q), 4) + `<g transform="translate(110 25) scale(1 1.5)">${gatePath(g)}</g>`;
    o += lamp(36, one ? 85 : 55, a, 'A') + (one ? '' : lamp(36, 128, b, 'B')) + lamp(280, 85, q, 'Q');
    pic.draw(o);
    const rows = one ? [[0], [1]] : [[0, 0], [0, 1], [1, 0], [1, 1]];
    tt.put(table(one ? ['A', 'Q'] : ['A', 'B', 'Q'], rows.map(([x, y = 0]) => (one ? [x, G[g].f(x, 0)] : [x, y, G[g].f(x, y)])), { on: one ? a : a * 2 + b }));
    n.set(`<strong>${g}</strong> is ${G[g].say}. Written ${G[g].expr}.`);
    bb.hidden = one;
    ba.setAttribute('aria-pressed', String(!!a));
    bb.setAttribute('aria-pressed', String(!!b));
  };
  const ba = h('button', { type: 'button', class: 'lab-btn', onclick: () => { a = 1 - a; draw(); } }, 'Flip A');
  const bb = h('button', { type: 'button', class: 'lab-btn', onclick: () => { b = 1 - b; draw(); } }, 'Flip B');
  host.append(seg('Gate', Object.keys(G).map((k) => [k, k] as [string, string]), g, (v) => { g = v; draw(); }), cols(pic.wrap, h('div', {}, tt.el, h('div', { class: 'lab-buttons', style: 'margin-top:1rem' }, ba, bb))), n.el);
  draw();
}
