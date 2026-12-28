import { h, note, readouts, slot } from '../kit';

export default function (host: HTMLElement) {
  let v = 0b01001101;
  const bits = slot();
  const r = readouts('Decimal', 'Binary', 'Hexadecimal', 'As a character');
  const n = note();
  const draw = () => {
    const b = v.toString(2).padStart(8, '0');
    bits.put(
      h('div', { class: 'wg-bits' }, ...[...b].map((c, i) => {
        const w = 2 ** (7 - i);
        return h('div', { class: 'wg-bit' }, String(w), h('button', { type: 'button', 'aria-pressed': String(c === '1'), 'aria-label': `Bit worth ${w}`, onclick: () => { v ^= w; draw(); } }, c));
      })),
    );
    const on = [...b].map((c, i) => (c === '1' ? 2 ** (7 - i) : 0)).filter(Boolean);
    const [hi, lo] = [v >> 4, v & 15];
    const hx = (x: number) => x.toString(16).toUpperCase();
    r.set({ Decimal: v, Binary: `${b.slice(0, 4)} ${b.slice(4)}`, Hexadecimal: hx(hi) + hx(lo), 'As a character': v >= 33 && v < 127 ? String.fromCharCode(v) : 'not printable' });
    n.set(`${on.length ? `${on.join(' + ')} = <strong>${v}</strong>` : 'No bits are on, so the value is <strong>0</strong>'}. Split into fours: ${b.slice(0, 4)} is ${hi} (${hx(hi)}) and ${b.slice(4)} is ${lo} (${hx(lo)}).`);
    if (document.activeElement !== input) input.value = String(v);
  };
  const input = h('input', { class: 'wg-input', type: 'number', min: 0, max: 255, style: 'max-width:9rem' });
  input.addEventListener('input', () => { v = Math.max(0, Math.min(255, Math.trunc(Number(input.value) || 0))); draw(); });
  host.append(bits.el, h('label', { class: 'lab-field' }, h('span', { class: 'lab-field-head' }, 'Or type a number from 0 to 255'), input), r.el, n.el);
  draw();
}
