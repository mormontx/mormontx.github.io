/**
 * The hardware figures: one ALU fed across a bus (FIG. 6), a systolic
 * array (FIG. 7) and the traffic model that compares them (FIG. 8).
 * Pure functions that return SVG strings, so the build renders the first
 * frame and the scripts redraw the same way.
 */

/** Energy per operation, 32-bit values, 45 nm (Horowitz, 2014). */
export const ENERGY = {
  /** One multiply (3.7 pJ) and one add (0.9 pJ). */
  mac: 4.6,
  sram: 5,
  dram: 640,
  /** Handing a value to the neighbouring PE: about a register access. */
  hop: 1,
} as const;

export type MemKind = 'sram' | 'dram';
export const MEM_LABEL: Record<MemKind, string> = { sram: 'SRAM cache', dram: 'DRAM' };

/** Small whole numbers, so any output can be checked by hand. */
export const MATRICES: Record<number, { X: number[][]; W: number[][] }> = {
  2: {
    X: [
      [1, 2],
      [3, 1],
    ],
    W: [
      [2, 0],
      [1, 3],
    ],
  },
  3: {
    X: [
      [1, 2, 0],
      [0, 1, 3],
      [2, 1, 1],
    ],
    W: [
      [1, 0, 2],
      [3, 1, 0],
      [0, 2, 1],
    ],
  },
};

export function matmul(X: number[][], W: number[][]): number[][] {
  const n = X.length;
  return X.map((row) => Array.from({ length: n }, (_, j) => row.reduce((s, x, k) => s + x * W[k][j], 0)));
}

/** Subscript digits for 1-based matrix indices: x₂₁. */
const SUB = '₀₁₂₃₄₅₆₇₈₉';
export const sub = (...idx: number[]) => idx.map((i) => String(i + 1).replace(/\d/g, (d) => SUB[Number(d)])).join('');

export const pj = (v: number) =>
  v >= 1e6 ? `${(v / 1e6).toLocaleString('en', { maximumFractionDigits: 2 })} µJ` : `${v.toLocaleString('en', { maximumFractionDigits: v < 100 ? 1 : 0 })} pJ`;

/* ================================================================ FIG. 6 */

export type Op =
  | { t: 'load'; m: 'x' | 'w'; r: number; c: number }
  | { t: 'mac'; i: number; j: number; k: number }
  | { t: 'store'; i: number; j: number };

/** The one-ALU program for Z = XW: two loads and a MAC per product, a store per output. */
export function aluProgram(n: number): Op[] {
  const ops: Op[] = [];
  for (let i = 0; i < n; i += 1)
    for (let j = 0; j < n; j += 1) {
      for (let k = 0; k < n; k += 1) {
        ops.push({ t: 'load', m: 'x', r: i, c: k });
        ops.push({ t: 'load', m: 'w', r: k, c: j });
        ops.push({ t: 'mac', i, j, k });
      }
      ops.push({ t: 'store', i, j });
    }
  return ops;
}

export interface AluState {
  n: number;
  done: number;
  reads: number;
  writes: number;
  macs: number;
  regX: number | null;
  regW: number | null;
  acc: number | null;
  /** How many times each cell of X and W has crossed the bus. */
  fx: number[][];
  fw: number[][];
  /** Results written back so far. */
  z: (number | null)[][];
}

/** Replay the first `done` operations. */
export function aluState(n: number, done: number): AluState {
  const { X, W } = MATRICES[n];
  const ops = aluProgram(n);
  const grid = <T,>(v: T) => Array.from({ length: n }, () => Array<T>(n).fill(v));
  const s: AluState = { n, done, reads: 0, writes: 0, macs: 0, regX: null, regW: null, acc: null, fx: grid(0), fw: grid(0), z: grid<number | null>(null) };
  for (const op of ops.slice(0, done)) {
    if (op.t === 'load') {
      s.reads += 1;
      if (op.m === 'x') {
        s.regX = X[op.r][op.c];
        s.fx[op.r][op.c] += 1;
      } else {
        s.regW = W[op.r][op.c];
        s.fw[op.r][op.c] += 1;
      }
    } else if (op.t === 'mac') {
      s.acc = (op.k === 0 ? 0 : (s.acc ?? 0)) + (s.regX ?? 0) * (s.regW ?? 0);
      s.macs += 1;
    } else {
      s.writes += 1;
      s.z[op.i][op.j] = s.acc;
    }
  }
  return s;
}

