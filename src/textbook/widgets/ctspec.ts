import { box, C, note, range, readouts, row, svg, text } from '../kit';

/** Computational thinking lab: decompose a queue system into stages, allocate resources under constraints, test measurable evaluation criteria. */
export default function (host: HTMLElement) {
  let arrivals = 12; // students arriving per minute (6..20)
  let s1 = 1; // tray & choice lines (each handles 15/min)
  let s2 = 1; // payment tills (each handles 7/min -> bottleneck!)
  let s3 = 1; // cutlery stations (each handles 18/min)

  const CAP = [15, 7, 18]; // capacity per station per minute
  const NAMES = ['1. Tray & food', '2. Payment till', '3. Cutlery pickup'];

  const pic = svg(680, 190, 'Three decomposed stages of a canteen flow showing capacity, bottleneck queue and measurable criteria', 480);
  const r = readouts('System throughput', 'Queue after 15 min', 'Peak wait time', 'Specification test');
  const n = note();

  const draw = () => {
    const staff = [s1, s2, s3];
    const totalAdded = s1 + s2 + s3 - 3; // extra resources beyond baseline 3
    const caps = staff.map((cnt, i) => cnt * CAP[i]);
    const minCap = Math.min(...caps);
    const bottleIdx = caps.indexOf(minCap);

    // Track flow stage by stage over 15 minutes
    let inflow = arrivals;
    const queues = [0, 0, 0];
    for (let i = 0; i < 3; i++) {
      if (inflow > caps[i]) {
        queues[i] = (inflow - caps[i]) * 15;
        inflow = caps[i];
      } else {
        queues[i] = 0;
      }
    }
    const totalQueue = queues.reduce((a, b) => a + b, 0);
    const waitSec = totalQueue === 0 ? Math.round(60 / caps[0] + 60 / caps[1] + 60 / caps[2]) : Math.round((totalQueue / minCap) * 60 + 20);
    const withinBudget = totalAdded <= 2; // constraint: at most 2 extra stations
    const withinWait = waitSec <= 45;     // evaluation criterion: wait <= 45 s

    let o = text(14, 22, `Input: ${arrivals} students/min   |   Constraint: at most +2 extra stations (used: +${totalAdded})   |   Criterion: wait ≤ 45 s`, 'small', 'start');

    NAMES.forEach((nm, idx) => {
      const x = 34 + idx * 218;
      const isBottle = idx === bottleIdx && arrivals > caps[idx];
      o += box(x, 44, 178, 86, isBottle ? '#fef3c7' : C.night, isBottle ? C.amber : C.neon, 2, 10);
      o += text(x + 89, 66, nm, isBottle ? 'mono' : 'mono neon');
      o += text(x + 89, 88, `${staff[idx]} station${staff[idx] > 1 ? 's' : ''} → ${caps[idx]}/min`, isBottle ? 'small' : 'small pale');
      o += text(x + 89, 112, queues[idx] > 0 ? `Queue: ${queues[idx]} waiting!` : 'No queue (flows freely)', isBottle ? 'mono small' : 'small pale');
      if (idx < 2) {
        o += `<line x1="${x + 178}" y1="87" x2="${x + 218}" y2="87" stroke="${C.green}" stroke-width="2.5"/>`;
      }
    });

    const badgeCol = withinBudget && withinWait ? C.mint : '#f3e8ff';
    const badgeText = !withinBudget
      ? `CONSTRAINT BROKEN: +${totalAdded} extra stations exceeds budget of +2`
      : withinWait
        ? `SPECIFICATION MET: wait ${waitSec} s ≤ 45 s within +${totalAdded} budget!`
        : `CRITERION FAILED: wait ${waitSec} s exceeds 45 s target`;
    o += box(34, 146, 614, 32, badgeCol, withinBudget && withinWait ? C.green : C.purple, 1.8, 8);
    o += text(341, 167, badgeText, 'mono small');
    pic.draw(o);

    r.set({
      'System throughput': `${Math.min(arrivals, minCap)} / ${arrivals} per min`,
      'Queue after 15 min': `${totalQueue} students`,
      'Peak wait time': `${waitSec} s`,
      'Specification test': withinBudget && withinWait ? 'PASS' : 'FAIL',
    });

    n.set(
      !withinBudget
        ? '<strong>Constraint violated.</strong> Adding stations everywhere fixes the queue, but breaks the budget limit of at most 2 extra stations. Use <strong>abstraction</strong>: put capacity only at the bottleneck!'
        : arrivals > caps[bottleIdx]
          ? `<strong>Bottleneck pattern:</strong> a pipeline is only as fast as its slowest stage (<strong>${NAMES[bottleIdx]}</strong>, ${caps[bottleIdx]}/min). Speeding up any other stage saves 0 seconds—just like a slow CPU pipeline stage or a congested router link.`
          : '<strong>Problem solved without writing a single line of code:</strong> decomposing the flow, abstracting each stage to its rate, and matching capacity to the bottleneck met the measurable 45-second criterion within budget.',
    );
  };

  host.append(
    row(
      range('Arrivals / min', 6, 20, 2, arrivals, (v) => { arrivals = v; draw(); }),
      range('Stage 1 stations', 1, 3, 1, s1, (v) => { s1 = v; draw(); }),
      range('Stage 2 tills', 1, 3, 1, s2, (v) => { s2 = v; draw(); }),
      range('Stage 3 stations', 1, 3, 1, s3, (v) => { s3 = v; draw(); }),
    ),
    pic.wrap,
    r.el,
    n.el,
  );
  draw();
}
