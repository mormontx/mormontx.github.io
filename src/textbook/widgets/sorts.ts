import { btn, buttons, C, note, readouts, row, seg, svg, text } from '../kit';

type F = { a: number[]; hot: number[]; done: number[]; cmp: number; swp: number; say: string };
const DATA: Record<string, number[]> = { mixed: [6, 3, 8, 1, 7, 2, 5, 4], nearly: [1, 2, 4, 3, 5, 6, 7, 8], reversed: [8, 7, 6, 5, 4, 3, 2, 1] };

function bubble(src: number[]): F[] {
  const a = [...src];
  const f: F[] = [];
  let [cmp, swp] = [0, 0];
  const n = a.length;
  for (let p = 0; p < n - 1; p += 1) {
    let swapped = false;
    const done = Array.from({ length: p }, (_, i) => n - 1 - i);
    for (let i = 0; i < n - 1 - p; i += 1) {
      cmp += 1;
      const sw = a[i] > a[i + 1];
      f.push({ a: [...a], hot: [i, i + 1], done, cmp, swp, say: `Pass ${p + 1}: compare ${a[i]} and ${a[i + 1]}. ${sw ? 'Wrong order, so swap.' : 'Right order, leave them.'}` });
      if (sw) { [a[i], a[i + 1]] = [a[i + 1], a[i]]; swp += 1; swapped = true; }
    }
    if (!swapped) { f.push({ a: [...a], hot: [], done: a.map((_, i) => i), cmp, swp, say: `<strong>Sorted.</strong> Pass ${p + 1} made no swaps, so bubble sort stops early.` }); return f; }
  }
  f.push({ a: [...a], hot: [], done: a.map((_, i) => i), cmp, swp, say: '<strong>Sorted.</strong> After each pass, the largest value left had bubbled to the end.' });
  return f;
}
function selection(src: number[]): F[] {
  const a = [...src];
  const f: F[] = [];
  let [cmp, swp] = [0, 0];
  for (let p = 0; p < a.length - 1; p += 1) {
    let m = p;
    const done = Array.from({ length: p }, (_, i) => i);
    for (let i = p + 1; i < a.length; i += 1) {
      cmp += 1;
      f.push({ a: [...a], hot: [m, i], done, cmp, swp, say: `Pass ${p + 1}: smallest so far is ${a[m]}. Compare it with ${a[i]}.${a[i] < a[m] ? ` ${a[i]} is the new smallest.` : ''}` });
      if (a[i] < a[m]) m = i;
    }
    if (m !== p) { [a[m], a[p]] = [a[p], a[m]]; swp += 1; }
    f.push({ a: [...a], hot: [p], done, cmp, swp, say: `End of pass ${p + 1}: ${a[p]} goes to position ${p}.` });
  }
  f.push({ a: [...a], hot: [], done: a.map((_, i) => i), cmp, swp, say: '<strong>Sorted.</strong> Selection sort always makes the same number of comparisons, but at most one swap a pass.' });
  return f;
}

export default function (host: HTMLElement) {
  let alg = 'bubble';
  let data = 'mixed';
  let k = 0;
  let f: F[] = [];
  let timer = 0;
  const pic = svg(620, 230, 'The list as bars, with the two being compared highlighted', 460);
  const r = readouts('Comparisons', 'Swaps');
  const n = note();
  const stop = () => { clearInterval(timer); timer = 0; play.textContent = 'Play'; };
  const load = () => { stop(); f = (alg === 'bubble' ? bubble : selection)(DATA[data]); k = 0; draw(); };
  const draw = () => {
    const s = f[k];
    pic.draw(s.a.map((v, i) => { const x = 30 + i * 71; const h = v * 22; return `<rect x="${x}" y="${195 - h}" width="58" height="${h}" rx="5" fill="${s.hot.includes(i) ? C.neon : s.done.includes(i) ? C.night : '#d8b4fe'}" stroke="${s.hot.includes(i) ? C.green : C.purple}" stroke-width="2"/>` + text(x + 29, 214, v, 'mono'); }).join(''));
    r.set({ Comparisons: s.cmp, Swaps: s.swp });
    n.set(s.say);
    next.disabled = k === f.length - 1;
  };
  const step = () => { if (k < f.length - 1) k += 1; else stop(); draw(); };
  const next = btn('Step', () => { stop(); step(); }, true);
  const play = btn('Play', () => { if (timer) return stop(); if (k === f.length - 1) k = 0; play.textContent = 'Pause'; timer = window.setInterval(step, 380); });
  host.append(row(seg('Algorithm', [['bubble', 'Bubble sort'], ['selection', 'Selection sort']] as [string, string][], alg, (v) => { alg = v; load(); }), seg('Data', [['mixed', 'Mixed'], ['nearly', 'Nearly sorted'], ['reversed', 'Reversed']] as [string, string][], data, (v) => { data = v; load(); })), pic.wrap, buttons(next, play, btn('Finish', () => { stop(); k = f.length - 1; draw(); }), btn('Start again', load)), r.el, n.el);
  load();
}
