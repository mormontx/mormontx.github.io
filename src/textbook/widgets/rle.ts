import { h, note, readouts } from '../kit';

export default function (host: HTMLElement) {
  const out = h('div', { class: 'wg-out' });
  const r = readouts('Original', 'Encoded', 'Change');
  const n = note();
  const input = h('input', { class: 'wg-input', value: 'WWWWWWWWWWBBBWWWWWWR', maxlength: 60, 'aria-label': 'Text to compress' });
  const draw = () => {
    const s = input.value;
    const runs = s.match(/(.)\1*/gu) ?? [];
    const enc = runs.map((x) => `${[...x].length}${[...x][0]}`).join('');
    out.textContent = runs.length ? `${runs.join(' | ')}\n${enc}` : 'Type something above.';
    const d = enc.length - s.length;
    r.set({ Original: `${s.length} characters`, Encoded: `${enc.length} characters`, Change: s.length ? `${d > 0 ? '+' : d < 0 ? '−' : ''}${Math.round((100 * Math.abs(d)) / s.length)}%` : '—' });
    n.set(d < 0 ? '<strong>Smaller.</strong> Long runs compress well, and every character can be recovered: the method is lossless.' : '<strong>No smaller.</strong> With short runs, the counts take more room than they save. Try a word such as COMPUTER.');
  };
  input.addEventListener('input', draw);
  host.append(h('label', { class: 'lab-field' }, h('span', { class: 'lab-field-head' }, 'A row of pixels, one letter per colour'), input), out, r.el, n.el);
  draw();
}
