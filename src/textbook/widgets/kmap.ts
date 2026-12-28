import { btn, buttons, C, cols, h, note, seg, slot, table } from '../kit';

/** Karnaugh map with an exact minimiser (prime implicants, then smallest cover). */
interface Imp { bits: number; mask: number }
const covers = (p: Imp, m: number) => (m & ~p.mask) === p.bits;

export function minimise(ones: number[], n: number): Imp[] {
  let level: Imp[] = ones.map((m) => ({ bits: m, mask: 0 }));
  const primes: Imp[] = [];
  while (level.length) {
    const used = new Set<Imp>();
    const next = new Map<string, Imp>();
    for (const a of level)
      for (const b of level) {
        const d = a.bits ^ b.bits;
        if (a !== b && a.mask === b.mask && d && !(d & (d - 1))) {
          used.add(a).add(b);
          const m = { bits: a.bits & ~d, mask: a.mask | d };
          next.set(`${m.bits}/${m.mask}`, m);
        }
      }
    primes.push(...level.filter((x) => !used.has(x)));
    level = [...next.values()];
  }
  const size = (p: Imp) => p.mask.toString(2).replace(/0/g, '').length;
  primes.sort((a, b) => size(b) - size(a));
  let best: Imp[] | null = null;
  const cost = (c: Imp[]) => c.length * 100 + c.reduce((t, p) => t + n - size(p), 0);
  const search = (left: number[], chosen: Imp[]) => {
    if (best && cost(chosen) >= cost(best)) return;
    if (!left.length) { best = chosen; return; }
    for (const p of primes) if (covers(p, left[0])) search(left.filter((m) => !covers(p, m)), [...chosen, p]);
  };
  search(ones, []);
  return best ?? [];
}

const GRAY = [0, 1, 3, 2];
const TINT = ['#bbf7d0', '#e9d5ff', '#fde68a', '#bfdbfe', '#fecdd3', '#ccfbf1', '#fed7aa', '#ddd6fe'];

export default function (host: HTMLElement) {
  let n = 3;
  let on = new Set([1, 3, 5, 7, 6]);
  const map = slot();
  const tt = slot();
  const out = note();
  const names = () => ['A', 'B', 'C', 'D'].slice(0, n);
  const term = (p: Imp) => names().map((v, i) => { const b = 1 << (n - 1 - i); return p.mask & b ? '' : p.bits & b ? v : `<span style="text-decoration:overline">${v}</span>`; }).join('') || '1';
  const draw = () => {
    const ones = [...on].filter((m) => m < 2 ** n).sort((a, b) => a - b);
    const groups = minimise(ones, n);
    const rowsN = n === 3 ? [0, 1] : GRAY;
    const lab = (v: number, w: number) => v.toString(2).padStart(w, '0');
    map.put(
      h('div', { class: 'wg-scroll' }, h('table', { class: 'wg-table', style: 'width:auto' },
        h('tr', {}, h('th', {}, n === 3 ? 'A \\ BC' : 'AB \\ CD'), ...GRAY.map((c) => h('th', {}, lab(c, 2)))),
        ...rowsN.map((r) => h('tr', {}, h('th', {}, lab(r, n - 2)), ...GRAY.map((c) => {
          const m = (r << 2) | c;
          const mine = groups.map((g, i) => (covers(g, m) ? TINT[i % 8] : '')).filter(Boolean);
          const bg = mine.length > 1 ? `linear-gradient(135deg, ${mine.map((x, i) => `${x} ${(100 * i) / mine.length}% ${(100 * (i + 1)) / mine.length}%`).join(', ')})` : mine[0] ?? '#fff';
          return h('td', { style: `padding:0.2rem;background:${bg}` }, h('button', { type: 'button', class: 'wg-cell', style: 'background:transparent;border-color:transparent', 'aria-label': `${names().join('')} = ${lab(m, n)}`, 'aria-pressed': undefined, onclick: () => { if (on.has(m)) on.delete(m); else on.add(m); draw(); } }, on.has(m) ? 1 : 0));
        }))),
      )),
    );
    tt.put(table([...names(), 'Q'], Array.from({ length: 2 ** n }, (_, m) => [...lab(m, n), on.has(m) ? 1 : 0]), { cell: (r, c) => (c === n && on.has(r) ? 'is-on' : '') }));
    out.set(ones.length === 0 ? 'No 1s: <strong>Q = 0</strong>.' : `Smallest expression: <strong style="font-size:1.25em">Q = ${groups.map(term).join(' + ')}</strong><br>${ones.length} ones in ${groups.length} group${groups.length === 1 ? '' : 's'}. ${groups.map((g, i) => `<span style="background:${TINT[i % 8]};padding:0 .35em;border-radius:4px">${term(g)}</span>`).join(' ')}`);
  };
  host.append(
    seg('Variables', [[3, 'A, B, C'], [4, 'A, B, C, D']] as [number, string][], n, (v) => { n = v; on = new Set(v === 3 ? [1, 3, 5, 7, 6] : [0, 2, 8, 10, 5, 7, 13, 15]); draw(); }),
    cols(h('div', {}, map.el, h('div', { style: 'margin-top:1rem' }, out.el)), tt.el),
    buttons(btn('Clear', () => { on.clear(); draw(); }), btn('Checkerboard', () => { on = new Set(Array.from({ length: 2 ** n }, (_, m) => m).filter((m) => m.toString(2).replace(/0/g, '').length % 2)); draw(); })),
  );
  draw();
  void C;
}
