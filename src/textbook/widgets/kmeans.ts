import { btn, buttons, C, line, note, range, rng, svg, text } from '../kit';

export default function (host: HTMLElement) {
  const R = rng(3);
  const g = () => (R() + R() + R()) / 1.5 - 1;
  const pts = Array.from({ length: 45 }, (_, i) => { const [x, y] = [[150, 220], [330, 90], [480, 215]][i % 3]; return { x: x + g() * 90, y: y + g() * 70, c: -1 }; });
  const COL = [C.purple, C.green, '#d97706', '#2563eb', '#be185d'];
  let k = 3;
  let cen: { x: number; y: number }[] = [];
  let phase = 0;
  let round = 0;
  let seed = 8;
  let done = false;
  const pic = svg(620, 310, 'Customers plotted by visits and spending, grouped into clusters', 460);
  const n = note();
  const init = () => { const S = rng(seed); cen = Array.from({ length: k }, () => ({ x: 60 + S() * 500, y: 40 + S() * 230 })); pts.forEach((p) => (p.c = -1)); phase = 0; round = 0; done = false; n.set(`${k} centres are dropped at random. Press Step to give each customer to the nearest centre.`); draw(); };
  const step = () => {
    if (done) return;
    if (phase === 0) {
      let moved = 0;
      for (const p of pts) { let b = 0; cen.forEach((c, i) => { if ((c.x - p.x) ** 2 + (c.y - p.y) ** 2 < (cen[b].x - p.x) ** 2 + (cen[b].y - p.y) ** 2) b = i; }); if (p.c !== b) moved += 1; p.c = b; }
      round += 1;
      done = moved === 0;
      n.set(done ? `<strong>Finished after ${round} rounds:</strong> nobody changed group. These are clusters, but the algorithm does not name them. A person has to look and decide what each group means.` : `<strong>Assign.</strong> ${moved} customers changed group. Next, each centre moves to the middle of its group.`);
    } else {
      cen = cen.map((c, i) => { const m = pts.filter((p) => p.c === i); return m.length ? { x: m.reduce((a, p) => a + p.x, 0) / m.length, y: m.reduce((a, p) => a + p.y, 0) / m.length } : c; });
      n.set('<strong>Move.</strong> Each centre is now the mean of its group. Some customers may be nearer to a different centre, so assign again.');
    }
    phase = 1 - phase;
    draw();
  };
  const draw = () => {
    next.disabled = finish.disabled = done;
    pic.draw(`<rect width="620" height="310" rx="10" fill="${C.paper}"/>` + pts.map((p) => (p.c >= 0 ? line(p.x, p.y, cen[p.c].x, cen[p.c].y, `${COL[p.c]}44`, 1) : '') + `<circle cx="${p.x}" cy="${p.y}" r="6" fill="${p.c < 0 ? '#c4b8d6' : COL[p.c]}" stroke="#fff"/>`).join('') + cen.map((c, i) => `<path d="M${c.x - 9},${c.y - 9} l18,18 m0,-18 l-18,18" stroke="${C.night}" stroke-width="7"/><path d="M${c.x - 9},${c.y - 9} l18,18 m0,-18 l-18,18" stroke="${COL[i]}" stroke-width="3.5"/>`).join('') + text(610, 300, 'visits per month →', 'small', 'end') + text(10, 18, '↑ spending', 'small', 'start'));
  };
  const next = btn('Step', step, true);
  const finish = btn('Run to the end', () => { for (let i = 0; i < 80 && !done; i += 1) step(); });
  host.append(range('Number of clusters, k', 2, 5, 1, k, (v) => { k = v; init(); }), pic.wrap, buttons(next, finish, btn('New random start', () => { seed += 1; init(); })), n.el);
  init();
}
