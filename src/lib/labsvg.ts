/**
 * SVG markup for the single-node figure. Pure functions returning strings,
 * so the build renders the first state and the script redraws the same way.
 */
import { ACTIVATIONS, type ActName } from './nn';

/** Fixed decimals with a true minus sign and no "−0.00". */
export function fmt(v: number, d = 2): string {
  const s = (Math.abs(v) < 0.5 * 10 ** -d ? 0 : v).toFixed(d);
  return s.startsWith('-') ? `−${s.slice(1)}` : s;
}

export interface NodeState {
  x1: number;
  x2: number;
  w1: number;
  w2: number;
  b: number;
  act: ActName;
}

export const NODE_START: NodeState = { x1: 1, x2: 0, w1: 0.8, w2: -0.4, b: -0.2, act: 'sigmoid' };

export function evaluate(s: NodeState): { z: number; a: number; fires: boolean } {
  const z = s.w1 * s.x1 + s.w2 * s.x2 + s.b;
  const a = ACTIVATIONS[s.act].f(z);
  return { z, a, fires: s.act === 'relu' ? z > 0 : z >= 0 };
}

/** Plot window for each activation: [lo, hi] and the y ticks. */
const PLOT: Record<ActName, { lo: number; hi: number; ticks: number[] }> = {
  step: { lo: -0.12, hi: 1.12, ticks: [0, 0.5, 1] },
  sigmoid: { lo: -0.12, hi: 1.12, ticks: [0, 0.5, 1] },
  tanh: { lo: -1.2, hi: 1.2, ticks: [-1, 0, 1] },
  relu: { lo: -0.3, hi: 5.3, ticks: [0, 2.5, 5] },
};

const Z = 5;

function curve(act: ActName, x0: number, x1: number, y0: number, y1: number, lo: number, hi: number, n = 161): string {
  const f = ACTIVATIONS[act].f;
  let d = '';
  for (let i = 0; i < n; i += 1) {
    const z = -Z + (2 * Z * i) / (n - 1);
    const v = Math.max(lo, Math.min(hi, f(z)));
    const x = x0 + ((z + Z) / (2 * Z)) * (x1 - x0);
    const y = y0 - ((v - lo) / (hi - lo)) * (y0 - y1);
    d += `${d ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`;
  }
  return d;
}

/** Inputs, weighted edges, the node (Σ | f) and its output. viewBox 0 0 480 260. */
export function nodeDiagram(s: NodeState): string {
  const { z, a, fires } = evaluate(s);
  const N = { x: 292, y: 130, r: 46 };
  const inputs = [
    { x: 66, y: 46, name: 'x₁', value: fmt(s.x1), w: s.w1, wl: 'w₁' },
    { x: 66, y: 130, name: 'x₂', value: fmt(s.x2), w: s.w2, wl: 'w₂' },
    { x: 66, y: 214, name: 'bias', value: '1', w: s.b, wl: 'b' },
  ];
  // A soft halo for whatever is firing; ids are unique to this figure.
  let out =
    '<defs><filter id="node-glow" x="-60%" y="-60%" width="220%" height="220%">' +
    '<feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>' +
    '</filter></defs>';
  for (const p of inputs) {
    const ang = Math.atan2(p.y - N.y, p.x - N.x);
    const ex = N.x + N.r * Math.cos(ang);
    const ey = N.y + N.r * Math.sin(ang);
    const sx = p.x + 24;
    const width = (1 + Math.min(6, Math.abs(p.w) * 2)).toFixed(2);
    const neg = p.w < 0;
    const zero = Math.abs(p.w) < 0.05;
    const cls = zero ? 'node-edge is-zero' : neg ? 'node-edge is-neg' : 'node-edge';
    out += `<line x1="${sx}" y1="${p.y}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}" class="${cls}" stroke-width="${width}"/>`;
    // Label beside the edge, on its upper side, anchored away from the line.
    const dx = ex - sx;
    const dy = ey - p.y;
    const len = Math.hypot(dx, dy) || 1;
    let nx = -dy / len;
    let ny = dx / len;
    if (ny > 0) {
      nx = -nx;
      ny = -ny;
    }
    const lx = sx + dx * 0.4 + nx * 10;
    const ly = p.y + dy * 0.4 + ny * 10 + 4;
    const anchor = dy < -5 ? 'end' : dy > 5 ? 'start' : 'middle';
    out += `<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="${anchor}" class="node-wlabel${neg ? ' is-neg' : ''}">${p.wl} = ${fmt(p.w, 1)}</text>`;
    out += `<circle cx="${p.x}" cy="${p.y}" r="22" class="node-in"/>`;
    out += `<text x="${p.x}" y="${p.y + 5}" text-anchor="middle" class="node-val">${p.value}</text>`;
    out += `<text x="${p.x - 30}" y="${p.y + 5}" text-anchor="end" class="node-name">${p.name}</text>`;
  }
  // The node: a weighted sum on the left, the activation on the right.
  out += `<circle cx="${N.x}" cy="${N.y}" r="${N.r}" class="node-body${fires ? ' is-firing' : ''}"${fires ? ' filter="url(#node-glow)"' : ''}/>`;
  out += `<line x1="${N.x}" y1="${N.y - N.r}" x2="${N.x}" y2="${N.y + N.r}" class="node-split"/>`;
  out += `<text x="${N.x - 23}" y="${N.y + 4}" text-anchor="middle" class="node-sigma">Σ</text>`;
  out += `<text x="${N.x - 21}" y="${N.y + 23}" text-anchor="middle" class="node-small">${fmt(z)}</text>`;
  const p = PLOT[s.act];
  out += `<path d="${curve(s.act, N.x + 7, N.x + 39, N.y + 14, N.y - 14, p.lo, p.hi, 41)}" class="node-glyph"/>`;
  out += `<text x="${N.x + 23}" y="${N.y + 32}" text-anchor="middle" class="node-small">f</text>`;
  out += `<text x="${N.x}" y="${N.y + N.r + 24}" text-anchor="middle" class="node-name">${ACTIVATIONS[s.act].label.toLowerCase()} node</text>`;
  // Output.
  const ox = 436;
  out += `<line x1="${N.x + N.r}" y1="${N.y}" x2="${ox - 30}" y2="${N.y}" class="node-out"/>`;
  out += `<path d="M${ox - 30},${N.y} l-8,-4.5 v9 z" class="node-arrow"/>`;
  out += `<circle cx="${ox}" cy="${N.y}" r="24" class="node-in${fires ? ' is-firing' : ''}"${fires ? ' filter="url(#node-glow)"' : ''}/>`;
  out += `<text x="${ox}" y="${N.y + 5}" text-anchor="middle" class="node-val">${fmt(a)}</text>`;
  out += `<text x="${ox}" y="${N.y - 34}" text-anchor="middle" class="node-name">a</text>`;
  out += `<text x="${ox}" y="${N.y + 44}" text-anchor="middle" class="node-state${fires ? ' is-firing' : ''}">${fires ? 'FIRES' : 'QUIET'}</text>`;
  return out;
}

