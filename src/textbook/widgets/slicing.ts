import { C, note, range, row, svg, text, h } from '../kit';

export default function (host: HTMLElement) {
  let a = 0;
  let b = 8;
  const input = h('input', { class: 'wg-input', value: 'COMPUTER SCIENCE', maxlength: 20, 'aria-label': 'A string' });
  const pic = svg(680, 86, 'The string with an index under each character', 460);
  const n = note();
  const draw = () => {
    const s = input.value;
    const w = Math.min(44, 660 / Math.max(1, s.length));
    pic.draw([...s].map((ch, i) => `<rect x="${10 + i * w}" y="8" width="${w - 3}" height="42" rx="6" fill="${i >= a && i < b ? C.neon : '#fff'}" stroke="${C.line}" stroke-width="1.5"/>` + text(10 + i * w + w / 2 - 1.5, 35, ch === ' ' ? '␣' : ch, 'mono') + text(10 + i * w + w / 2 - 1.5, 70, i, 'small')).join(''));
    const cut = s.slice(a, Math.max(a, b));
    n.set(`Python <code>s[${a}:${b}]</code> and Java <code>s.substring(${a}, ${b})</code> both give <strong>“${cut.replace(/</g, '&lt;')}”</strong>: from index ${a} up to, but not including, ${b}. Its length is ${b} − ${a} = ${Math.max(0, b - a)}.${b > s.length ? ' Python stops quietly at the end of the string. Java throws a StringIndexOutOfBoundsException.' : b < a ? ' With the start after the end, Python gives an empty string and Java throws an exception.' : ''}`);
  };
  input.addEventListener('input', draw);
  host.append(input, row(range('Start', 0, 16, 1, a, (v) => { a = v; draw(); }), range('End', 0, 18, 1, b, (v) => { b = v; draw(); })), pic.wrap, n.el);
  draw();
}
