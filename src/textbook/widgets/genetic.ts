import { btn, buttons, C, note, range, readouts, rng, svg, text } from '../kit';

/** A genetic algorithm on a twelve-city round trip. */
export default function (host: HTMLElement) {
  const S = rng(21);
  const city = Array.from({ length: 12 }, () => [30 + S() * 300, 25 + S() * 230]);
  const N = 60;
  let R = rng(1);
  let mut = 0.2;
  let pop: number[][] = [];
  let gen = 0;
  let hist: number[] = [];
  const dist = (r: number[]) => r.reduce((a, c, i) => { const d = r[(i + 1) % r.length]; return a + Math.hypot(city[c][0] - city[d][0], city[c][1] - city[d][1]); }, 0);
  const sort = () => pop.sort((a, b) => dist(a) - dist(b));
  const init = () => { R = rng(1); pop = Array.from({ length: N }, () => { const r = city.map((_, i) => i); for (let i = r.length - 1; i; i -= 1) { const j = Math.floor(R() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; }); sort(); gen = 0; hist = [dist(pop[0])]; draw(); };
  const pick = () => pop[Math.min(...[0, 0, 0].map(() => Math.floor(R() * N)))];
  const evolve = () => {
    const next = pop.slice(0, 2).map((r) => [...r]);
    while (next.length < N) {
      const [a, b] = [pick(), pick()];
      const [i, j] = [Math.floor(R() * 12), Math.floor(R() * 12)].sort((x, y) => x - y);
      const mid = a.slice(i, j + 1);
      const rest = b.filter((c) => !mid.includes(c));
      const kid = [...rest.slice(0, i), ...mid, ...rest.slice(i)];
      if (R() < mut) { const [x, y] = [Math.floor(R() * 12), Math.floor(R() * 12)].sort((p, q2) => p - q2); kid.splice(x, y - x + 1, ...kid.slice(x, y + 1).reverse()); }
      next.push(kid);
    }
    pop = next;
    sort();
    gen += 1;
    hist.push(dist(pop[0]));
  };
  const pic = svg(680, 285, 'The best route so far, and its length over the generations', 520);
  const r = readouts('Generation', 'Best route', 'Shorter than the start by');
  const n = note('A <strong>population</strong> of 60 random routes. <strong>Fitness</strong>: shorter is better. Each generation <strong>selects</strong> good parents, <strong>crosses over</strong> their routes, and <strong>mutates</strong> some children by reversing a stretch.');
  const draw = () => {
    const best = pop[0];
    let o = `<rect width="360" height="285" rx="10" fill="${C.paper}"/><polygon points="${best.map((c) => city[c].map((v) => v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${C.green}" stroke-width="3" stroke-linejoin="round"/>` + city.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="${C.purple}" stroke="#fff" stroke-width="2"/>`).join('');
    const max = hist[0] * 1.05;
    const X = (i: number) => 410 + (i / Math.max(40, hist.length - 1)) * 255;
    const Y = (v: number) => 245 - (v / max) * 215;
    o += `<path d="M410,25 V245 H670" fill="none" stroke="${C.line}"/><polyline points="${hist.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' ')}" fill="none" stroke="${C.purple}" stroke-width="2.5"/>` + text(415, 18, 'length of the best route', 'small', 'start') + text(670, 264, 'generation →', 'small', 'end');
    pic.draw(o);
    r.set({ Generation: gen, 'Best route': `${Math.round(hist[hist.length - 1])} km`, 'Shorter than the start by': `${Math.round(100 * (1 - hist[hist.length - 1] / hist[0]))}%` });
  };
  host.append(range('Mutation rate', 0, 1, 0.05, mut, (v) => { mut = v; init(); }, (v) => `${Math.round(v * 100)}%`), pic.wrap, buttons(btn('One generation', () => { evolve(); draw(); }, true), btn('Twenty generations', () => { for (let i = 0; i < 20; i += 1) evolve(); draw(); }), btn('Start again', init)), r.el, n.el);
  init();
}
