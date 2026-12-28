import { at, C, legend, line, note, range, rng, svg } from '../kit';

export default function (host: HTMLElement) {
  const R = rng(5);
  const g = () => (R() + R() + R()) / 3 - 0.5;
  const pts = Array.from({ length: 28 }, (_, i) => ({ x: (i % 2 ? 390 : 200) + g() * 380, y: (i % 2 ? 110 : 200) + g() * 300, c: i % 2 })).map((p) => ({ ...p, x: Math.max(15, Math.min(585, p.x)), y: Math.max(15, Math.min(295, p.y)) }));
  let k = 3;
  let q = { x: 300, y: 160 };
  const pic = svg(600, 310, 'Labelled points in two classes and one new point to classify. Click to move it.', 460);
  const n = note();
  const COL = [C.purple, C.green];
  const draw = () => {
    const near = [...pts].sort((a, b) => (a.x - q.x) ** 2 + (a.y - q.y) ** 2 - (b.x - q.x) ** 2 - (b.y - q.y) ** 2).slice(0, k);
    const votes = near.filter((p) => p.c === 1).length;
    const win = votes * 2 > k ? 1 : 0;
    const far = near[k - 1];
    let o = `<rect width="600" height="310" rx="10" fill="${C.paper}"/><circle cx="${q.x}" cy="${q.y}" r="${Math.hypot(far.x - q.x, far.y - q.y) + 8}" fill="none" stroke="${C.line}" stroke-width="1.5" stroke-dasharray="5 4"/>`;
    o += near.map((p) => line(q.x, q.y, p.x, p.y, COL[p.c], 1.5)).join('');
    o += pts.map((p) => (p.c ? `<rect x="${p.x - 7}" y="${p.y - 7}" width="14" height="14" fill="${COL[1]}" stroke="#fff"/>` : `<circle cx="${p.x}" cy="${p.y}" r="8" fill="${COL[0]}" stroke="#fff"/>`)).join('');
    o += `<circle cx="${q.x}" cy="${q.y}" r="11" fill="${COL[win]}" stroke="${C.neon}" stroke-width="4"/>`;
    pic.draw(o);
    n.set(`Of the ${k} nearest point${k > 1 ? 's' : ''}, ${k - votes} like${k - votes === 1 ? 's' : ''} comedy and ${votes} like${votes === 1 ? 's' : ''} horror, so the new viewer is predicted to like <strong>${win ? 'horror' : 'comedy'}</strong>. ${k === 1 ? 'With k = 1, a single odd neighbour decides: the model overfits.' : k >= 13 ? 'With a large k, distant points outvote close ones: the model underfits.' : ''}`);
  };
  pic.el.style.cursor = 'crosshair';
  pic.el.addEventListener('pointerdown', (e) => { q = at(pic.el, e); draw(); });
  host.append(range('Neighbours, k', 1, 21, 2, k, (v) => { k = v; draw(); }), pic.wrap, legend([C.purple, 'comedy (circles)'], [C.green, 'horror (squares)'], [C.neon, 'the new viewer: click to move']), n.el);
  draw();
}
