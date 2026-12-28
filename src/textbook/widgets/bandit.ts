import { btn, buttons, C, note, range, readouts, rng, svg, text } from '../kit';

/** An agent choosing between four canteen queues: explore or exploit. */
export default function (host: HTMLElement) {
  const TRUE = [0.35, 0.5, 0.72, 0.2];
  let eps = 0.1;
  let q = [0, 0, 0, 0];
  let c = [0, 0, 0, 0];
  let total = 0;
  let t = 0;
  let R = rng(4);
  let last = '';
  const pic = svg(600, 230, 'For each of four actions: the agent’s estimate, how often it was chosen, and the truth', 420);
  const r = readouts('Tries', 'Total reward', 'Reward per try', 'Best possible');
  const n = note();
  const pull = () => {
    const explore = R() < eps;
    const best = q.indexOf(Math.max(...q));
    const a = explore ? Math.floor(R() * 4) : best;
    const rew = R() < TRUE[a] ? 1 : 0;
    c[a] += 1;
    q[a] += (rew - q[a]) / c[a];
    total += rew;
    t += 1;
    last = `${explore ? '<strong>Explored</strong> at random' : '<strong>Exploited</strong> its best estimate'}: chose ${'ABCD'[a]}, reward ${rew}.`;
  };
  const draw = () => {
    let o = text(20, 18, 'estimate (bar), truth (dashed line)', 'small', 'start');
    TRUE.forEach((p, i) => {
      const x = 50 + i * 140;
      o += `<rect x="${x}" y="${190 - q[i] * 155}" width="80" height="${q[i] * 155}" fill="${q[i] === Math.max(...q) && t ? C.neon : '#d8b4fe'}" stroke="${C.night}"/><line x1="${x - 12}" x2="${x + 92}" y1="${190 - p * 155}" y2="${190 - p * 155}" stroke="${C.purple}" stroke-width="2.5" stroke-dasharray="5 4"/>` + text(x + 40, 208, `Queue ${'ABCD'[i]}`) + text(x + 40, 224, `chosen ${c[i]}×`, 'small');
    });
    pic.draw(o + `<line x1="20" x2="590" y1="190" y2="190" stroke="${C.line}"/>`);
    r.set({ Tries: t, 'Total reward': total, 'Reward per try': t ? (total / t).toFixed(2) : '—', 'Best possible': '0.72' });
    n.set(t ? `${last} ${t >= 100 && eps === 0 ? 'With no exploring, the agent settles on the first queue that ever paid off and never learns whether another is better.' : t >= 100 && eps >= 0.6 ? 'It knows the queues well by now but keeps choosing at random, so it wastes what it has learned.' : ''}` : 'The agent knows nothing yet. Each queue is quick (reward 1) with a different hidden probability.');
  };
  const reset = () => { q = [0, 0, 0, 0]; c = [0, 0, 0, 0]; total = t = 0; R = rng(4); draw(); };
  const many = (k: number) => { for (let i = 0; i < k; i += 1) pull(); draw(); };
  host.append(range('Chance of exploring, ε', 0, 1, 0.05, eps, (v) => { eps = v; reset(); }, (v) => `${Math.round(v * 100)}%`), pic.wrap, buttons(btn('Try once', () => many(1), true), btn('Try 100 times', () => many(100)), btn('Start again', reset)), r.el, n.el);
  draw();
}
