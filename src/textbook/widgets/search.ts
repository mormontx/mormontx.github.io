import { btn, buttons, C, note, range, svg, text } from '../kit';

export default function (host: HTMLElement) {
  const A = [3, 8, 12, 17, 21, 26, 30, 34, 41, 47, 52, 58, 63, 70, 77, 85];
  let want = 58;
  let k = 0;
  const pic = svg(680, 200, 'The same sorted list searched two ways', 520);
  const n = note();
  const lin = () => { const s: number[] = []; for (let i = 0; i < A.length; i += 1) { s.push(i); if (A[i] === want) break; } return s; };
  const bin = () => { const s: [number, number, number][] = []; let [l, h] = [0, A.length - 1]; while (l <= h) { const m = Math.floor((l + h) / 2); s.push([l, h, m]); if (A[m] === want) break; if (A[m] < want) l = m + 1; else h = m - 1; } return s; };
  const draw = () => {
    const [L, B] = [lin(), bin()];
    const cell = (i: number, y: number, fill: string, stroke = C.line, w = 1.5, dim = false) => `<g opacity="${dim ? 0.3 : 1}"><rect x="${10 + i * 41}" y="${y}" width="38" height="36" rx="5" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>${text(29 + i * 41, y + 23, A[i], 'mono')}</g>`;
    const li = Math.min(k, L.length) - 1;
    const bi = Math.min(k, B.length) - 1;
    let o = text(10, 18, `Linear search: ${Math.max(0, li + 1)} comparison${li === 0 ? '' : 's'}`, '', 'start');
    A.forEach((v, i) => { const now = li >= 0 && L[li] === i; o += cell(i, 28, now ? (v === want ? C.neon : C.lilac) : '#fff', now ? C.purple : C.line, now ? 3 : 1.5, li >= 0 && i < L[li]); });
    const b = bi >= 0 ? B[bi] : [0, A.length - 1, -1];
    o += text(10, 104, `Binary search: ${Math.max(0, bi + 1)} comparison${bi === 0 ? '' : 's'}`, '', 'start');
    A.forEach((v, i) => { const now = i === b[2]; o += cell(i, 114, now ? (v === want ? C.neon : C.lilac) : '#fff', now ? C.purple : C.line, now ? 3 : 1.5, i < b[0] || i > b[1]); });
    if (bi >= 0) o += text(29 + b[0] * 41, 168, 'low', 'small') + text(29 + b[1] * 41, b[0] === b[1] ? 196 : 168, 'high', 'small') + text(29 + b[2] * 41, b[2] === b[0] || b[2] === b[1] ? 182 : 168, 'mid', 'small');
    pic.draw(o);
    const over = k >= Math.max(L.length, B.length);
    const found = A.includes(want);
    n.set(k === 0 ? `Looking for <strong>${want}</strong>. Predict how many comparisons each method will need.` : over ? `<strong>${found ? `Found ${want}.` : `${want} is not in the list.`} Linear needed ${L.length}, binary ${B.length}.</strong> With 16 items, linear needs at most 16 and binary at most 5. With a million: a million against 20. But binary search works only on sorted data.` : `Binary search looks at the middle and throws away the half that cannot hold ${want}.`);
    next.disabled = over;
  };
  const next = btn('Next comparison', () => { k += 1; draw(); }, true);
  host.append(range('Look for', 0, A.length, 1, 11, (v) => { want = v < A.length ? A[v] : 50; k = 0; draw(); }, (v) => (v < A.length ? String(A[v]) : '50 (not there)')), pic.wrap, buttons(next, btn('Run both', () => { k = 99; draw(); }), btn('Start again', () => { k = 0; draw(); })), n.el);
  draw();
}