/**
 * FIG. 6 geometry. The CPU is mirror-symmetric about the bus: the running
 * sum sits under it, the two operand registers either side on one shared
 * rail, and the ALU below the sum, fed from left and right.
 */
export const ALU_VIEW = { w: 360, h: 432 };
const MEM = { x: 8, y: 8, w: 344, h: 192 };
const CPU = { x: 8, y: 256, w: 344, h: 168 };
const BUS_X = 180;
const RW = 84; // every box in the CPU has the same size
const RH = 44;
const RAIL_Y = CPU.y + 18;
const REG_Y = CPU.y + 36;
const REG = {
  x: { x: BUS_X - 108 - RW / 2, y: REG_Y, w: RW, h: RH },
  acc: { x: BUS_X - RW / 2, y: REG_Y, w: RW, h: RH },
  w: { x: BUS_X + 108 - RW / 2, y: REG_Y, w: RW, h: RH },
};
const ALU = { x: BUS_X - RW / 2, y: REG_Y + RH + 22, w: RW, h: 38 };

function cellGeom(n: number) {
  const cell = n === 2 ? 40 : 32;
  const size = cell * n;
  const gap = (MEM.w - 3 * size) / 4;
  const top = MEM.y + 62;
  const left = (m: number) => MEM.x + gap + m * (size + gap);
  return { cell, size, top, left };
}

export function cellCenter(n: number, m: 0 | 1 | 2, r: number, c: number) {
  const g = cellGeom(n);
  return { x: g.left(m) + c * g.cell + g.cell / 2, y: g.top + r * g.cell + g.cell / 2 };
}

/** Where a value sits in a register: on its value line, under the name. */
const regCenter = (r: { x: number; y: number; w: number; h: number }) => ({ x: r.x + r.w / 2, y: r.y + 30 });

/** The path a value takes for one operation, as points to interpolate along. */
export function opPath(n: number, op: Op): { x: number; y: number }[] | null {
  const top = { x: BUS_X, y: MEM.y + MEM.h };
  const bottom = { x: BUS_X, y: CPU.y };
  if (op.t === 'load') {
    const from = cellCenter(n, op.m === 'x' ? 0 : 1, op.r, op.c);
    const to = regCenter(op.m === 'x' ? REG.x : REG.w);
    return [from, { x: BUS_X, y: from.y }, top, bottom, { x: BUS_X, y: RAIL_Y }, { x: to.x, y: RAIL_Y }, to];
  }
  if (op.t === 'store') {
    const from = regCenter(REG.acc);
    const to = cellCenter(n, 2, op.i, op.j);
    return [from, bottom, top, { x: BUS_X, y: to.y }, to];
  }
  return null;
}

export function along(pts: { x: number; y: number }[], p: number) {
  const seg = pts.slice(1).map((q, i) => Math.hypot(q.x - pts[i].x, q.y - pts[i].y));
  const total = seg.reduce((a, b) => a + b, 0);
  let d = Math.max(0, Math.min(1, p)) * total;
  for (let i = 0; i < seg.length; i += 1) {
    if (d <= seg[i] || i === seg.length - 1) {
      const t = seg[i] ? d / seg[i] : 0;
      return { x: pts[i].x + (pts[i + 1].x - pts[i].x) * t, y: pts[i].y + (pts[i + 1].y - pts[i].y) * t };
    }
    d -= seg[i];
  }
  return pts[pts.length - 1];
}

