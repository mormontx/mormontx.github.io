import { box, btn, buttons, C, h, line, note, slot, svg, table, text } from '../kit';

/** A message cut into packets that take different routes and arrive out of order. */
const NODE: Record<string, [number, number]> = { S: [50, 130], A: [210, 50], B: [210, 210], C: [360, 130], D: [500, 50], E: [500, 210], T: [640, 130] };
const ROUTES = [['S', 'A', 'D', 'T'], ['S', 'B', 'C', 'D', 'T'], ['S', 'B', 'E', 'T'], ['S', 'A', 'C', 'E', 'T']];
const LINKS = ['SA', 'SB', 'AD', 'AC', 'BC', 'BE', 'CD', 'CE', 'DT', 'ET'];

export default function (host: HTMLElement) {
  let msg = 'MEET AT NOON';
  let t = 0;
  let lost = false;
  const size = 3;
  const pic = svg(690, 260, 'Packets travelling through routers from a sender to a receiver', 520);
  const tab = slot();
  const n = note();
  const input = h('input', { class: 'wg-input', value: msg, maxlength: 18, 'aria-label': 'Message' });
  const packets = () => (msg.match(/.{1,3}/gs) ?? []).map((d, i) => {
    const route = ROUTES[i % ROUTES.length];
    const drop = lost && i === 1;
    return { i, d, route, start: i, drop, again: drop ? 9 : 0 };
  });
  const pos = (p: ReturnType<typeof packets>[number]): string | null => {
    if (p.drop && t >= p.start + 2 && t < p.again) return null;
    const s = p.drop && t >= p.again ? p.again : p.start;
    const route = p.drop && t >= p.again ? ROUTES[0] : p.route;
    return t < s ? 'S' : route[Math.min(t - s, route.length - 1)];
  };
  const done = (p: ReturnType<typeof packets>[number]) => (p.drop ? p.again + ROUTES[0].length - 1 : p.start + p.route.length - 1);
  const draw = () => {
    const ps = packets();
    let o = LINKS.map((l) => line(...NODE[l[0]], ...NODE[l[1]], C.line, 2)).join('');
    for (const [k, [x, y]] of Object.entries(NODE)) {
      const end = k === 'S' || k === 'T';
      o += end ? box(x - 38, y - 20, 76, 40, C.night, C.purple, 2) + text(x, y + 5, k === 'S' ? 'sender' : 'receiver', 'neon') : `<circle cx="${x}" cy="${y}" r="24" fill="${C.lilac}" stroke="${C.purple}" stroke-width="2"/>` + text(x, y + 5, k);
    }
    const here: Record<string, number> = {};
    for (const p of ps) {
      const at = pos(p);
      if (!at || (at === 'S' && t <= p.start && t > 0 && p.start < t) || at === 'T') continue;
      const c = (here[at] = (here[at] ?? 0) + 1) - 1;
      const [x, y] = NODE[at];
      o += box(x - 18 + c * 9, y - 48 - c * 5, 36, 21, C.neon, C.green, 1.5, 5) + text(x + c * 9, y - 33 - c * 5, `#${p.i + 1}`, 'mono');
    }
    pic.draw(o);
    const got = ps.filter((p) => t >= done(p)).sort((a, b) => done(a) - done(b) || a.i - b.i);
    const complete = got.length === ps.length;
    tab.put(table(['Arrived', 'Sequence number', 'Data'], got.map((p, i) => [i + 1, `${p.i + 1} of ${ps.length}`, `“${p.d}”`])));
    n.set(t === 0 ? `The message is cut into ${ps.length} packets of up to ${size} characters. Each gets a header: where from, where to, and its number.` : complete ? `<strong>All arrived.</strong> Using the sequence numbers, the receiver puts them back in order: “${msg}”.` : lost && t >= 3 && t < 9 ? 'Packet 2 was dropped by a busy router. The receiver has a gap in its sequence numbers, so the sender will send that packet again.' : 'Each router reads the destination in the header and picks the next hop on its own. Packets take different routes, so they can arrive out of order.');
    next.disabled = complete;
  };
  const next = btn('Next hop', () => { t += 1; draw(); }, true);
  const loss = h('input', { type: 'checkbox', onchange: () => { lost = loss.checked; t = 0; draw(); } });
  input.addEventListener('input', () => { msg = input.value || ' '; t = 0; draw(); });
  host.append(h('label', { class: 'lab-field' }, h('span', { class: 'lab-field-head' }, 'Message'), input), pic.wrap, buttons(next, btn('Start again', () => { t = 0; draw(); })), h('label', { class: 'wg-legend' }, loss, ' Lose packet 2 on the way'), tab.el, n.el);
  draw();
}
