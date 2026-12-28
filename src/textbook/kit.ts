/** Small building blocks for the textbook's live figures. No framework. */
export type Child = Node | string | number | null | undefined | false;
type Attrs = Record<string, unknown>;

export function h<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Attrs = {}, ...kids: Child[]): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === false || v === null) continue;
    if (k === 'html') el.innerHTML = String(v);
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v as EventListener);
    else if (k === 'value') (el as HTMLInputElement).value = String(v);
    else el.setAttribute(k, v === true ? '' : String(v));
  }
  el.append(...kids.filter((c): c is Node | string | number => c !== null && c !== undefined && c !== false).map((c) => (c instanceof Node ? c : String(c))));
  return el;
}

export const esc = (s: unknown) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const row = (...kids: Child[]) => h('div', { class: 'wg-row' }, ...kids);
export const cols = (...kids: Child[]) => h('div', { class: 'wg-cols' }, ...kids);
export const buttons = (...kids: Child[]) => h('div', { class: 'lab-buttons' }, ...kids);
export const btn = (label: string, on: () => void, primary = false) => h('button', { type: 'button', class: `lab-btn${primary ? ' is-primary' : ''}`, onclick: on }, label);
export const legend = (...items: [string, string][]) => h('div', { class: 'wg-legend', html: items.map(([c, t]) => `<span><i style="background:${c}"></i>${esc(t)}</span>`).join('') });

let uid = 0;
/** One choice out of a few, as the lab's segmented radios. */
export function seg<T extends string | number>(label: string, options: [T, string][], value: T, on: (v: T) => void) {
  const name = `wg-${(uid += 1)}`;
  return h(
    'div',
    { class: 'lab-field' },
    h('span', { class: 'lab-field-head' }, label),
    h(
      'div',
      { class: 'lab-seg', role: 'radiogroup', 'aria-label': label },
      ...options.map(([v, text]) => h('label', {}, h('input', { type: 'radio', name, checked: v === value, onchange: () => on(v) }), h('span', {}, text))),
    ),
  );
}

export function range(label: string, min: number, max: number, step: number, value: number, on: (v: number) => void, fmt: (v: number) => string = String) {
  const out = h('output', {}, fmt(value));
  const input = h('input', { type: 'range', class: 'lab-range', min, max, step, value, 'aria-valuetext': fmt(value) });
  input.value = String(value);
  input.addEventListener('input', () => {
    const v = Number(input.value);
    out.textContent = fmt(v);
    input.setAttribute('aria-valuetext', fmt(v));
    on(v);
  });
  return h('label', { class: 'lab-field' }, h('span', { class: 'lab-field-head' }, label, ' ', out), input);
}

export function readouts(...keys: string[]) {
  const dd = new Map(keys.map((k) => [k, h('dd', {}, '—')]));
  const el = h('dl', { class: 'lab-readouts' }, ...keys.map((k) => h('div', {}, h('dt', {}, k), dd.get(k)!)));
  return { el, set: (vals: Record<string, string | number>) => Object.entries(vals).forEach(([k, v]) => (dd.get(k)!.textContent = String(v))) };
}

export function note(text = '') {
  const el = h('p', { class: 'lab-note', 'aria-live': 'polite', html: text });
  return { el, set: (html: string) => (el.innerHTML = html) };
}

export function svg(w: number, ht: number, label: string, minWidth = 0) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  el.setAttribute('viewBox', `0 0 ${w} ${ht}`);
  el.setAttribute('class', 'wg-svg');
  el.setAttribute('role', 'img');
  el.setAttribute('aria-label', label);
  if (minWidth) el.style.minWidth = `${minWidth}px`;
  const wrap = h('div', { class: 'wg-scroll' }, el);
  return { el, wrap, draw: (inner: string) => (el.innerHTML = inner), size: (nw: number, nh: number) => el.setAttribute('viewBox', `0 0 ${nw} ${nh}`) };
}

export const text = (x: number, y: number, s: unknown, cls = '', anchor = 'middle') => `<text x="${x}" y="${y}" text-anchor="${anchor}" class="${cls}">${esc(s)}</text>`;
export const box = (x: number, y: number, w: number, ht: number, fill: string, stroke = '#c9b3e6', sw = 1.5, rx = 8) => `<rect x="${x}" y="${y}" width="${w}" height="${ht}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
export const line = (x1: number, y1: number, x2: number, y2: number, stroke = '#c9b3e6', w = 1.5, dash = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;

export function table(head: string[], rows: Child[][], opts: { on?: number; cell?: (r: number, c: number) => string } = {}) {
  return h(
    'div',
    { class: 'wg-scroll' },
    h(
      'table',
      { class: 'wg-table' },
      h('thead', {}, h('tr', {}, ...head.map((x) => h('th', {}, x)))),
      h('tbody', {}, ...rows.map((r, i) => h('tr', { class: opts.on === i ? 'is-on' : undefined }, ...r.map((c, j) => h('td', { class: opts.cell?.(i, j) || undefined }, c))))),
    ),
  );
}

/** A place whose contents are redrawn whole. */
export function slot() {
  const el = h('div', {});
  return { el, put: (...kids: Child[]) => el.replaceChildren(...kids.filter((k): k is Node => k instanceof Node)) };
}

/** Seeded random numbers, so a figure starts the same way every time. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pointer position in an SVG's own units. */
export function at(el: SVGSVGElement, e: PointerEvent) {
  const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(el.getScreenCTM()!.inverse());
  return { x: p.x, y: p.y };
}

export const C = { night: '#1a0f2e', neon: '#39ff14', green: '#16a34a', mint: '#dcfce7', purple: '#7e22ce', lilac: '#f3e8ff', line: '#c9b3e6', mute: '#6b5f7d', paper: '#fcfaff', amber: '#b45309', sun: '#fef3c7' };