const fmtVal = (v: number | null) => (v === null ? '·' : String(v));

/**
 * One frame of FIG. 6. `active` is the operation in flight (index `done`),
 * drawn at progress `p` from 0 to 1.
 */
export function aluSvg(s: AluState, mem: MemKind, active: Op | null = null, p = 0): string {
  const { n } = s;
  const { X, W } = MATRICES[n];
  const g = cellGeom(n);
  let out =
    '<defs><filter id="hw-glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="3.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>';

  // Memory: three matrices, each cell marked with how often it has crossed the bus.
  out += `<rect x="${MEM.x}" y="${MEM.y}" width="${MEM.w}" height="${MEM.h}" rx="10" class="hw-mem"/>`;
  out += `<text x="${MEM.x + 14}" y="${MEM.y + 22}" class="hw-label">Memory</text>`;
  out += `<text x="${MEM.x + MEM.w - 14}" y="${MEM.y + 22}" text-anchor="end" class="hw-note">${MEM_LABEL[mem]} · ${ENERGY[mem]} pJ a trip</text>`;
  const hot = active && active.t === 'load' ? { m: active.m === 'x' ? 0 : 1, r: active.r, c: active.c } : active && active.t === 'store' ? { m: 2, r: active.i, c: active.j } : null;
  const mats: { name: string; vals: (number | null)[][]; counts: number[][] | null }[] = [
    { name: 'X · inputs', vals: X, counts: s.fx },
    { name: 'W · weights', vals: W, counts: s.fw },
    { name: 'Z · results', vals: s.z, counts: null },
  ];
  mats.forEach((mat, m) => {
    const x0 = g.left(m);
    out += `<text x="${x0 + g.size / 2}" y="${g.top - 10}" text-anchor="middle" class="hw-mname">${mat.name}</text>`;
    for (let r = 0; r < n; r += 1)
      for (let c = 0; c < n; c += 1) {
        const x = x0 + c * g.cell;
        const y = g.top + r * g.cell;
        const count = mat.counts ? mat.counts[r][c] : 0;
        const isHot = hot && hot.m === m && hot.r === r && hot.c === c;
        const filled = m === 2 && mat.vals[r][c] !== null;
        const heat = mat.counts ? Math.min(1, count / n) : 0;
        const cls = `hw-cell${filled ? ' is-written' : ''}${isHot ? ' is-hot' : ''}`;
        const fill = heat > 0 ? ` style="fill:rgba(126,34,206,${(0.06 + heat * 0.2).toFixed(3)})"` : '';
        out += `<rect x="${x}" y="${y}" width="${g.cell}" height="${g.cell}" class="${cls}"${fill}${isHot ? ' filter="url(#hw-glow)"' : ''}/>`;
        out += `<text x="${x + g.cell / 2}" y="${y + g.cell / 2 + 5}" text-anchor="middle" class="hw-val">${fmtVal(mat.vals[r][c])}</text>`;
        if (count > 0) out += `<text x="${x + g.cell - 3}" y="${y + 10}" text-anchor="end" class="hw-count">×${count}</text>`;
      }
  });
  out += `<text x="${MEM.x + 14}" y="${MEM.y + MEM.h - 10}" class="hw-note">×3 = crossed the bus three times</text>`;

  // The bus: one lane, one value at a time.
  const top = MEM.y + MEM.h;
  out += `<line x1="${BUS_X - 13}" x2="${BUS_X - 13}" y1="${top}" y2="${CPU.y}" class="hw-bus"/>`;
  out += `<marker id="hw-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0 L8,4 L0,8 z" class="hw-arrow"/></marker>`;
  out += `<line x1="${BUS_X + 13}" x2="${BUS_X + 13}" y1="${top}" y2="${CPU.y}" class="hw-bus"/>`;
  out += `<text x="${BUS_X - 24}" y="${(top + CPU.y) / 2 + 4}" text-anchor="end" class="hw-label">Bus</text>`;
  out += `<text x="${BUS_X + 24}" y="${(top + CPU.y) / 2 + 4}" class="hw-note">one value per trip</text>`;

  // The CPU, symmetric about the bus.
  const aluOn = active?.t === 'mac';
  out += `<rect x="${CPU.x}" y="${CPU.y}" width="${CPU.w}" height="${CPU.h}" rx="10" class="hw-cpu"/>`;
  out += `<text x="${CPU.x + 14}" y="${CPU.y + 24}" class="hw-label is-dark">CPU</text>`;

  // One rail from the bus to the three registers.
  const cx = (r: { x: number; w: number }) => r.x + r.w / 2;
  out += `<path d="M${BUS_X},${CPU.y} V${REG_Y} M${cx(REG.x)},${REG_Y} V${RAIL_Y} H${cx(REG.w)} V${REG_Y}" class="hw-wire"/>`;

  // Into the ALU from either side, out of it up into the running sum.
  const ay = ALU.y + ALU.h / 2;
  const tip = 13; // how far the ALU's side points stick out
  out += `<path d="M${cx(REG.x)},${REG_Y + RH} V${ay} H${ALU.x}" class="hw-wire" marker-end="url(#hw-arrow)"/>`;
  out += `<path d="M${cx(REG.w)},${REG_Y + RH} V${ay} H${ALU.x + ALU.w}" class="hw-wire" marker-end="url(#hw-arrow)"/>`;
  out += `<path d="M${BUS_X},${ALU.y} V${REG_Y + RH}" class="hw-wire" marker-end="url(#hw-arrow)"/>`;

  const regs: [keyof typeof REG, string, number | null][] = [
    ['x', 'input x', s.regX],
    ['acc', 'running sum', s.acc],
    ['w', 'weight w', s.regW],
  ];
  for (const [k, label, v] of regs) {
    const r = REG[k];
    out += `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="7" class="hw-reg"/>`;
    out += `<text x="${cx(r)}" y="${r.y + 15}" text-anchor="middle" class="hw-reg-tag">${label}</text>`;
    out += `<text x="${cx(r)}" y="${r.y + 36}" text-anchor="middle" class="hw-reg-val">${fmtVal(v)}</text>`;
  }

  // The ALU: a hexagon, pointed where the two operands come in.
  const { x: lx, y: ty, w: aw, h: ah } = ALU;
  out += `<path d="M${lx},${ay} L${lx + tip},${ty} H${lx + aw - tip} L${lx + aw},${ay} L${lx + aw - tip},${ty + ah} H${lx + tip} Z" class="hw-alu${aluOn ? ' is-on' : ''}"${aluOn ? ' filter="url(#hw-glow)"' : ''}/>`;
  out += `<text x="${BUS_X}" y="${ay + 6}" text-anchor="middle" class="hw-alu-sym">× +</text>`;
  const busy = aluOn ? 'multiply-add' : active ? 'waiting for data' : s.done ? 'idle' : 'ready';
  out += `<text x="${BUS_X}" y="${ty + ah + 20}" text-anchor="middle" class="hw-status${aluOn ? ' is-on' : ''}">ALU · ${busy}</text>`;

  // The value in flight.
  const path = active ? opPath(n, active) : null;
  if (active && path) {
    const q = along(path, p);
    const v = active.t === 'load' ? (active.m === 'x' ? X[active.r][active.c] : W[active.r][active.c]) : s.acc;
    out += `<rect x="${(q.x - 16).toFixed(1)}" y="${(q.y - 11).toFixed(1)}" width="32" height="22" rx="5" class="hw-packet" filter="url(#hw-glow)"/>`;
    out += `<text x="${q.x.toFixed(1)}" y="${(q.y + 5).toFixed(1)}" text-anchor="middle" class="hw-packet-val">${fmtVal(v ?? null)}</text>`;
  }
  return out;
}