/** The activation curve with the node's current (z, a) marked. viewBox 0 0 480 260. */
export function activationPlot(s: NodeState): string {
  const { z, a } = evaluate(s);
  const p = PLOT[s.act];
  const L = 46;
  const R = 462;
  const T = 26;
  const B = 222;
  const X = (v: number) => L + ((v + Z) / (2 * Z)) * (R - L);
  const Y = (v: number) => B - ((v - p.lo) / (p.hi - p.lo)) * (B - T);
  let out = '';
  for (const t of p.ticks) {
    out += `<line x1="${L}" x2="${R}" y1="${Y(t).toFixed(1)}" y2="${Y(t).toFixed(1)}" class="plot-grid"/>`;
    out += `<text x="${L - 8}" y="${(Y(t) + 4).toFixed(1)}" text-anchor="end" class="lab-tick">${fmt(t, t % 1 ? 1 : 0)}</text>`;
  }
  out += `<line x1="${X(0)}" x2="${X(0)}" y1="${T}" y2="${B}" class="plot-axis"/>`;
  for (const t of [-Z, 0, Z]) out += `<text x="${X(t)}" y="${B + 18}" text-anchor="middle" class="lab-tick">${fmt(t, 0)}</text>`;
  out += `<text x="${R}" y="${B + 18}" text-anchor="end" class="lab-tick" dx="-22">z →</text>`;
  out += `<text x="${L}" y="${T - 10}" class="lab-tick">a = f(z)</text>`;
  out += `<path d="${curve(s.act, L, R, B, T, p.lo, p.hi)}" class="plot-curve"/>`;
  // Marker: where this input lands on the curve.
  const off = Math.abs(z) > Z;
  const zc = Math.max(-Z, Math.min(Z, z));
  const ac = Math.max(p.lo, Math.min(p.hi, a));
  const mx = X(zc);
  const my = Y(ac);
  out += `<line x1="${mx.toFixed(1)}" x2="${mx.toFixed(1)}" y1="${B}" y2="${my.toFixed(1)}" class="plot-drop"/>`;
  out += `<line x1="${L}" x2="${mx.toFixed(1)}" y1="${my.toFixed(1)}" y2="${my.toFixed(1)}" class="plot-drop"/>`;
  out += `<circle cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="5.5" class="plot-dot"/>`;
  const right = zc < 1.8;
  const tag = `${off ? (z > 0 ? 'off scale → ' : '← off scale ') : ''}z ${fmt(z)}, a ${fmt(a)}`;
  out += `<text x="${(mx + (right ? 12 : -12)).toFixed(1)}" y="${(my + (ac > (p.lo + p.hi) / 2 ? 18 : -10)).toFixed(1)}" text-anchor="${right ? 'start' : 'end'}" class="lab-tick lab-tick-accent">${tag}</text>`;
  return out;
}
