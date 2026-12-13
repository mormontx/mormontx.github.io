/**
 * Drawing helpers shared by the A4 lab figures: canvases sized for the
 * device's pixel ratio, probability fields, the two classes of point, a
 * node's decision line, small SVG charts and a hover tooltip.
 */
import type { Point } from './nn';

/**
 * The Digital Textbook palette. Class 0 is purple (circle), class 1 green
 * (square): the pair is validated for colour-vision deficiency on white.
 * Neon green is kept for glows and dark grounds; on white, marks use the
 * deeper green so they hold 3:1 contrast.
 */
export const LAB = {
  c0: '#7E22CE',
  c1: '#16A34A',
  ink: '#1A0F2E',
  deep: '#2D1B4E',
  mute: '#6B5F7D',
  hairline: '#ECE6F5',
  paper: '#FFFFFF',
  accent: '#7E22CE',
  signal: '#16A34A',
};

type RGB = [number, number, number];
const rgb = (hex: string): RGB => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as RGB;
const PAPER = rgb(LAB.paper);
const DEEP = rgb(LAB.deep);
const C0 = rgb(LAB.c0);
const C1 = rgb(LAB.c1);
const mix = (a: RGB, b: RGB, t: number): RGB =>
  [0, 1, 2].map((k) => Math.round(a[k] + (b[k] - a[k]) * t)) as RGB;

/**
 * Diverging: purple tint at 0, white at 0.5, green tint at 1. Purple is the
 * darker hue, so its tint is cut back to match the green one in lightness.
 */
export function fieldColor(p: number, strength = 0.42): RGB {
  const t = Math.min(1, Math.abs(p - 0.5) * 2) * strength;
  return p >= 0.5 ? mix(PAPER, C1, t) : mix(PAPER, C0, t * 0.7);
}

/** Sequential, one hue: white at 0, a soft night purple at 1. */
export function levelColor(t: number): RGB {
  return mix(PAPER, DEEP, Math.max(0, Math.min(1, t)) * 0.66);
}

