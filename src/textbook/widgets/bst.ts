import { btn, buttons, C, h, line, note, row, svg, text } from '../kit';

interface N { v: number; l: N | null; r: N | null }
export default function (host: HTMLElement) {
  let root: N | null = null;
  let path: number[] = [];
  const ins = (t: N | null, v: number): N => (!t ? { v, l: null, r: null } : v < t.v ? { ...t, l: ins(t.l, v) } : v > t.v ? { ...t, r: ins(t.r, v) } : t);
  const min = (t: N): number => (t.l ? min(t.l) : t.v);
  const del = (t: N | null, v: number): N | null => {
    if (!t) return null;
    if (v < t.v) return { ...t, l: del(t.l, v) };
    if (v > t.v) return { ...t, r: del(t.r, v) };
    if (!t.l) return t.r;
    if (!t.r) return t.l;
    const m = min(t.r);
    return { v: m, l: t.l, r: del(t.r, m) };
  };
  const walk = (v: number) => { const p: number[] = []; let t = root; while (t) { p.push(t.v); if (t.v === v) return { p, node: t }; t = v < t.v ? t.l : t.r; } return { p, node: null }; };
  const depth = (t: N | null): number => (t ? 1 + Math.max(depth(t.l), depth(t.r)) : 0);
  const order = (t: N | null, how: string): number[] => (!t ? [] : how === 'pre' ? [t.v, ...order(t.l, how), ...order(t.r, how)] : how === 'in' ? [...order(t.l, how), t.v, ...order(t.r, how)] : [...order(t.l, how), ...order(t.r, how), t.v]);
  const pic = svg(680, 300, 'A binary search tree', 480);
  const n = note();
  const inp = h('input', { class: 'wg-input', type: 'number', value: 45, min: 0, max: 99, style: 'width:6rem', 'aria-label': 'Value' });
  const val = () => Math.max(0, Math.min(99, Math.trunc(Number(inp.value) || 0)));
  const draw = () => {
    let e = '';
    let o = '';
    const place = (t: N, x: number, y: number, w: number) => {
      for (const [kid, s] of [[t.l, -1], [t.r, 1]] as [N | null, number][]) if (kid) { const kx = x + s * w; e += line(x, y, kx, y + 56, path.includes(kid.v) && path.includes(t.v) ? C.green : C.line, path.includes(kid.v) && path.includes(t.v) ? 4 : 2); place(kid, kx, y + 56, w / 2); }
      const on = path.includes(t.v);
      o += `<circle cx="${x}" cy="${y}" r="18" fill="${on ? C.neon : C.lilac}" stroke="${on ? C.green : C.purple}" stroke-width="2"/>` + text(x, y + 5, t.v, 'mono');
    };
    if (root) place(root, 340, 28, 165);
    pic.draw(e + o || text(340, 140, 'empty tree', 'small'));
  };
  const say = (m: string, p: number[] = []) => { path = p; n.set(m); draw(); };
  const reset = () => { root = null; [50, 30, 70, 20, 40, 60, 80].forEach((v) => (root = ins(root, v))); say('Smaller values go left, larger go right, at every node. Seven nodes, three levels.'); };
  host.append(pic.wrap, row(h('label', { class: 'lab-field' }, h('span', { class: 'lab-field-head' }, 'Value'), inp), buttons(
    btn('Insert', () => { const v = val(); const w = walk(v); if (w.node) return say(`${v} is already in the tree. This tree keeps one of each.`, w.p); if (w.p.length >= 5) return say('That would need a sixth level, which this drawing has no room for.', w.p); root = ins(root, v); say(`Compared with ${w.p.join(', then ')}. The empty place there becomes the new node.`, [...w.p, v]); }, true),
    btn('Search', () => { const v = val(); const w = walk(v); say(`${w.node ? `Found ${v}` : `${v} is not here`} after ${w.p.length} comparison${w.p.length === 1 ? '' : 's'}: ${w.p.join(' → ')}. Each step discards a whole branch.`, w.p); }),
    btn('Delete', () => { const v = val(); const w = walk(v); if (!w.node) return say(`${v} is not in the tree.`, w.p); const two = w.node.l && w.node.r; const m = two ? min(w.node.r!) : 0; root = del(root, v); say(two ? `${v} had two children, so it is replaced by ${m}, the smallest value in its right branch. The order still holds.` : `${v} had ${w.node.l || w.node.r ? 'one child, which moves up into its place' : 'no children, so it is simply removed'}.`, two ? [m] : []); }))),
    buttons(btn('In-order', () => say(`Left, node, right: <strong>${order(root, 'in').join(', ')}</strong>. In-order always gives sorted output.`)), btn('Pre-order', () => say(`Node, left, right: <strong>${order(root, 'pre').join(', ')}</strong>. Useful for copying a tree.`)), btn('Post-order', () => say(`Left, right, node: <strong>${order(root, 'post').join(', ')}</strong>. Useful for deleting a tree, children first.`)), btn('Insert 1 to 5 in order', () => { root = null; [1, 2, 3, 4, 5].forEach((v) => (root = ins(root, v))); say(`Sorted input makes a chain ${depth(root)} levels deep. It is really a linked list, and search is O(n).`); }), btn('Reset', reset)),
    n.el);
  reset();
}
