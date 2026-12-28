import { at, C, line, note, range, readouts, svg, text } from '../kit';

/** Least squares on points you can drag. */
export default function (host: HTMLElement) {
  const pts: [number, number][] = [[1, 52], [2, 55], [3, 61], [4, 60], [5, 70], [6, 72], [7, 79], [8, 78]];
  let ask = 9;
  const [W, H] = [600, 320];
  const X = (v: number) => 50 + (v / 10) * (W - 70);
  const Y = (v: number) => H - 40 - ((v - 30) / 70) * (H - 60);
  const pic = svg(W, H, 'Test score against hours of revision, with the line of best fit', 420);
  const r = readouts('Slope', 'Intercept', 'r²', 'Prediction');
  const n = note();
  let drag = -1;
  const draw = () => {
    const k = pts.length;
    const mx = pts.reduce((a, p) => a + p[0], 0) / k;
    const my = pts.reduce((a, p) => a + p[1], 0) / k;
    const sxy = pts.reduce((a, p) => a + (p[0] - mx) * (p[1] - my), 0);
    const sxx = pts.reduce((a, p) => a + (p[0] - mx) ** 2, 0) || 1e-9;
    const syy = pts.reduce((a, p) => a + (p[1] - my) ** 2, 0) || 1e-9;
    const m = sxy / sxx;
    const c = my - m * mx;
    const r2 = sxy ** 2 / (sxx * syy);
    const f = (x: number) => m * x + c;
    const clamp = (y: number) => Math.max(12, Math.min(H - 40, y));
    let o = [30, 50, 70, 90].map((v) => line(50, Y(v), W - 20, Y(v), '#ece6f5', 1) + text(42, Y(v) + 4, v, 'small', 'end')).join('') + [0, 2, 4, 6, 8, 10].map((v) => text(X(v), H - 20, v, 'small')).join('');
    o += text(W - 20, H - 4, 'hours of revision →', 'small', 'end') + text(50, 12, 'test score', 'small', 'start');
    o += pts.map(([x, y]) => line(X(x), Y(y), X(x), clamp(Y(f(x))), '#d8b4fe', 2, '3 3')).join('');
    o += line(X(0), clamp(Y(f(0))), X(10), clamp(Y(f(10))), C.green, 3);
    o += `<circle cx="${X(ask)}" cy="${clamp(Y(f(ask)))}" r="7" fill="${C.neon}" stroke="${C.night}" stroke-width="2"/>`;
    o += pts.map(([x, y], i) => `<circle data-i="${i}" cx="${X(x)}" cy="${Y(y)}" r="9" fill="${C.purple}" stroke="#fff" stroke-width="2" style="cursor:grab"/>`).join('');
    pic.draw(o);
    r.set({ Slope: m.toFixed(2), Intercept: c.toFixed(1), 'r²': r2.toFixed(2), Prediction: `${ask} h → ${f(ask).toFixed(0)}` });
    n.set(`score = ${m.toFixed(2)} × hours ${c < 0 ? '−' : '+'} ${Math.abs(c).toFixed(1)}. Each extra hour goes with about <strong>${m.toFixed(1)} marks</strong>${m < 0 ? ' fewer' : ' more'}. The line accounts for <strong>${Math.round(r2 * 100)}%</strong> of the variation. Drag a point far away to see how much one outlier can do.`);
  };
  const el = pic.el;
  el.style.touchAction = 'pan-y';
  el.addEventListener('pointerdown', (e) => { const i = (e.target as Element).getAttribute('data-i'); if (i !== null) { drag = Number(i); el.setPointerCapture(e.pointerId); } });
  el.addEventListener('pointermove', (e) => {
    if (drag < 0) return;
    const p = at(el, e);
    pts[drag] = [Math.max(0, Math.min(10, ((p.x - 50) / (W - 70)) * 10)), Math.max(30, Math.min(100, 30 + ((H - 40 - p.y) / (H - 60)) * 70))];
    draw();
  });
  el.addEventListener('pointerup', () => { drag = -1; });
  host.append(pic.wrap, range('Predict the score for', 0, 10, 0.5, ask, (v) => { ask = v; draw(); }, (v) => `${v} hours`), r.el, n.el);
  draw();
}
