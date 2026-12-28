import { C, cols, h, legend, note, range, readouts, rng, slot, svg, text } from '../kit';

/** Forty emails, each scored by a spam filter. Move the threshold. */
export default function (host: HTMLElement) {
  const R = rng(11);
  const mail = Array.from({ length: 40 }, (_, i) => { const spam = i % 4 === 0 || i % 10 === 3; const v = (R() + R()) / 2; return { spam, s: spam ? 0.35 + v * 0.65 : v * 0.7 }; }).sort((a, b) => a.s - b.s);
  let th = 0.5;
  const pic = svg(600, 120, 'Each email placed by its spam score, with the threshold as a line', 420);
  const m = slot();
  const r = readouts('Accuracy', 'Precision', 'Recall', 'F1 score');
  const n = note();
  const draw = () => {
    const X = (s: number) => 20 + s * 560;
    const stack: Record<number, number> = {};
    pic.draw(`<rect x="${X(th)}" y="8" width="${580 - X(th)}" height="80" fill="${C.lilac}"/><line x1="20" x2="580" y1="88" y2="88" stroke="${C.line}"/>` + mail.map((e) => { const c = Math.round(e.s * 40); stack[c] = (stack[c] ?? 0) + 1; const [x, y] = [X(c / 40), 88 - stack[c] * 13 + 5]; return e.spam ? `<rect x="${x - 5}" y="${y - 5}" width="10" height="10" fill="${C.purple}"/>` : `<circle cx="${x}" cy="${y}" r="5" fill="${C.green}"/>`; }).join('') + `<line x1="${X(th)}" x2="${X(th)}" y1="4" y2="94" stroke="${C.night}" stroke-width="2.5"/>` + text(20, 108, 'score 0: surely fine', 'small', 'start') + text(580, 108, 'score 1: surely spam', 'small', 'end'));
    const c = { tp: 0, fp: 0, fn: 0, tn: 0 };
    for (const e of mail) c[e.s >= th ? (e.spam ? 'tp' : 'fp') : e.spam ? 'fn' : 'tn'] += 1;
    m.put(h('table', { class: 'wg-table', html: `<tr><th></th><th>Marked spam</th><th>Let through</th></tr><tr><th>Really spam</th><td class="is-on">${c.tp} true positive</td><td class="is-bad">${c.fn} false negative</td></tr><tr><th>Really fine</th><td class="is-bad">${c.fp} false positive</td><td class="is-on">${c.tn} true negative</td></tr>` }));
    const P = c.tp + c.fp ? c.tp / (c.tp + c.fp) : 0;
    const Q = c.tp / (c.tp + c.fn);
    const pc = (v: number) => `${Math.round(v * 100)}%`;
    r.set({ Accuracy: pc((c.tp + c.tn) / 40), Precision: c.tp + c.fp ? pc(P) : '—', Recall: pc(Q), 'F1 score': P + Q ? ((2 * P * Q) / (P + Q)).toFixed(2) : '—' });
    n.set(th > 0.9 ? 'Almost nothing is marked as spam, yet accuracy still looks respectable, because most mail is fine. That is why accuracy alone can mislead.' : `Precision: of ${c.tp + c.fp} marked as spam, ${c.tp} really were. Recall: of ${c.tp + c.fn} real spam emails, ${c.tp} were caught. Raise the threshold and precision tends to rise while recall falls.`);
  };
  host.append(range('Mark as spam when the score is at least', 0, 1, 0.05, th, (v) => { th = v; draw(); }, (v) => v.toFixed(2)), pic.wrap, legend([C.purple, 'really spam (squares)'], [C.green, 'really fine (circles)']), cols(m.el, r.el), n.el);
  draw();
}
