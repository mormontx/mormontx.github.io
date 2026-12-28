import { btn, buttons, C, h, note, row, seg, svg, text } from '../kit';

export default function (host: HTMLElement) {
  let kind = 'single';
  let items = [12, 7, 31, 5];
  let hot = -1;
  const pic = svg(700, 170, 'Nodes joined by pointers', 540);
  const n = note();
  const inp = h('input', { class: 'wg-input', type: 'number', value: 20, min: 0, max: 99, style: 'width:6rem', 'aria-label': 'Value' });
  const val = () => Math.max(0, Math.min(99, Math.trunc(Number(inp.value) || 0)));
  const say = (m: string, i = -1) => { hot = i; n.set(m); draw(); };
  const draw = () => {
    const W = 112;
    const xs = items.map((_, i) => 60 + i * W);
    let o = '<defs><marker id="ll-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="10" markerHeight="10" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#16a34a"/></marker></defs>';
    const arrow = (d: string, dash = '') => `<path d="${d}" fill="none" stroke="${C.green}" stroke-width="2.2" marker-end="url(#ll-a)"${dash}/>`;
    o += text(24, 24, 'head') + (items.length ? arrow('M24,30 V72 H58') : text(24, 60, 'null', 'mono'));
    items.forEach((v, i) => {
      const x = xs[i];
      o += `<rect x="${x}" y="52" width="76" height="44" rx="7" fill="${i === hot ? C.neon : C.lilac}" stroke="${C.purple}" stroke-width="2"/><line x1="${x + 50}" x2="${x + 50}" y1="52" y2="96" stroke="${C.purple}"/>` + text(x + 25, 79, v, 'mono') + `<circle cx="${x + 63}" cy="74" r="4" fill="${C.purple}"/>`;
      if (i < items.length - 1) o += arrow(`M${x + 63},${kind === 'double' ? 66 : 74} H${x + W - 2}`) + (kind === 'double' ? arrow(`M${x + W},86 H${x + 78}`) : '');
      else if (kind === 'circular') o += arrow(`M${x + 63},74 H${x + 92} V140 H${xs[0] + 25} V98`);
      else o += arrow(`M${x + 63},74 H${x + 96}`) + text(x + 100, 79, 'null', 'mono', 'start');
    });
    pic.draw(o);
  };
  const full = () => items.length >= 5 && (say('Five nodes fit in this drawing. A real list keeps growing while there is memory.'), true);
  const SAY: Record<string, string> = { single: 'Each node holds a value and a pointer to the next. The last points to null.', double: 'Each node also points back to the one before, so you can walk both ways, at the cost of an extra pointer per node.', circular: 'The last node points back to the first. There is no null, so a loop must check for the head or it will never stop.' };
  host.append(
    seg('Kind', [['single', 'Singly linked'], ['double', 'Doubly linked'], ['circular', 'Circular']] as [string, string][], kind, (v) => { kind = v; say(SAY[v]); }), pic.wrap,
    row(h('label', { class: 'lab-field' }, h('span', { class: 'lab-field-head' }, 'Value'), inp), buttons(
      btn('Insert at head', () => { if (!full()) { items.unshift(val()); say(`New node ${items[0]} points to the old first node, then head points to it. <strong>O(1)</strong>: nothing else moves.`, 0); } }, true),
      btn('Insert at tail', () => { if (!full()) { items.push(val()); say(`Without a tail pointer we walk past ${items.length - 1} node${items.length === 2 ? '' : 's'} to find the end, then link the new one. <strong>O(n)</strong>.`, items.length - 1); } }),
      btn('Search', () => { const i = items.indexOf(val()); say(i >= 0 ? `Found ${val()} after looking at ${i + 1} node${i ? 's' : ''}. There is no jumping to the middle, so search is <strong>O(n)</strong>.` : `Looked at all ${items.length} nodes: ${val()} is not there. <strong>O(n)</strong>.`, i); }),
      btn('Delete', () => { const i = items.indexOf(val()); if (i < 0) return say(`${val()} is not in the list, so nothing changes.`); items.splice(i, 1); say(i ? `The node before ${val()} now points past it. Finding it took O(n); unlinking it is O(1).` : `head now points to the second node. O(1).`); }))),
    n.el);
  say(SAY.single);
}
