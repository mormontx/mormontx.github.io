import { C, note, range, slot, svg, table, text } from '../kit';

const F: [string, (n: number) => number, string, string][] = [
  ['O(1)', () => 1, 'read one array element', '#0f766e'],
  ['O(log n)', (n) => Math.max(1, Math.ceil(Math.log2(n + 1))), 'binary search', C.green],
  ['O(n)', (n) => n, 'linear search', '#2563eb'],
  ['O(n log n)', (n) => Math.round(n * Math.log2(Math.max(2, n))), 'quicksort, on average', '#d97706'],
  ['O(n²)', (n) => n * n, 'bubble sort', C.purple],
  ['O(2ⁿ)', (n) => 2 ** n, 'trying every subset', '#be123c'],
];
const big = (v: number) => (v < 1e6 ? Math.round(v).toLocaleString('en') : v < 1e15 ? `${(v / 10 ** Math.floor(Math.log10(v))).toFixed(1)} × 10^${Math.floor(Math.log10(v))}` : `about 10^${Math.floor(Math.log10(v))}`);
const time = (v: number) => { const s = v / 1e8; return s < 1e-3 ? 'an instant' : s < 1 ? `${(s * 1000).toFixed(0)} ms` : s < 120 ? `${s.toFixed(0)} s` : s < 172800 ? `${(s / 3600).toFixed(1)} hours` : s < 3.15e9 ? `${(s / 86400).toFixed(0)} days` : s < 3e17 ? `${big(s / 3.15e7)} years` : 'longer than the age of the universe'; };

export default function (host: HTMLElement) {
  const NS = [5, 10, 20, 30, 50, 100, 1000, 10000, 100000, 1000000];
  let n = 20;
  const pic = svg(620, 270, 'How the number of steps grows with n for six kinds of algorithm', 440);
  const tab = slot();
  const msg = note();
  const draw = () => {
    const top = 100;
    const X = (v: number) => 50 + (v / 20) * 470;
    const Y = (v: number) => 240 - (v / top) * 220;
    let o = `<path d="M50,15 V240 H525" fill="none" stroke="${C.line}" stroke-width="1.5"/>` + text(525, 260, 'n = 20', 'small', 'end') + text(50, 260, '0', 'small') + text(44, 24, '100', 'small', 'end') + text(56, 12, 'steps', 'small', 'start');
    for (const [name, f, , col] of F) {
      const p: string[] = [];
      let end: [number, number] = [0, 0];
      for (let v = 1; v <= 20; v += 0.25) { const y = name === 'O(log n)' ? Math.log2(v + 1) : name === 'O(n log n)' ? v * Math.log2(Math.max(1, v)) : f(v); if (y > top) break; end = [X(v), Y(y)]; p.push(`${end[0].toFixed(1)},${end[1].toFixed(1)}`); }
      o += `<polyline points="${p.join(' ')}" fill="none" stroke="${col}" stroke-width="3"/><text x="${end[0] + 6}" y="${Math.max(24, end[1] + (name === 'O(1)' ? 3 : name === 'O(log n)' ? -5 : 4))}" style="fill:${col}">${name}</text>`;
    }
    pic.draw(o);
    tab.put(table(['Growth', 'Example', `Steps when n = ${n.toLocaleString('en')}`, 'At 100 million steps a second'], F.map(([a, f, ex]) => [a, ex, big(n > 1000 && a === 'O(2ⁿ)' ? Infinity : f(n)).replace('Infinity', 'over 10^300').replace('about 10^over', 'over'), n > 1000 && a === 'O(2ⁿ)' ? 'longer than the age of the universe' : time(f(n))])));
    msg.set(n <= 20 ? 'With a small n, everything is quick. Slide right.' : n >= 100000 ? 'At this size O(n²) is already painful, while O(log n) has barely moved.' : 'Doubling n doubles O(n), quadruples O(n²), and adds a single step to O(log n).');
  };
  host.append(pic.wrap, range('Items, n', 0, NS.length - 1, 1, 2, (v) => { n = NS[v]; draw(); }, (v) => NS[v].toLocaleString('en')), tab.el, msg.el);
  draw();
}
