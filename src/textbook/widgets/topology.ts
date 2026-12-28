import { btn, buttons, C, note, seg, svg, text } from '../kit';

type Net = { nodes: [number, number, string][]; edges: [number, number][] };
const ring = (n: number, cx: number, cy: number, r: number) => Array.from({ length: n }, (_, i) => [cx + r * Math.cos((2 * Math.PI * i) / n - Math.PI / 2), cy + r * Math.sin((2 * Math.PI * i) / n - Math.PI / 2)]);
const NETS: Record<string, Net> = {
  star: { nodes: [[300, 150, 'switch'], ...ring(6, 300, 150, 118).map(([x, y], i) => [x, y, `PC ${i + 1}`] as [number, number, string])], edges: Array.from({ length: 6 }, (_, i) => [0, i + 1] as [number, number]) },
  mesh: { nodes: ring(6, 300, 150, 118).map(([x, y], i) => [x, y, `PC ${i + 1}`]), edges: Array.from({ length: 6 }, (_, i) => Array.from({ length: 5 - i }, (_, j) => [i, i + j + 1] as [number, number])).flat() },
  hybrid: {
    nodes: [[210, 150, 'switch A'], [390, 90, 'switch B'], [390, 210, 'switch C'], [80, 70, 'PC 1'], [80, 150, 'PC 2'], [80, 230, 'PC 3'], [520, 50, 'PC 4'], [520, 120, 'PC 5'], [520, 185, 'PC 6'], [520, 255, 'PC 7']],
    edges: [[0, 1], [0, 2], [1, 2], [0, 3], [0, 4], [0, 5], [1, 6], [1, 7], [2, 8], [2, 9]],
  },
};
const SAY: Record<string, string> = {
  star: 'Every device has one cable to a central switch. Cheap and easy to extend, but the switch is a single point of failure.',
  mesh: 'Every device is joined to every other. Very hard to cut off, but the cables grow as n(n − 1)/2: six devices need 15, and sixty would need 1,770.',
  hybrid: 'Three stars whose switches are joined in a small mesh. Any one link between switches can fail. This is how most buildings are wired.',
};

export default function (host: HTMLElement) {
  let kind = 'star';
  let deadN = new Set<number>();
  let deadE = new Set<number>();
  const pic = svg(600, 300, 'A network of devices and cables. Click one to break it.', 460);
  const n = note();
  const draw = () => {
    const net = NETS[kind];
    const ok = (i: number) => !deadN.has(i);
    const live = net.edges.filter(([a, b], i) => !deadE.has(i) && ok(a) && ok(b));
    const pcs = net.nodes.map((_, i) => i).filter((i) => net.nodes[i][2].startsWith('PC') && ok(i));
    const reach = (from: number) => {
      const seen = new Set([from]);
      const todo = [from];
      while (todo.length) { const x = todo.pop()!; for (const [a, b] of live) for (const y of a === x ? [b] : b === x ? [a] : []) if (!seen.has(y)) { seen.add(y); todo.push(y); } }
      return seen;
    };
    let good = 0;
    let all = 0;
    pcs.forEach((a, i) => { const r = reach(a); pcs.slice(i + 1).forEach((b) => { all += 1; if (r.has(b)) good += 1; }); });
    let o = net.edges.map(([a, b], i) => {
      const [p, q] = [net.nodes[a], net.nodes[b]];
      const cut = deadE.has(i) || !ok(a) || !ok(b);
      const l = `x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}"`;
      return `<g data-e="${i}" style="cursor:pointer"><line ${l} stroke="transparent" stroke-width="16"/><line ${l} stroke="${cut ? '#d6c6ea' : C.green}" stroke-width="${cut ? 1.5 : 3}"${cut ? ' stroke-dasharray="4 6"' : ''}/></g>`;
    }).join('');
    o += net.nodes.map(([x, y, name], i) => {
      const sw = name.startsWith('sw');
      const f = !ok(i) ? '#fff' : sw ? C.night : C.lilac;
      return `<g data-n="${i}" style="cursor:pointer"><rect x="${x - 33}" y="${y - 15}" width="66" height="30" rx="${sw ? 6 : 15}" fill="${f}" stroke="${ok(i) ? C.purple : '#d6c6ea'}" stroke-width="2"${ok(i) ? '' : ' stroke-dasharray="4 4"'}/>${text(x, y + 5, name, ok(i) && sw ? 'neon' : ok(i) ? '' : 'small')}</g>`;
    }).join('');
    pic.draw(o);
    n.set(`${SAY[kind]}<br><strong>${net.edges.length} cables. ${good} of ${all} pairs of working computers can still talk.</strong>${deadN.size + deadE.size ? '' : ' Click a cable or a device to break it.'}`);
  };
  pic.el.addEventListener('click', (e) => {
    const t = (e.target as Element).closest<SVGGElement>('[data-n],[data-e]');
    if (!t) return;
    const flip = (s: Set<number>, v: number) => (s.has(v) ? s.delete(v) : s.add(v));
    if (t.dataset.n) flip(deadN, Number(t.dataset.n)); else flip(deadE, Number(t.dataset.e));
    draw();
  });
  const mend = () => { deadN = new Set(); deadE = new Set(); draw(); };
  host.append(seg('Topology', [['star', 'Star'], ['mesh', 'Mesh'], ['hybrid', 'Hybrid']] as [string, string][], kind, (v) => { kind = v; mend(); }), pic.wrap, buttons(btn('Break a cable', () => { const l = NETS[kind].edges.findIndex((_, i) => !deadE.has(i)); if (l >= 0) deadE.add(l); draw(); }, true), btn('Break a switch or computer', () => { const l = NETS[kind].nodes.findIndex((_, i) => !deadN.has(i)); if (l >= 0) deadN.add(l); draw(); }), btn('Mend everything', mend)), n.el);
  draw();
}