export interface Domain {
  min: number;
  max: number;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Stage {
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  /** Data → pixel. */
  px: (x: number) => number;
  py: (y: number) => number;
}

/** Size a canvas to its CSS box at the device pixel ratio, and clear it. */
export function fitCanvas(canvas: HTMLCanvasElement): { ctx: CanvasRenderingContext2D; w: number; h: number } {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.max(1, canvas.clientWidth);
  const h = Math.max(1, canvas.clientHeight);
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  const ctx = canvas.getContext('2d')!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  return { ctx, w, h };
}

/** A data window onto a rectangle of a canvas; data y points up. */
export function subStage(ctx: CanvasRenderingContext2D, r: Rect, domain: Domain): Stage {
  const span = domain.max - domain.min;
  return {
    ctx,
    w: r.w,
    h: r.h,
    px: (x) => r.x + ((x - domain.min) / span) * r.w,
    py: (y) => r.y + r.h - ((y - domain.min) / span) * r.h,
  };
}

/** Fit the canvas and map the whole of it to the domain. */
export function stage(canvas: HTMLCanvasElement, domain: Domain): Stage {
  const { ctx, w, h } = fitCanvas(canvas);
  return subStage(ctx, { x: 0, y: 0, w, h }, domain);
}

const scratch = new Map<number, HTMLCanvasElement>();

/** Paint fn(x, y) over a rectangle at `res`×`res` cells, smoothed up. */
export function paintField(
  ctx: CanvasRenderingContext2D,
  r: Rect,
  domain: Domain,
  fn: (x: number, y: number) => number,
  res: number,
  color: (v: number) => RGB,
): void {
  let off = scratch.get(res);
  if (!off) {
    off = document.createElement('canvas');
    off.width = res;
    off.height = res;
    scratch.set(res, off);
  }
  const octx = off.getContext('2d')!;
  const img = octx.createImageData(res, res);
  const span = domain.max - domain.min;
  for (let j = 0; j < res; j += 1) {
    const y = domain.max - ((j + 0.5) / res) * span;
    for (let i = 0; i < res; i += 1) {
      const x = domain.min + ((i + 0.5) / res) * span;
      const [cr, cg, cb] = color(fn(x, y));
      const k = (j * res + i) * 4;
      img.data[k] = cr;
      img.data[k + 1] = cg;
      img.data[k + 2] = cb;
      img.data[k + 3] = 255;
    }
  }
  octx.putImageData(img, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(off, r.x, r.y, r.w, r.h);
}

/** A class-probability field across the whole stage. */
export function drawField(s: Stage, domain: Domain, fn: (x: number, y: number) => number, res = 56): void {
  paintField(s.ctx, { x: s.px(domain.min), y: s.py(domain.max), w: s.w, h: s.h }, domain, fn, res, (p) => fieldColor(p));
}

/** Light reference grid with darker axes through zero. */
export function drawGrid(s: Stage, domain: Domain, step: number): void {
  const { ctx } = s;
  const x0 = s.px(domain.min);
  const x1 = s.px(domain.max);
  const y0 = s.py(domain.min);
  const y1 = s.py(domain.max);
  ctx.save();
  ctx.lineWidth = 1;
  for (let v = Math.ceil(domain.min / step) * step; v <= domain.max + 1e-9; v += step) {
    ctx.strokeStyle = Math.abs(v) < 1e-9 ? 'rgba(26,15,46,0.28)' : 'rgba(26,15,46,0.09)';
    ctx.beginPath();
    ctx.moveTo(Math.round(s.px(v)) + 0.5, y1);
    ctx.lineTo(Math.round(s.px(v)) + 0.5, y0);
    ctx.moveTo(x0, Math.round(s.py(v)) + 0.5);
    ctx.lineTo(x1, Math.round(s.py(v)) + 0.5);
    ctx.stroke();
  }
  ctx.restore();
}

/** Small mono text in the canvas, e.g. axis names, with a white halo. */
export function drawLabel(
  s: Stage,
  text: string,
  x: number,
  y: number,
  align: CanvasTextAlign = 'left',
  color = LAB.mute,
): void {
  const { ctx } = s;
  ctx.save();
  ctx.font = '500 11px "IBM Plex Mono", ui-monospace, monospace';
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}

/** Class 0 as circles, class 1 as squares; hollow for held-out test points. */
export function drawPoints(
  s: Stage,
  points: Point[],
  opts: { size?: number; hollow?: boolean; highlight?: Point | null } = {},
): void {
  const { ctx } = s;
  const r = opts.size ?? 4.5;
  for (const p of points) {
    const x = s.px(p.x);
    const y = s.py(p.y);
    const color = p.label ? LAB.c1 : LAB.c0;
    ctx.beginPath();
    if (p.label) ctx.rect(x - r * 0.88, y - r * 0.88, r * 1.76, r * 1.76);
    else ctx.arc(x, y, r, 0, Math.PI * 2);
    if (opts.hollow) {
      ctx.fillStyle = LAB.paper;
      ctx.fill();
      ctx.lineWidth = 1.75;
      ctx.strokeStyle = color;
      ctx.stroke();
    } else {
      ctx.lineWidth = 2;
      ctx.strokeStyle = LAB.paper;
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.fill();
    }
    if (opts.highlight === p) {
      ctx.beginPath();
      ctx.arc(x, y, r + 7, 0, Math.PI * 2);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = LAB.ink;
      ctx.stroke();
    }
  }
}

/** The line w1·x + w2·y + b = 0, clipped to the domain, with an arrow towards the side where z > 0. */
export function drawBoundary(
  s: Stage,
  domain: Domain,
  w1: number,
  w2: number,
  b: number,
  opts: { width?: number; tick?: boolean; color?: string } = {},
): boolean {
  const pts: [number, number][] = [];
  const { min, max } = domain;
  if (Math.abs(w2) > 1e-9) for (const x of [min, max]) pts.push([x, -(w1 * x + b) / w2]);
  if (Math.abs(w1) > 1e-9) for (const y of [min, max]) pts.push([-(w2 * y + b) / w1, y]);
  const inside = pts.filter(([x, y]) => x >= min - 1e-9 && x <= max + 1e-9 && y >= min - 1e-9 && y <= max + 1e-9);
  if (inside.length < 2) return false;
  let best: [[number, number], [number, number]] = [inside[0], inside[1]];
  let bestD = -1;
  for (let i = 0; i < inside.length; i += 1) {
    for (let j = i + 1; j < inside.length; j += 1) {
      const d = (inside[i][0] - inside[j][0]) ** 2 + (inside[i][1] - inside[j][1]) ** 2;
      if (d > bestD) {
        bestD = d;
        best = [inside[i], inside[j]];
      }
    }
  }
  if (bestD < 1e-9) return false;
  const { ctx } = s;
  ctx.save();
  ctx.strokeStyle = opts.color ?? LAB.ink;
  ctx.lineWidth = opts.width ?? 2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(s.px(best[0][0]), s.py(best[0][1]));
  ctx.lineTo(s.px(best[1][0]), s.py(best[1][1]));
  ctx.stroke();
  if (opts.tick !== false) {
    // An arrow from the middle of the line towards the side that fires
    // (z > 0), along the weight vector (w1, w2).
    const mx = (best[0][0] + best[1][0]) / 2;
    const my = (best[0][1] + best[1][1]) / 2;
    const n = Math.hypot(w1, w2) || 1;
    const k = (max - min) * 0.09;
    const x0 = s.px(mx);
    const y0 = s.py(my);
    const x1 = s.px(mx + (w1 / n) * k);
    const y1 = s.py(my + (w2 / n) * k);
    const ang = Math.atan2(y1 - y0, x1 - x0);
    const head = Math.max(8, ctx.lineWidth * 4.5);
    const spread = 0.42;
    // Stop the shaft inside the head so its round cap does not poke out.
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1 - Math.cos(ang) * head * 0.7, y1 - Math.sin(ang) * head * 0.7);
    ctx.stroke();
    ctx.fillStyle = ctx.strokeStyle;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x1 - head * Math.cos(ang - spread), y1 - head * Math.sin(ang - spread));
    ctx.lineTo(x1 - head * Math.cos(ang + spread), y1 - head * Math.sin(ang + spread));
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  return true;
}

/* ------------------------------------------------------------------ */
/* Tooltip                                                             */
/* ------------------------------------------------------------------ */

export interface Tip {
  show: (text: string, x: number, y: number) => void;
  hide: () => void;
}

/**
 * A tooltip inside `host`. With `delegate`, any descendant carrying a
 * data-tip attribute shows its text on hover; otherwise call show/hide.
 */
export function tipLayer(host: HTMLElement, delegate = false): Tip {
  host.classList.add('lab-tip-host');
  const tip = document.createElement('div');
  tip.className = 'lab-tip';
  tip.hidden = true;
  tip.setAttribute('aria-hidden', 'true');
  host.append(tip);
  const show = (text: string, x: number, y: number) => {
    tip.textContent = text;
    tip.hidden = false;
    const tw = tip.offsetWidth;
    const th = tip.offsetHeight;
    let left = x + 14;
    if (left + tw > host.clientWidth) left = x - tw - 14;
    tip.style.left = `${Math.max(0, left)}px`;
    tip.style.top = `${Math.max(0, y - th - 12)}px`;
  };
  const hide = () => {
    tip.hidden = true;
  };
  if (delegate) {
    host.addEventListener('pointermove', (e) => {
      const el = (e.target as Element | null)?.closest?.('[data-tip]');
      if (!el || !host.contains(el)) return hide();
      const r = host.getBoundingClientRect();
      show(el.getAttribute('data-tip') ?? '', e.clientX - r.left, e.clientY - r.top);
    });
  }
  host.addEventListener('pointerleave', hide);
  return { show, hide };
}

/* ------------------------------------------------------------------ */
/* SVG charts                                                          */
/* ------------------------------------------------------------------ */

export interface ChartSeries {
  values: number[];
  label: string;
  dashed?: boolean;
}

interface Frame {
  W: number;
  H: number;
  L: number;
  R: number;
  T: number;
  B: number;
}

const frame = (W: number, H: number, R = 46): Frame => ({ W, H, L: 42, R, T: 20, B: 26 });

/**
 * Loss over epochs: 2px ink lines (test dashed), a recessive frame, the
 * series named at their ends instead of a legend, and a crosshair tooltip.
 */
export class LineChart {
  private holder: HTMLDivElement;
  private rule: HTMLDivElement;
  private tip: Tip;
  private series: ChartSeries[] = [];
  private f: Frame;
  private yMax = 0;

