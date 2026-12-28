import { btn, buttons, C, note, seg, svg, text } from '../kit';

export default function (host: HTMLElement) {
  let kind = 'stack';
  let items = ['A', 'B', 'C'];
  let nextCh = 3;
  let look = -1;
  const pic = svg(620, 210, 'The items now in the structure', 460);
  const n = note();
  const ops = document.createElement('div');
  const say = (m: string) => { n.set(m); draw(); };
  const stack = () => kind === 'stack';
  const add = () => { if (items.length === 7) return say('<strong>Overflow.</strong> This fixed-size structure is full. A dynamic one would ask for more memory.'); const c = String.fromCharCode(65 + (nextCh++ % 26)); items.push(c); look = -1; say(stack() ? `<strong>push(${c})</strong> puts ${c} on top. O(1).` : `<strong>enqueue(${c})</strong> adds ${c} at the back. O(1).`); };
  const take = () => { if (!items.length) return say(`<strong>Underflow.</strong> The ${kind} is empty. Check isEmpty() first.`); const c = stack() ? items.pop() : items.shift(); look = -1; say(stack() ? `<strong>pop()</strong> removes and returns ${c}, the last one in. O(1).` : `<strong>dequeue()</strong> removes and returns ${c}, the first one in. O(1).`); };
  const peek = () => { look = items.length ? (stack() ? items.length - 1 : 0) : -1; say(items.length ? `<strong>${stack() ? 'peek' : 'front'}()</strong> returns ${items[look]} without removing it. O(1).` : 'Nothing to look at: it is empty.'); };
  const empty = () => say(`<strong>isEmpty()</strong> returns ${items.length === 0}.`);
  const draw = () => {
    let o = '';
    if (stack()) {
      o += `<path d="M230,8 V200 H390 V8" fill="none" stroke="${C.night}" stroke-width="3"/>`;
      items.forEach((c, i) => { const y = 172 - i * 26; o += `<rect x="236" y="${y}" width="148" height="23" rx="4" fill="${i === look ? C.neon : i === items.length - 1 ? C.mint : C.lilac}" stroke="${C.purple}"/>` + text(310, y + 17, c, 'mono'); });
      if (items.length) o += text(402, 189 - (items.length - 1) * 26, '← top', '', 'start');
    } else {
      o += `<path d="M20,60 H600 M20,130 H600" stroke="${C.night}" stroke-width="3"/>`;
      items.forEach((c, i) => { const x = 40 + i * 78; o += `<rect x="${x}" y="68" width="70" height="54" rx="6" fill="${i === look ? C.neon : i === 0 ? C.mint : C.lilac}" stroke="${C.purple}"/>` + text(x + 35, 101, c, 'mono'); });
      o += text(75, 154, items.length ? '↑ front' : '', '') + (items.length > 1 ? text(75 + (items.length - 1) * 78, 154, '↑ back') : '') + text(20, 40, '← leaves here', 'small', 'start') + text(600, 40, 'joins here ←', 'small', 'end');
    }
    pic.draw(o);
  };
  const setOps = () => ops.replaceChildren(buttons(btn(stack() ? 'push' : 'enqueue', add, true), btn(stack() ? 'pop' : 'dequeue', take), btn(stack() ? 'peek' : 'front', peek), btn('isEmpty', empty)));
  host.append(seg('Structure', [['stack', 'Stack (LIFO)'], ['queue', 'Queue (FIFO)']] as [string, string][], kind, (v) => { kind = v; items = ['A', 'B', 'C']; nextCh = 3; look = -1; setOps(); say(v === 'stack' ? 'A stack: the last item in is the first out.' : 'A queue: the first item in is the first out.'); }), pic.wrap, ops, n.el);
  setOps();
  say('A stack: the last item in is the first out.');
}