/* ================================================================ FIG. 7 */

export const P = 68;
const PE = 56;
const M0 = 10;
/** Spacing of the values still waiting at the edge: closer than the PEs. */
const PQ = 30;
const TOK = 20;
const OFF = 15;

/**
 * Inside the grid a value moves one PE (P) per tick. Before the edge the
 * waiting staircase is packed tighter (PQ), so the grid gets the room.
 */
export function arrayGeom(n: number) {
  const q = 2 * n - 1;
  const a = M0 + TOK / 2 + P / 2 + OFF + (2 * n - 2) * PQ;
  const ax = a;
  const ay = a;
  const size = ax + n * P + M0;
  const pos = (t: number) => (t >= -1 ? t * P : -P + (t + 1) * PQ);
  return { q, ax, ay, size, pos };
}

export interface ArrayCounts {
  macs: number;
  reads: number;
  busy: number;
}

/** After `c` clock cycles (0 to 3n − 2). */
export function arrayCounts(n: number, c: number): ArrayCounts {
  let macs = 0;
  let reads = 0;
  let busy = 0;
  const t = c - 1;
  for (let i = 0; i < n; i += 1)
    for (let k = 0; k < n; k += 1) {
      if (i + k <= t) reads += 2; // x_ik enters row i, and w_ki enters column i, at tick i + k
      for (let j = 0; j < n; j += 1) if (i + j + k <= t) macs += 1;
    }
  if (c > 0) for (let i = 0; i < n; i += 1) for (let j = 0; j < n; j += 1) if (t - i - j >= 0 && t - i - j < n) busy += 1;
  return { macs, reads, busy };
}