  constructor(
    private host: HTMLElement,
    private opts: {
      height: number;
      xLabel: string;
      yLabel: string;
      format: (i: number, s: ChartSeries[]) => string;
    },
  ) {
    this.f = frame(Math.max(280, host.clientWidth || 640), opts.height);
    this.holder = document.createElement('div');
    this.rule = document.createElement('div');
    this.rule.className = 'lab-rule';
    this.rule.hidden = true;
    host.append(this.holder, this.rule);
    this.tip = tipLayer(host);
    host.addEventListener('pointermove', (e) => this.hover(e));
    host.addEventListener('pointerleave', () => {
      this.rule.hidden = true;
    });
    // Redraw at the new width so the text stays at its real size.
    new ResizeObserver(() => {
      if (Math.abs(host.clientWidth - this.f.W) > 1) this.render(this.series);
    }).observe(host);
  }

  private hover(e: PointerEvent) {
    const n = Math.max(0, ...this.series.map((s) => s.values.length));
    if (n < 2) return;
    const r = this.host.getBoundingClientRect();
    const k = r.width / this.f.W;
    const t = ((e.clientX - r.left) / k - this.f.L) / (this.f.W - this.f.L - this.f.R);
    if (t < -0.03 || t > 1.03) {
      this.rule.hidden = true;
      this.tip.hide();
      return;
    }
    const i = Math.round(Math.max(0, Math.min(1, t)) * (n - 1));
    const x = (this.f.L + (i / (n - 1)) * (this.f.W - this.f.L - this.f.R)) * k;
    this.rule.hidden = false;
    this.rule.style.left = `${x}px`;
    this.rule.style.top = `${this.f.T * k}px`;
    this.rule.style.height = `${(this.f.H - this.f.T - this.f.B) * k}px`;
    this.tip.show(this.opts.format(i, this.series), x, e.clientY - r.top);
  }

