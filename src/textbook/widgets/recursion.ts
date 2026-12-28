import { btn, buttons, C, note, range, svg, text } from '../kit';

export default function (host: HTMLElement) {
  let n0 = 4;
  let k = 0;
  const pic = svg(620, 270, 'The call stack while factorial runs', 460);
  const n = note();
  const fact = (x: number): number => (x <= 1 ? 1 : x * fact(x - 1));
  const draw = () => {
    const depth = Math.min(k, n0);
    const back = Math.max(0, k - n0);
    let o = `<path d="M60,10 V258 H560 V10" fill="none" stroke="${C.night}" stroke-width="3"/>` + text(70, 26, 'call stack', 'small', 'start');
    for (let i = 0; i < depth - back; i += 1) {
      const v = n0 - i;
      const top = i === depth - back - 1;
      const y = 220 - i * 36;
      const waiting = v === 1 ? 'base case: return 1' : top && back ? `return ${v} × ${fact(v - 1)} = ${fact(v)}` : `waiting for factorial(${v - 1})`;
      o += `<rect x="68" y="${y}" width="484" height="32" rx="5" fill="${top ? (back || v === 1 ? C.neon : C.mint) : C.lilac}" stroke="${C.purple}"/>` + text(82, y + 21, `factorial(${v})`, 'mono', 'start') + text(540, y + 21, waiting, '', 'end');
    }
    pic.draw(o);
    const v = n0 - (depth - back - 1);
    n.set(k === 0 ? `Call factorial(${n0}). Each call adds a frame to the stack holding its own copy of n.` : k < n0 ? `factorial(${v}) cannot finish until factorial(${v - 1}) has, so it waits on the stack.` : k === n0 ? '<strong>Base case reached.</strong> factorial(1) returns 1 without calling itself. Without this, the stack would grow until memory ran out: a stack overflow.' : k < 2 * n0 ? `<strong>Unwinding.</strong> factorial(${v}) gets its answer and returns ${v} × ${fact(v - 1)} = ${fact(v)}.` : `<strong>Done: factorial(${n0}) = ${fact(n0)}.</strong> The stack is empty again. It was ${n0} frames deep at its peak, so memory use is O(n).`);
    next.disabled = k === 2 * n0;
  };
  const next = btn('Step', () => { k += 1; draw(); }, true);
  host.append(range('n', 1, 6, 1, n0, (v) => { n0 = v; k = 0; draw(); }), pic.wrap, buttons(next, btn('Start again', () => { k = 0; draw(); })), n.el);
  draw();
}
