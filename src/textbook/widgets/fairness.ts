import { box, C, line, note, range, readouts, row, seg, svg, text } from '../kit';

/** Algorithmic fairness, proxy variables (postcode) and decision-threshold trade-offs across two groups. */
export default function (host: HTMLElement) {
  type Setup = 'raw' | 'blind' | 'fair';
  let setup: Setup = 'raw';
  let thresh = 55; // score threshold 20..85

  // 12 applicants in Group A, 12 in Group B: [trueMerit (0|1), baseScore]
  const GROUP_A: [number, number][] = [
    [0, 22], [0, 31], [0, 39], [0, 46], [0, 52], [1, 49],
    [1, 58], [1, 64], [1, 71], [1, 77], [1, 84], [1, 91],
  ];
  // Group B has identical underlying merit distribution, but historical postcode penalty (-16) in raw & proxy-blind models!
  const GROUP_B_TRUE: [number, number][] = [
    [0, 24], [0, 30], [0, 38], [0, 45], [0, 53], [1, 50],
    [1, 59], [1, 65], [1, 70], [1, 78], [1, 83], [1, 90],
  ];

  const pic = svg(680, 195, 'Applicant model scores for Group A and Group B against the chosen acceptance threshold', 480);
  const r = readouts('Overall accuracy', 'Group A recall (TPR)', 'Group B recall (TPR)', 'Fairness gap');
  const n = note();

  const scoreOfB = (base: number) => (setup === 'raw' ? base - 16 : setup === 'blind' ? base - 13 : base);

  const stats = (arr: [number, number][]) => {
    let tp = 0, fp = 0, tn = 0, fn = 0;
    for (const [y, s] of arr) {
      const pred = s >= thresh ? 1 : 0;
      if (y === 1 && pred === 1) tp++;
      else if (y === 0 && pred === 1) fp++;
      else if (y === 0 && pred === 0) tn++;
      else fn++;
    }
    return { tp, fp, tn, fn, tpr: tp / (tp + fn || 1) };
  };

  const draw = () => {
    const bScored: [number, number][] = GROUP_B_TRUE.map(([y, s]) => [y, Math.max(5, scoreOfB(s))]);
    const stA = stats(GROUP_A);
    const stB = stats(bScored);

    const x0 = 135;
    const W = 510;
    const X = (s: number) => x0 + (s / 100) * W;

    let o = text(14, 22, 'Filled green circle = genuinely qualified   Hollow purple circle = unqualified', 'small', 'start');
    // Threshold vertical line
    o += line(X(thresh), 34, X(thresh), 165, C.night, 2.5, '5 3');
    o += text(X(thresh), 182, `Threshold = ${thresh} (right side accepted →)`, 'mono small');

    const drawTrack = (label: string, y: number, pts: [number, number][]) => {
      o += text(14, y + 5, label, '', 'start');
      o += box(x0, y - 16, X(thresh) - x0, 32, '#faf7ff', '#e8dff5', 1, 4);
      o += box(X(thresh), y - 16, x0 + W - X(thresh), 32, '#f0fdf4', '#bbf7d0', 1, 4);
      pts.forEach(([merit, sc]) => {
        o += `<circle cx="${X(sc).toFixed(1)}" cy="${y}" r="6.5" fill="${merit ? C.neon : '#fff'}" stroke="${merit ? C.night : C.purple}" stroke-width="2"/>`;
      });
    };

    drawTrack('Group A', 68, GROUP_A);
    drawTrack('Group B', 130, bScored);
    pic.draw(o);

    const totalRight = stA.tp + stA.tn + stB.tp + stB.tn;
    const acc = Math.round((100 * totalRight) / 24);
    const tprA = Math.round(stA.tpr * 100);
    const tprB = Math.round(stB.tpr * 100);
    const gap = Math.abs(tprA - tprB);

    r.set({
      'Overall accuracy': `${acc}%`,
      'Group A recall (TPR)': `${tprA}% (${stA.tp}/7)`,
      'Group B recall (TPR)': `${tprB}% (${stB.tp}/7)`,
      'Fairness gap': `${gap} percentage pts`,
    });

    if (setup === 'raw') {
      n.set(`<strong>Historical bias learned as truth.</strong> Overall accuracy looks respectable (${acc}%), yet qualified people in Group B are accepted at <strong>${tprB}%</strong> vs <strong>${tprA}%</strong> in Group A because past biased decisions trained the scores.`);
    } else if (setup === 'blind') {
      n.set(`<strong>“Fairness through blindness” failed (${gap}-point gap left)!</strong> Deleting the demographic column barely helped because <code>postcode</code> and <code>school_code</code> acted as proxies for Group B.`);
    } else {
      n.set(`<strong>Audited & debiased.</strong> Removing proxy features and auditing error rates per group brings Group A (${tprA}%) and Group B (${tprB}%) into balance. Notice how moving the threshold still trades false alarms against missed talent.`);
    }
  };

  host.append(
    row(
      seg('Training pipeline', [['raw', '1. Raw historical data'], ['blind', '2. Drop group (keep postcode)'], ['fair', '3. Remove proxies & rebalance']], setup, (v) => { setup = v; draw(); }),
      range('Decision threshold', 25, 85, 5, thresh, (v) => { thresh = v; draw(); }),
    ),
    pic.wrap,
    r.el,
    n.el,
  );
  draw();
}