/** Running sums after `c` cycles. */
export function arrayAcc(n: number, c: number): number[][] {
  const { X, W } = MATRICES[n];
  const t = c - 1;
  return Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => {
      let s = 0;
      for (let k = 0; k < n && i + j + k <= t; k += 1) s += X[i][k] * W[k][j];
      return s;
    }),
  );
}

/**
 * One frame of FIG. 7 at continuous time `tau`: cycle c rests at
 * tau = c − 1, and the step to the next cycle moves every value one PE.
 */
export function arraySvg(n: number, c: number, tau: number): string {
  const { X, W } = MATRICES[n];
  const { q, ax, ay, pos } = arrayGeom(n);
  const total = 3 * n - 2;
  const acc = arrayAcc(n, c);
  const atRest = Math.abs(tau - (c - 1)) < 1e-6;
  let out =
    '<defs><filter id="pe-glow" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="3.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>';

  // Corner: the clock.
  const cx = M0 + 4;
  out += `<text x="${cx}" y="${M0 + 16}" class="hw-label">Clock cycle</text>`;
  out += `<text x="${cx}" y="${M0 + 52}" class="hw-cycle">${c}<tspan class="hw-cycle-of"> / ${total}</tspan></text>`;

  // Lanes: where the staircase of values waits to enter.
  for (let i = 0; i < n; i += 1) {
    const y = ay + i * P + P / 2 - 10;
    out += `<line x1="${M0}" x2="${ax}" y1="${y}" y2="${y}" class="hw-lane"/>`;
    const x = ax + i * P + P / 2 + OFF;
    out += `<line x1="${x}" x2="${x}" y1="${M0}" y2="${ay}" class="hw-lane"/>`;
  }
  out += `<rect x="${ax - 3}" y="${ay - 3}" width="${n * P + 6}" height="${n * P + 6}" rx="12" class="hw-edge"/>`;
  out += `<text x="${ax - 8}" y="${ay - 10}" text-anchor="end" class="hw-note">${n > 2 ? 'read once at the edge' : 'read once'}</text>`;

  // The processing elements.
  for (let i = 0; i < n; i += 1)
    for (let j = 0; j < n; j += 1) {
      const x = ax + j * P + (P - PE) / 2;
      const y = ay + i * P + (P - PE) / 2;
      const k = c - 1 - i - j;
      const busy = atRest && c > 0 && k >= 0 && k < n;
      out += `<rect x="${x}" y="${y}" width="${PE}" height="${PE}" rx="8" class="hw-pe${busy ? ' is-busy' : ''}"${busy ? ' filter="url(#pe-glow)"' : ''} data-pe="${i},${j}"/>`;
      if (busy) out += `<text x="${x + PE / 2}" y="${y + 22}" text-anchor="middle" class="hw-times">×</text>`;
      out += `<text x="${x + PE / 2}" y="${y + PE - 9}" text-anchor="middle" class="hw-acc"><tspan class="hw-acc-sigma">Σ </tspan>${acc[i][j]}</text>`;
    }

  // The values, at their continuous positions.
  const fade = (pos: number) => (pos > n - 1 ? Math.max(0, 1 - (pos - (n - 1)) / 0.55) : 1);
  for (let i = 0; i < n; i += 1)
    for (let k = 0; k < n; k += 1) {
      const col = tau - i - k; // x_ik's column
      if (col >= -q - 0.01 && col < n - 0.4) {
        const x = ax + pos(col) + P / 2 - OFF;
        const y = ay + i * P + P / 2 - 10;
        out += `<g opacity="${fade(col).toFixed(2)}"><rect x="${(x - TOK / 2).toFixed(1)}" y="${y - 10}" width="${TOK}" height="20" rx="4" class="hw-tok-x"/><text x="${x.toFixed(1)}" y="${y + 4.5}" text-anchor="middle" class="hw-tok-val">${X[i][k]}</text></g>`;
      }
      const row = tau - i - k; // w_ki's row, in column i
      if (row >= -q - 0.01 && row < n - 0.4) {
        const x = ax + i * P + P / 2 + OFF;
        const y = ay + pos(row) + P / 2 - 10;
        out += `<g opacity="${fade(row).toFixed(2)}"><rect x="${x - TOK / 2}" y="${(y - 10).toFixed(1)}" width="${TOK}" height="20" rx="4" class="hw-tok-w"/><text x="${x}" y="${(y + 4.5).toFixed(1)}" text-anchor="middle" class="hw-tok-val">${W[k][i]}</text></g>`;
      }
    }
  return out;
}

