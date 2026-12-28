import { btn, buttons, cols, h, note, readouts, slot, table } from '../kit';

/** Three cache lines, least recently used thrown out. */
export default function (host: HTMLElement) {
  let lines: number[] = [];
  let hits = 0;
  let total = 0;
  let last = -1;
  const r = readouts('Requests', 'Hits', 'Hit rate', 'Time so far');
  const n = note('Ask for an address. The cache starts empty, so the first request must miss.');
  const view = slot();
  let time = 0;
  const get = (a: number) => {
    total += 1;
    last = a;
    if (lines.includes(a)) {
      hits += 1;
      time += 1;
      lines = [a, ...lines.filter((x) => x !== a)];
      n.set(`<strong>Cache hit.</strong> Address ${a} was already in the cache: about 1 ns.`);
    } else {
      time += 100;
      const out = lines.length === 3 ? lines[2] : null;
      lines = [a, ...lines].slice(0, 3);
      n.set(`<strong>Cache miss.</strong> Address ${a} had to come from RAM: about 100 ns.${out === null ? '' : ` The cache was full, so address ${out}, unused for longest, was thrown out.`}`);
    }
    draw();
  };
  const draw = () => {
    r.set({ Requests: total, Hits: hits, 'Hit rate': total ? `${Math.round((100 * hits) / total)}%` : '—', 'Time so far': `${time} ns` });
    view.put(table(['Cache line', 'Holds address'], [0, 1, 2].map((i) => [i === 0 ? 'newest' : i === 2 ? 'oldest' : 'middle', lines[i] ?? 'empty']), { on: lines.indexOf(last) }));
  };
  const run = (seq: number[]) => seq.forEach(get);
  host.append(
    cols(
      h('div', {}, h('p', { class: 'meta' }, 'Ask for an address'), h('div', { class: 'wg-bits' }, ...[0, 1, 2, 3, 4, 5].map((a) => h('button', { type: 'button', class: 'wg-cell', onclick: () => get(a) }, a)))),
      view.el,
    ),
    buttons(btn('Loop over 0, 1, 2 four times', () => run([0, 1, 2, 0, 1, 2, 0, 1, 2, 0, 1, 2]), true), btn('Loop over 0 to 5 twice', () => run([0, 1, 2, 3, 4, 5, 0, 1, 2, 3, 4, 5])), btn('Reset', () => { lines = []; hits = total = time = 0; last = -1; n.set('Empty again.'); draw(); })),
    r.el,
    n.el,
  );
  draw();
}
