import { box, C, note, seg, slot, svg, table, text } from '../kit';

interface P { id: string; at: number; burst: number; pr: number; q: 'system' | 'user' }
const PROCS: P[] = [
  { id: 'P1', at: 0, burst: 7, pr: 3, q: 'user' },
  { id: 'P2', at: 1, burst: 3, pr: 1, q: 'system' },
  { id: 'P3', at: 2, burst: 5, pr: 4, q: 'user' },
  { id: 'P4', at: 4, burst: 2, pr: 2, q: 'system' },
];
const COLOR: Record<string, string> = { P1: '#c4b5fd', P2: '#86efac', P3: '#fcd34d', P4: '#93c5fd' };
const SAY: Record<string, string> = {
  fcfs: 'Processes run to the end in the order they arrived. Simple and predictable, but short jobs wait behind the long first one.',
  rr: 'Everyone gets a turn of 2 ticks, then goes to the back of the queue. Nobody waits long for a first turn, at the cost of many context switches.',
  priority: 'When the CPU is free, the most important waiting process runs next (1 is highest). Low-priority work can starve if important work keeps arriving.',
  mlq: 'Two queues. System processes (P2, P4) always go before user processes (P1, P3), which share the CPU in turns of 2 ticks.',
};

export function schedule(alg: string) {
  const left = new Map(PROCS.map((p) => [p.id, p.burst]));
  const run: string[] = [];
  const queue: P[] = [];
  const sys: P[] = [];
  let t = 0;
  let cur: P | null = null;
  let used = 0;
  const arrive = () => PROCS.filter((p) => p.at === t).forEach((p) => (alg === 'mlq' && p.q === 'system' ? sys : queue).push(p));
  arrive();
  while ([...left.values()].some((v) => v > 0)) {
    if (cur && alg === 'mlq' && cur.q === 'user' && sys.length) { queue.unshift(cur); cur = null; }
    if (!cur) {
      if (alg === 'priority') queue.sort((a, b) => a.pr - b.pr);
      cur = sys.shift() ?? queue.shift() ?? null;
      used = 0;
    }
    run.push(cur ? cur.id : '');
    t += 1;
    arrive();
    if (!cur) continue;
    left.set(cur.id, left.get(cur.id)! - 1);
    used += 1;
    if (left.get(cur.id) === 0) cur = null;
    else if ((alg === 'rr' || (alg === 'mlq' && cur.q === 'user')) && used === 2) { queue.push(cur); cur = null; }
  }
  const rows = PROCS.map((p) => {
    const end = run.lastIndexOf(p.id) + 1;
    return { ...p, first: run.indexOf(p.id) - p.at, end, turn: end - p.at, wait: end - p.at - p.burst };
  });
  return { run, rows, switches: run.filter((x, i) => i && x !== run[i - 1]).length };
}

export default function (host: HTMLElement) {
  const pic = svg(680, 92, 'Which process has the CPU on each tick', 480);
  const tab = slot();
  const n = note();
  const show = (alg: string) => {
    const { run, rows, switches } = schedule(alg);
    const w = 660 / run.length;
    let o = '';
    let i = 0;
    while (i < run.length) {
      let j = i;
      while (j < run.length && run[j] === run[i]) j += 1;
      o += box(10 + i * w, 14, (j - i) * w - 2, 44, COLOR[run[i]] ?? '#fff', C.night, 1.2, 5) + text(10 + ((i + j) / 2) * w, 41, run[i]);
      i = j;
    }
    for (let k = 0; k <= run.length; k += 1) o += text(10 + k * w, 76, k, 'small');
    pic.draw(o);
    const avg = (k: 'wait' | 'first') => (rows.reduce((a, r) => a + r[k], 0) / rows.length).toFixed(2);
    tab.put(table(['Process', 'Arrives', 'Needs', 'Priority', 'First run after', 'Finishes', 'Waiting time'], rows.map((r) => [r.id, r.at, r.burst, r.pr, r.first, r.end, r.wait])));
    n.set(`${SAY[alg]}<br><strong>Average waiting time ${avg('wait')} ticks. Average time to first run ${avg('first')} ticks. ${switches} context switches.</strong>`);
  };
  host.append(seg('Method', [['fcfs', 'First come'], ['rr', 'Round robin'], ['priority', 'Priority'], ['mlq', 'Multilevel']] as [string, string][], 'fcfs', show), pic.wrap, tab.el, n.el);
  show('fcfs');
}