/* ================================================================ FIG. 8 */

export const SIZES = [2, 3, 4, 6, 8, 12, 16, 24, 32, 48, 64, 96, 128, 192, 256];

/** Energy per MAC (pJ) for n x n matrices. */
export function perMac(n: number, mem: MemKind) {
  const e = ENERGY[mem];
  const alu = (2 + 1 / n) * e + ENERGY.mac;
  const sysMove = (3 * e) / n;
  const sysHop = (2 * (n - 1) * ENERGY.hop) / n;
  const sys = sysMove + sysHop + ENERGY.mac;
  return { alu, sys, aluMove: alu - ENERGY.mac, sysMove: sysMove + sysHop };
}

const CH = { L: 50, R: 392, T: 22, B: 234 };
const YMIN = 1;
const YMAX = 3000;
const lx = (n: number) => CH.L + ((Math.log2(n) - 1) / 7) * (CH.R - CH.L);
const ly = (v: number) => CH.B - ((Math.log10(v) - Math.log10(YMIN)) / (Math.log10(YMAX) - Math.log10(YMIN))) * (CH.B - CH.T);

export function chartN(px: number): number {
  const t = 1 + ((px - CH.L) / (CH.R - CH.L)) * 7;
  return 2 ** Math.max(1, Math.min(8, t));
}

