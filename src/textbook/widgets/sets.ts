import { C, h, note, seg, svg, text } from '../kit';

export default function (host: HTMLElement) {
  const names = ['Ana', 'Ben', 'Cem', 'Dalia', 'Emre', 'Farida'];
  const inA = new Set([0, 1, 2, 3]);
  const inB = new Set([2, 3, 4]);
  let op = 'union';
  const pic = svg(620, 250, 'Two sets drawn as overlapping circles', 460);
  const n = note();
  const grid = h('div', {});
  const R: Record<string, { f: (a: boolean, b: boolean) => boolean; py: string; java: string; say: string }> = {
    union: { f: (a, b) => a || b, py: 'chess | music', java: 'a.addAll(b)', say: 'in either club' },
    inter: { f: (a, b) => a && b, py: 'chess & music', java: 'a.retainAll(b)', say: 'in both clubs' },
    diff: { f: (a, b) => a && !b, py: 'chess - music', java: 'a.removeAll(b)', say: 'in chess but not music' },
  };
  const draw = () => {
    const on = (a: boolean, b: boolean) => R[op].f(a, b);
    let o = `<defs><clipPath id="vs-a"><circle cx="240" cy="125" r="108"/></clipPath></defs><circle cx="240" cy="125" r="108" fill="${on(true, false) ? '#bbf7d0' : '#fff'}"/><circle cx="380" cy="125" r="108" fill="${on(false, true) ? '#bbf7d0' : '#fff'}"/><circle cx="380" cy="125" r="108" clip-path="url(#vs-a)" fill="${on(true, true) ? '#bbf7d0' : '#fff'}"/><circle cx="240" cy="125" r="108" fill="none" stroke="${C.purple}" stroke-width="3"/><circle cx="380" cy="125" r="108" fill="none" stroke="${C.green}" stroke-width="3"/>` + text(120, 24, 'chess') + text(500, 24, 'music');
    const count = [0, 0, 0, 0];
    names.forEach((m, i) => { const z = inA.has(i) ? (inB.has(i) ? 1 : 0) : inB.has(i) ? 2 : 3; o += text([185, 310, 435, 575][z], 80 + count[z]++ * 24, m, z === 3 ? 'small' : ''); });
    pic.draw(o);
    const res = names.filter((_, i) => on(inA.has(i), inB.has(i)));
    const sub = [...inA].every((x) => inB.has(x));
    const sup = [...inB].every((x) => inA.has(x));
    n.set(`<code>${R[op].py}</code> in Python, <code>${R[op].java}</code> in Java: everyone ${R[op].say}. <strong>{${res.join(', ')}}</strong><br>${sub && sup ? 'The two sets are equal, so each is a subset of the other.' : sub ? 'chess is a <strong>subset</strong> of music.' : sup ? 'chess is a <strong>superset</strong> of music.' : 'Neither is a subset of the other.'}`);
    grid.replaceChildren(...([['Chess', inA], ['Music', inB]] as [string, Set<number>][]).map(([t, s]) => h('div', { class: 'wg-bits', style: 'margin-bottom:.5rem;align-items:center' }, h('strong', { style: 'width:4rem' }, t), ...names.map((m, i) => h('button', { type: 'button', class: 'wg-cell', style: 'font-size:.85rem;height:2.3rem', 'aria-pressed': String(s.has(i)), onclick: () => { if (s.has(i)) s.delete(i); else s.add(i); draw(); } }, m)))));
  };
  host.append(seg('Operation', [['union', 'Union'], ['inter', 'Intersection'], ['diff', 'Difference']] as [string, string][], op, (v) => { op = v; draw(); }), pic.wrap, grid, n.el);
  draw();
}