  render(series: ChartSeries[]): void {
    this.series = series;
    this.f = frame(Math.max(280, this.host.clientWidth || 640), this.opts.height);
    const { W, H, L, R, T, B } = this.f;
    const n = Math.max(2, ...series.map((s) => s.values.length));
    const peak = Math.max(0.05, ...series.flatMap((s) => s.values));
    // Keep the axis steady while training: it only grows, in round steps,
    // and resets when a new run begins.
    const want = Math.ceil(peak * 1.1 * 4) / 4;
    if (want > this.yMax || series.every((s) => s.values.length <= 1)) this.yMax = want;
    const yMax = this.yMax;
    const x = (i: number) => L + (i / (n - 1)) * (W - L - R);
    const y = (v: number) => T + (1 - Math.min(v, yMax) / yMax) * (H - T - B);
    let out = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" class="block max-w-full" role="img" aria-label="${this.opts.yLabel} against ${this.opts.xLabel}">`;
    for (const t of [0, yMax / 2, yMax]) {
      out += `<line x1="${L}" x2="${W - R}" y1="${y(t)}" y2="${y(t)}" stroke="${LAB.hairline}"/>`;
      out += `<text x="${L - 6}" y="${y(t) + 3.5}" text-anchor="end" class="lab-tick">${t.toFixed(2)}</text>`;
    }
    out += `<text x="${L}" y="${H - 7}" class="lab-tick">0</text>`;
    out += `<text x="${W - R}" y="${H - 7}" text-anchor="end" class="lab-tick">${n - 1} ${this.opts.xLabel}</text>`;
    out += `<text x="${L}" y="${T - 8}" class="lab-tick">${this.opts.yLabel}</text>`;
    const ends: { y: number; label: string }[] = [];
    for (const s of series) {
      if (s.values.length === 0) continue;
      const step = Math.max(1, Math.floor(s.values.length / 300));
      let d = '';
      for (let i = 0; i < s.values.length; i += step) d += `${d ? 'L' : 'M'}${x(i).toFixed(1)},${y(s.values[i]).toFixed(1)}`;
      const last = s.values.length - 1;
      d += `L${x(last).toFixed(1)},${y(s.values[last]).toFixed(1)}`;
      out += `<path d="${d}" fill="none" stroke="${LAB.ink}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"${s.dashed ? ' stroke-dasharray="5 4"' : ''}/>`;
      ends.push({ y: y(s.values[last]), label: s.label });
    }
    // End labels: nudge apart when the lines finish close together.
    ends.sort((a, b) => a.y - b.y);
    for (let i = 1; i < ends.length; i += 1) if (ends[i].y - ends[i - 1].y < 12) ends[i].y = ends[i - 1].y + 12;
    for (const e of ends) out += `<text x="${W - R + 6}" y="${e.y + 3.5}" class="lab-tick lab-tick-ink">${e.label}</text>`;
    out += '</svg>';
    this.holder.innerHTML = out;
  }
}

/** Columns from a zero baseline; each slot carries its own data-tip. Pass the host's pixel width. */
export function columnChart(
  values: number[],
  opts: {
    width: number;
    height: number;
    yMax: number;
    slots: number;
    xLabel: string;
    yLabel: string;
    tip: (i: number, v: number) => string;
  },
): string {
  const { W, H, L, R, T, B } = frame(opts.width, opts.height, 12);
  const slot = (W - L - R) / opts.slots;
  const bw = Math.max(2, Math.min(14, slot - 2));
  const y = (v: number) => T + (1 - v / opts.yMax) * (H - T - B);
  let out = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" class="block max-w-full" role="img" aria-label="${opts.yLabel} in each ${opts.xLabel}">`;
  for (let t = 0; t <= opts.yMax; t += 1) {
    out += `<line x1="${L}" x2="${W - R}" y1="${y(t)}" y2="${y(t)}" stroke="${LAB.hairline}"/>`;
    out += `<text x="${L - 6}" y="${y(t) + 3.5}" text-anchor="end" class="lab-tick">${t}</text>`;
  }
  out += `<text x="${L}" y="${T - 8}" class="lab-tick">${opts.yLabel}</text>`;
  out += `<text x="${L}" y="${H - 7}" class="lab-tick">1</text>`;
  out += `<text x="${W - R}" y="${H - 7}" text-anchor="end" class="lab-tick">${opts.slots} ${opts.xLabel}</text>`;
  values.forEach((v, i) => {
    const cx = L + slot * (i + 0.5);
    const top = y(v);
    const h = y(0) - top;
    if (h > 0) {
      const rr = Math.min(2, bw / 2, h);
      const l = cx - bw / 2;
      const r = cx + bw / 2;
      out += `<path d="M${l},${y(0)} V${top + rr} Q${l},${top} ${l + rr},${top} H${r - rr} Q${r},${top} ${r},${top + rr} V${y(0)} Z" fill="${LAB.deep}"/>`;
    } else {
      // A clean epoch: a short tick on the baseline, so "zero" is visible.
      out += `<line x1="${cx - bw / 2}" x2="${cx + bw / 2}" y1="${y(0) - 1}" y2="${y(0) - 1}" stroke="${LAB.signal}" stroke-width="2.5"/>`;
    }
    out += `<rect x="${cx - slot / 2}" y="${T}" width="${slot}" height="${H - T - B}" fill="transparent" data-tip="${opts.tip(i, v)}"/>`;
  });
  out += '</svg>';
  return out;
}