/** Energy per MAC against array size, log-log. viewBox 0 0 480 280. */
export function trafficChart(n: number, mem: MemKind): string {
  let out = '';
  for (const v of [1, 10, 100, 1000]) {
    out += `<line x1="${CH.L}" x2="${CH.R}" y1="${ly(v).toFixed(1)}" y2="${ly(v).toFixed(1)}" class="plot-grid"/>`;
    out += `<text x="${CH.L - 8}" y="${(ly(v) + 4).toFixed(1)}" text-anchor="end" class="lab-tick">${v.toLocaleString('en')}</text>`;
  }
  for (const v of [2, 4, 8, 16, 32, 64, 128, 256]) {
    out += `<line x1="${lx(v).toFixed(1)}" x2="${lx(v).toFixed(1)}" y1="${CH.T}" y2="${CH.B}" class="plot-grid"/>`;
    out += `<text x="${lx(v).toFixed(1)}" y="${CH.B + 17}" text-anchor="middle" class="lab-tick">${v}</text>`;
  }
  out += `<line x1="${CH.L}" x2="${CH.R}" y1="${CH.B}" y2="${CH.B}" class="plot-axis"/>`;
  out += `<line x1="${CH.L}" x2="${CH.L}" y1="${CH.T}" y2="${CH.B}" class="plot-axis"/>`;
  out += `<text x="${CH.L}" y="${CH.T - 8}" class="lab-tick">pJ per MAC (log scale)</text>`;
  out += `<text x="${CH.R}" y="${CH.B + 36}" text-anchor="end" class="lab-tick">array size n (n × n PEs) →</text>`;

  // The floor: arithmetic alone.
  out += `<line x1="${CH.L}" x2="${CH.R}" y1="${ly(ENERGY.mac).toFixed(1)}" y2="${ly(ENERGY.mac).toFixed(1)}" class="hw-floor"/>`;
  out += `<text x="${CH.L + 6}" y="${(ly(ENERGY.mac) + 15).toFixed(1)}" class="lab-tick">arithmetic alone · 4.6 pJ</text>`;

  // The two designs.
  const pts = (key: 'alu' | 'sys') => {
    let d = '';
    for (let i = 0; i <= 140; i += 1) {
      const v = 2 ** (1 + (7 * i) / 140);
      d += `${d ? 'L' : 'M'}${lx(v).toFixed(1)},${ly(perMac(v, mem)[key]).toFixed(1)}`;
    }
    return d;
  };
  out += `<path d="${pts('alu')}" class="hw-line-alu"/>`;
  out += `<path d="${pts('sys')}" class="hw-line-sys"/>`;
  const end = perMac(256, mem);
  out += `<text x="${CH.R + 8}" y="${(ly(end.alu) + 4).toFixed(1)}" class="hw-end is-alu">one ALU</text>`;
  out += `<text x="${CH.R + 8}" y="${(ly(end.sys) + 4).toFixed(1)}" class="hw-end is-sys">systolic</text>`;

  // The current size.
  const e = perMac(n, mem);
  const x = lx(n);
  out += `<line x1="${x.toFixed(1)}" x2="${x.toFixed(1)}" y1="${CH.T}" y2="${CH.B}" class="hw-rule"/>`;
  out += `<circle cx="${x.toFixed(1)}" cy="${ly(e.alu).toFixed(1)}" r="5" class="hw-dot is-alu"/>`;
  out += `<circle cx="${x.toFixed(1)}" cy="${ly(e.sys).toFixed(1)}" r="5" class="hw-dot is-sys"/>`;
  const right = x < (CH.L + CH.R) / 2 + 40;
  const tx = x + (right ? 10 : -10);
  const anchor = right ? 'start' : 'end';
  out += `<text x="${tx.toFixed(1)}" y="${(ly(e.alu) - 9).toFixed(1)}" text-anchor="${anchor}" class="lab-tick lab-tick-ink">${pj(e.alu)}</text>`;
  const sysY = ly(e.sys) + (ly(e.sys) > ly(ENERGY.mac) - 16 ? -9 : 16);
  out += `<text x="${tx.toFixed(1)}" y="${sysY.toFixed(1)}" text-anchor="${anchor}" class="lab-tick lab-tick-accent">${pj(e.sys)}</text>`;
  return out;
}
