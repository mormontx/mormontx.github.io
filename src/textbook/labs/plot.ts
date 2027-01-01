/** Lightweight SVG plotter & safe Python parameter/Boolean parser for A1 inquiry workbenches. */

export type PyVal = number | boolean | string | number[];

const esc = (s: unknown) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Parse `name = value` lines from editable Python code (zero eval). */
export function parsePyBindings<T extends Record<string, PyVal>>(code: string, defaults: T): { vals: T; warnings: string[] } {
  const vals: Record<string, PyVal> = { ...defaults };
  const warnings: string[] = [];

  for (const rawLine of code.split('\n')) {
    // Strip inline comments outside quotes
    let line = '';
    let q: '' | '"' | "'" = '';
    for (let i = 0; i < rawLine.length; i++) {
      const ch = rawLine[i];
      if (q) {
        line += ch;
        if (ch === q && rawLine[i - 1] !== '\\') q = '';
      } else if (ch === '"' || ch === "'") {
        q = ch;
        line += ch;
      } else if (ch === '#') {
        break;
      } else {
        line += ch;
      }
    }
    const trimmed = line.trim();
    if (!trimmed) continue;
    const eq = trimmed.indexOf('=');
    if (eq < 1 || trimmed[eq + 1] === '=') continue;
    const key = trimmed.slice(0, eq).trim();
    const rhs = trimmed.slice(eq + 1).trim();
    if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(key) || !(key in defaults)) continue;

    const def = defaults[key];
    try {
      if (typeof def === 'boolean') {
        if (rhs === 'True' || rhs === 'true') vals[key] = true;
        else if (rhs === 'False' || rhs === 'false') vals[key] = false;
        else warnings.push(`${key}: expected True or False`);
      } else if (typeof def === 'number') {
        const n = Number(rhs.replace(/_/g, ''));
        if (Number.isFinite(n)) vals[key] = n;
        else warnings.push(`${key}: expected a number`);
      } else if (typeof def === 'string') {
        const m = rhs.match(/^(['"])([\s\S]*)\1$/);
        if (m) vals[key] = m[2];
        else warnings.push(`${key}: wrap text in quotes`);
      } else if (Array.isArray(def)) {
        const m = rhs.match(/^\[([\s\S]*)\]$/);
        if (!m) {
          warnings.push(`${key}: expected a list like [1, 2, 3]`);
        } else {
          const items = m[1]
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
            .map((s) => Number(s));
          if (items.every((n) => Number.isFinite(n))) vals[key] = items;
          else warnings.push(`${key}: list items must be numbers`);
        }
      }
    } catch {
      warnings.push(`${key}: could not parse "${rhs}"`);
    }
  }
  return { vals: vals as T, warnings };
}

/** Recursive-descent Boolean expression evaluator supporting A/B/C, 0/1, not/~, and/&, or/|, xor/^, NAND(), NOR(). */
export function evalBoolExpr(expr: string, env: Record<string, number>): number {
  const s = expr
    .replace(/\bNOT\b/gi, '!')
    .replace(/\bAND\b/gi, '&')
    .replace(/\bOR\b/gi, '|')
    .replace(/\bXOR\b/gi, '^')
    .replace(/~/g, '!');
  const toks: string[] = [];
  let i = 0;
  while (i < s.length) {
    if (/\s/.test(s[i])) { i++; continue; }
    if ('()!&|^,'.includes(s[i])) { toks.push(s[i++]); continue; }
    const m = s.slice(i).match(/^[a-zA-Z0-9_]+/);
    if (!m) throw new Error(`Unexpected character "${s[i]}"`);
    toks.push(m[0]);
    i += m[0].length;
  }
  let pos = 0;
  const peek = () => toks[pos];
  const take = () => toks[pos++];

  const parseOr = (): number => {
    let left = parseXor();
    while (peek() === '|') { take(); left = left | parseXor(); }
    return left;
  };
  const parseXor = (): number => {
    let left = parseAnd();
    while (peek() === '^') { take(); left = left ^ parseAnd(); }
    return left;
  };
  const parseAnd = (): number => {
    let left = parseNot();
    while (peek() === '&') { take(); left = left & parseNot(); }
    return left;
  };
  const parseNot = (): number => {
    if (peek() === '!') { take(); return parseNot() ? 0 : 1; }
    return parseAtom();
  };
  const parseAtom = (): number => {
    const t = take();
    if (!t) throw new Error('Incomplete Boolean expression');
    if (t === '(') {
      const v = parseOr();
      if (take() !== ')') throw new Error('Missing closing parenthesis ")"');
      return v;
    }
    const up = t.toUpperCase();
    if (up === 'NAND' || up === 'NOR' || up === 'AND' || up === 'OR' || up === 'XOR') {
      if (take() !== '(') throw new Error(`Expected "(" after ${up}`);
      const a = parseOr();
      if (take() !== ',') throw new Error(`Expected "," inside ${up}(x, y)`);
      const b = parseOr();
      if (take() !== ')') throw new Error(`Expected ")" after ${up}(x, y)`);
      if (up === 'NAND') return a & b ? 0 : 1;
      if (up === 'NOR') return a | b ? 0 : 1;
      if (up === 'AND') return a & b;
      if (up === 'OR') return a | b;
      return a ^ b;
    }
    if (t === '0' || t === '1') return Number(t);
    if (up in env) return env[up] ? 1 : 0;
    if (t in env) return env[t] ? 1 : 0;
    throw new Error(`Unknown variable "${t}" (use A, B, C, 0, or 1)`);
  };

  const out = parseOr();
  if (pos < toks.length) throw new Error(`Unexpected token "${toks[pos]}"`);
  return out ? 1 : 0;
}

export interface LineSeries {
  name: string;
  color: string;
  dash?: string;
  pts: [number, number][];
}

export interface RefLine {
  axis: 'x' | 'y';
  val: number;
  label: string;
  color: string;
}

export interface DotMarker {
  x: number;
  y: number;
  color: string;
  label?: string;
}

export function renderLinePlot(opts: {
  title: string;
  xLabel: string;
  yLabel: string;
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  series: LineSeries[];
  refs?: RefLine[];
  dots?: DotMarker[];
  fmtX?: (v: number) => string;
  fmtY?: (v: number) => string;
}): string {
  const W = 470;
  const H = 278;
  const padL = 56;
  const padR = 18;
  const padT = 30;
  const padB = 54 + (opts.series.length > 2 ? 18 : 0);
  const pw = W - padL - padR;
  const ph = H - padT - padB;
  const xSpan = Math.max(1e-9, opts.xMax - opts.xMin);
  const ySpan = Math.max(1e-9, opts.yMax - opts.yMin);
  const X = (v: number) => padL + ((Math.max(opts.xMin, Math.min(opts.xMax, v)) - opts.xMin) / xSpan) * pw;
  const Y = (v: number) => padT + ph - ((Math.max(opts.yMin, Math.min(opts.yMax, v)) - opts.yMin) / ySpan) * ph;
  const fX = opts.fmtX ?? ((v) => (Math.abs(v) >= 100 ? `${Math.round(v)}` : `${Number(v.toFixed(1))}`));
  const fY = opts.fmtY ?? ((v) => (Math.abs(v) >= 100 ? `${Math.round(v)}` : `${Number(v.toFixed(1))}`));

  let o = `<svg viewBox="0 0 ${W} ${H}" class="wb-svg" role="img" aria-label="${esc(opts.title)}">`;
  o += `<rect x="0" y="0" width="${W}" height="${H}" rx="10" class="wb-bg"/>`;
  o += `<text x="${padL}" y="19" class="wb-title">${esc(opts.title)}</text>`;

  // Gridlines & ticks
  for (let i = 0; i <= 4; i++) {
    const yv = opts.yMin + (ySpan * i) / 4;
    const yp = Y(yv);
    o += `<line x1="${padL}" y1="${yp.toFixed(1)}" x2="${W - padR}" y2="${yp.toFixed(1)}" class="wb-grid"/>`;
    o += `<text x="${padL - 7}" y="${(yp + 3.5).toFixed(1)}" text-anchor="end" class="wb-tick">${esc(fY(yv))}</text>`;

    const xv = opts.xMin + (xSpan * i) / 4;
    const xp = X(xv);
    o += `<line x1="${xp.toFixed(1)}" y1="${padT}" x2="${xp.toFixed(1)}" y2="${padT + ph}" class="wb-grid"/>`;
    o += `<text x="${xp.toFixed(1)}" y="${padT + ph + 14}" text-anchor="middle" class="wb-tick">${esc(fX(xv))}</text>`;
  }

  // Axes
  o += `<path d="M${padL},${padT} V${padT + ph} H${W - padR}" fill="none" class="wb-axis"/>`;
  o += `<text x="${padL + pw / 2}" y="${padT + ph + 30}" text-anchor="middle" class="wb-muted">${esc(opts.xLabel)}</text>`;
  o += `<text x="14" y="${padT + ph / 2}" text-anchor="middle" transform="rotate(-90 14 ${padT + ph / 2})" class="wb-muted">${esc(opts.yLabel)}</text>`;

  // Reference lines
  for (const ref of opts.refs ?? []) {
    if (ref.axis === 'y' && ref.val >= opts.yMin && ref.val <= opts.yMax) {
      const yp = Y(ref.val);
      o += `<line x1="${padL}" y1="${yp.toFixed(1)}" x2="${W - padR}" y2="${yp.toFixed(1)}" stroke="${ref.color}" stroke-width="1.5" stroke-dasharray="5 4"/>`;
      o += `<text x="${W - padR - 4}" y="${(yp - 4).toFixed(1)}" text-anchor="end" fill="${ref.color}" class="wb-ref">${esc(ref.label)}</text>`;
    } else if (ref.axis === 'x' && ref.val >= opts.xMin && ref.val <= opts.xMax) {
      const xp = X(ref.val);
      o += `<line x1="${xp.toFixed(1)}" y1="${padT}" x2="${xp.toFixed(1)}" y2="${padT + ph}" stroke="${ref.color}" stroke-width="1.5" stroke-dasharray="5 4"/>`;
      o += `<text x="${(xp + 4).toFixed(1)}" y="${padT + 12}" text-anchor="start" fill="${ref.color}" class="wb-ref">${esc(ref.label)}</text>`;
    }
  }

  // Series
  for (const s of opts.series) {
    if (!s.pts.length) continue;
    const d = s.pts.map(([x, y]) => `${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join(' ');
    o += `<polyline points="${d}" fill="none" stroke="${s.color}" stroke-width="2.4" stroke-linejoin="round"${s.dash ? ` stroke-dasharray="${s.dash}"` : ''}/>`;
  }

  // Highlight markers
  for (const m of opts.dots ?? []) {
    const xp = X(m.x);
    const yp = Y(m.y);
    o += `<circle cx="${xp.toFixed(1)}" cy="${yp.toFixed(1)}" r="4.8" fill="${m.color}" stroke="#1a0f2e" stroke-width="1.8"/>`;
    if (m.label) {
      const anchor = xp > W - 110 ? 'end' : 'start';
      const dx = anchor === 'end' ? -7 : 7;
      o += `<text x="${(xp + dx).toFixed(1)}" y="${(yp - 6).toFixed(1)}" text-anchor="${anchor}" fill="${m.color}" class="wb-ref">${esc(m.label)}</text>`;
    }
  }

  // Legend
  const perRow = 2;
  opts.series.forEach((s, idx) => {
    const rowIdx = Math.floor(idx / perRow);
    const colIdx = idx % perRow;
    const lx = padL + colIdx * 195;
    const ly = H - (opts.series.length > 2 ? 26 : 12) + rowIdx * 14;
    o += `<line x1="${lx}" y1="${ly - 3}" x2="${lx + 14}" y2="${ly - 3}" stroke="${s.color}" stroke-width="2.5"${s.dash ? ` stroke-dasharray="${s.dash}"` : ''}/>`;
    o += `<text x="${lx + 18}" y="${ly}" class="wb-tick">${esc(s.name)}</text>`;
  });

  o += '</svg>';
  return o;
}

export function renderBarPlot(opts: {
  title: string;
  yLabel: string;
  bars: { label: string; value: number; color: string; tag?: string }[];
  yMax?: number;
  ref?: { val: number; label: string; color: string };
}): string {
  const W = 470;
  const H = 250;
  const padL = 56;
  const padR = 16;
  const padT = 30;
  const padB = 42;
  const pw = W - padL - padR;
  const ph = H - padT - padB;
  const maxV = Math.max(opts.yMax ?? 0, opts.ref?.val ?? 0, ...opts.bars.map((b) => b.value), 1) * 1.12;
  const Y = (v: number) => padT + ph - (Math.max(0, v) / maxV) * ph;

  let o = `<svg viewBox="0 0 ${W} ${H}" class="wb-svg" role="img" aria-label="${esc(opts.title)}">`;
  o += `<rect x="0" y="0" width="${W}" height="${H}" rx="10" class="wb-bg"/>`;
  o += `<text x="${padL}" y="19" class="wb-title">${esc(opts.title)}</text>`;

  for (let i = 0; i <= 4; i++) {
    const v = (maxV * i) / 4;
    const yp = Y(v);
    o += `<line x1="${padL}" y1="${yp.toFixed(1)}" x2="${W - padR}" y2="${yp.toFixed(1)}" class="wb-grid"/>`;
    o += `<text x="${padL - 7}" y="${(yp + 3.5).toFixed(1)}" text-anchor="end" class="wb-tick">${v >= 100 ? Math.round(v) : Number(v.toFixed(1))}</text>`;
  }
  o += `<path d="M${padL},${padT} V${padT + ph} H${W - padR}" fill="none" class="wb-axis"/>`;
  o += `<text x="14" y="${padT + ph / 2}" text-anchor="middle" transform="rotate(-90 14 ${padT + ph / 2})" class="wb-muted">${esc(opts.yLabel)}</text>`;

  const step = pw / Math.max(1, opts.bars.length);
  const bw = Math.min(54, step * 0.62);
  opts.bars.forEach((b, i) => {
    const x = padL + i * step + (step - bw) / 2;
    const y = Y(b.value);
    const bh = Math.max(0, padT + ph - y);
    o += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="5" fill="${b.color}"/>`;
    o += `<text x="${(x + bw / 2).toFixed(1)}" y="${(y - 5).toFixed(1)}" text-anchor="middle" class="wb-ref" fill="${b.color}">${esc(b.tag ?? (b.value >= 100 ? Math.round(b.value) : Number(b.value.toFixed(1))))}</text>`;
    o += `<text x="${(x + bw / 2).toFixed(1)}" y="${padT + ph + 16}" text-anchor="middle" class="wb-tick">${esc(b.label)}</text>`;
  });

  if (opts.ref) {
    const yp = Y(opts.ref.val);
    o += `<line x1="${padL}" y1="${yp.toFixed(1)}" x2="${W - padR}" y2="${yp.toFixed(1)}" stroke="${opts.ref.color}" stroke-width="1.6" stroke-dasharray="5 4"/>`;
    o += `<text x="${W - padR - 4}" y="${(yp - 4).toFixed(1)}" text-anchor="end" fill="${opts.ref.color}" class="wb-ref">${esc(opts.ref.label)}</text>`;
  }

  o += '</svg>';
  return o;
}
