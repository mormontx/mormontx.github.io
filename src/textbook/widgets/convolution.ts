import { btn, buttons, C, note, row, seg, svg, text } from '../kit';

const IMG = ['0011100', '0011100', '0011100', '1111111', '0011100', '0011100', '0011100'].map((r) => [...r].map(Number));
const K: Record<string, { m: number[][]; say: string }> = {
  vertical: { m: [[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]], say: 'responds to vertical edges: positive where 0s turn into 1s from left to right, negative where 1s turn into 0s' },
  horizontal: { m: [[-1, -1, -1], [0, 0, 0], [1, 1, 1]], say: 'responds to horizontal edges: positive where 0s turn into 1s from top to bottom' },
  blur: { m: [[1, 1, 1], [1, 1, 1], [1, 1, 1]], say: 'adds up a neighbourhood, so detail is smoothed away' },
};

export default function (host: HTMLElement) {
  let k = 'vertical';
  let stride = 1;
  let i = 0;
  const pic = svg(700, 270, 'A 7 by 7 image, a 3 by 3 kernel sliding over it, and the feature map it produces', 560);
  const n = note();
  const size = () => (7 - 3) / stride + 1;
  const val = (r: number, c: number) => K[k].m.reduce((a, kr, y) => a + kr.reduce((b, w, x) => b + w * IMG[r * stride + y][c * stride + x], 0), 0);
  const draw = () => {
    const s = size();
    const [r, c] = [Math.floor(i / s), i % s];
    let o = text(20, 20, 'image (7 × 7)', '', 'start') + text(310, 20, 'kernel (3 × 3)', '', 'start') + text(480, 20, `feature map (${s} × ${s})`, '', 'start');
    IMG.forEach((ir, y) => ir.forEach((v, x) => (o += `<rect x="${20 + x * 32}" y="${32 + y * 32}" width="31" height="31" fill="${v ? C.night : '#fff'}" stroke="${C.line}"/>` + text(35 + x * 32, 52 + y * 32, v, v ? 'mono pale' : 'mono'))));
    o += `<rect x="${20 + c * stride * 32 - 1}" y="${32 + r * stride * 32 - 1}" width="98" height="98" fill="rgba(57,255,20,.18)" stroke="${C.neon}" stroke-width="4"/>`;
    K[k].m.forEach((kr, y) => kr.forEach((v, x) => (o += `<rect x="${310 + x * 40}" y="${32 + y * 40}" width="39" height="39" fill="${v > 0 ? C.mint : v < 0 ? C.lilac : '#fff'}" stroke="${C.line}"/>` + text(329 + x * 40, 56 + y * 40, String(v).replace('-', '−'), 'mono'))));
    const mx = 9;
    for (let y = 0; y < s; y += 1) for (let x = 0; x < s; x += 1) {
      const idx = y * s + x;
      const v = val(y, x);
      const seen = idx <= i;
      o += `<rect x="${480 + x * 40}" y="${32 + y * 40}" width="39" height="39" fill="${!seen ? '#fff' : v > 0 ? `rgba(22,163,74,${0.12 + (0.6 * v) / mx})` : v < 0 ? `rgba(126,34,206,${0.12 - (0.6 * v) / mx})` : '#fff'}" stroke="${idx === i ? C.neon : C.line}" stroke-width="${idx === i ? 4 : 1}"/>` + (seen ? text(499 + x * 40, 56 + y * 40, String(v).replace('-', '−'), 'mono') : '');
    }
    pic.draw(o);
    n.set(`Multiply each kernel weight by the pixel under it and add: <strong>${val(r, c)}</strong>. This kernel ${K[k].say}. ${stride === 2 ? 'A stride of 2 skips every other position, so the map is smaller and coarser.' : ''} In a CNN nobody chooses these weights: training does.`);
    next.disabled = all.disabled = i >= s * s - 1;
  };
  const next = btn('Slide', () => { i += 1; draw(); }, true);
  const all = btn('Finish', () => { i = size() ** 2 - 1; draw(); });
  host.append(row(seg('Kernel', [['vertical', 'Vertical edges'], ['horizontal', 'Horizontal edges'], ['blur', 'Blur']] as [string, string][], k, (v) => { k = v; i = 0; draw(); }), seg('Stride', [[1, '1'], [2, '2']] as [number, string][], stride, (v) => { stride = v; i = 0; draw(); })), pic.wrap, buttons(next, all, btn('Start again', () => { i = 0; draw(); })), n.el);
  draw();
}
