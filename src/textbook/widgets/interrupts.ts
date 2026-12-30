import { box, C, line, note, range, readouts, row, seg, svg, text } from '../kit';

/** Polling vs interrupt handling across event rates: CPU overhead, response latency and battery energy. */
export default function (host: HTMLElement) {
  type Scenario = 'rare' | 'steady' | 'storm';
  let how: 'poll' | 'irq' = 'poll';
  let scen: Scenario = 'rare';
  let interval = 8; // ticks between polls (2..20)

  const TICKS = 80;
  const EVENTS: Record<Scenario, number[]> = {
    rare: [19, 57],
    steady: [10, 22, 34, 46, 58, 70],
    storm: Array.from({ length: 26 }, (_, i) => 3 + i * 3),
  };

  const pic = svg(680, 195, 'Timeline of 80 CPU clock slices showing useful work, polling checks, sleep and interrupt handlers', 500);
  const r = readouts('Useful CPU / Sleep', 'Overhead wasted', 'Avg response delay', 'Battery used');
  const n = note();

  const draw = () => {
    const evs = [...EVENTS[scen]];
    // States per tick: 'work' | 'sleep' | 'poll' | 'handle'
    const states: string[] = [];
    const delays: number[] = [];
    let pending: number[] = [];
    let busyLeft = 0;
    let modeBusy: 'poll' | 'handle' | '' = '';

    for (let t = 0; t < TICKS; t++) {
      if (evs.includes(t)) pending.push(t);

      if (busyLeft > 0) {
        states.push(modeBusy);
        busyLeft -= 1;
        continue;
      }

      if (how === 'poll') {
        if (t % interval === 0) {
          if (pending.length > 0) {
            const first = pending.shift()!;
            delays.push(t - first + 1);
            states.push('handle');
            modeBusy = 'handle';
            busyLeft = 1; // 2 ticks total to read & process
          } else {
            states.push('poll'); // empty check: wasted wake/check
          }
        } else {
          states.push(scen === 'rare' ? 'work' : 'work');
        }
      } else {
        // Interrupt-driven
        if (pending.length > 0) {
          const first = pending.shift()!;
          delays.push(t - first + 1);
          // Interrupt costs 1 context-switch tick + 2 handler ticks = 3 ticks
          states.push('poll'); // context switch overhead
          modeBusy = 'handle';
          busyLeft = 2;
        } else {
          states.push(scen === 'rare' ? 'sleep' : 'work');
        }
      }
    }

    const x0 = 84;
    const tw = (662 - x0) / TICKS;
    let o = text(12, 34, 'Events', 'small', 'start');
    o += line(x0, 30, 662, 30, '#ece6f5', 2);
    for (const e of evs) {
      const cx = x0 + e * tw + tw / 2;
      o += `<circle cx="${cx.toFixed(1)}" cy="30" r="4.5" fill="${C.purple}"/>`;
    }

    o += text(12, 88, 'CPU state', 'small', 'start');
    const colOf: Record<string, string> = {
      work: C.mint,
      sleep: '#f3f4f6',
      poll: '#fde68a',
      handle: C.neon,
    };
    states.forEach((st, t) => {
      o += `<rect x="${(x0 + t * tw).toFixed(1)}" y="66" width="${Math.max(1, tw - 0.7).toFixed(1)}" height="34" fill="${colOf[st]}"/>`;
    });
    o += box(x0, 66, 662 - x0, 34, 'none', C.line, 1.2, 4);

    // Legend
    const leg: [string, string][] = [
      [C.neon, 'Handling event'],
      ['#fde68a', how === 'poll' ? 'Empty poll check (overhead)' : 'Context switch (overhead)'],
      [C.mint, 'Other CPU work'],
      ['#e5e7eb', 'Low-power sleep'],
    ];
    leg.forEach(([c, label], idx) => {
      const lx = 84 + idx * 145;
      o += box(lx, 128, 13, 13, c, C.night, 1, 3) + text(lx + 19, 139, label, 'small', 'start');
    });
    o += text(84, 175, `Unprocessed events left in queue at tick 80: ${pending.length}`, pending.length ? 'mono' : 'small', 'start');
    pic.draw(o);

    const overhead = states.filter((s) => s === 'poll').length;
    const useful = states.filter((s) => s === 'work' || s === 'sleep').length;
    const sleepTicks = states.filter((s) => s === 'sleep').length;
    // Energy model: active CPU/poll = 4 mJ/tick, sleep = 0.2 mJ/tick
    const energy = (TICKS - sleepTicks) * 4 + sleepTicks * 0.2 + (how === 'poll' && scen === 'rare' ? 40 : 0);
    const avgDelay = delays.length ? (delays.reduce((a, b) => a + b, 0) / delays.length).toFixed(1) : 'missed';

    r.set({
      'Useful CPU / Sleep': `${Math.round((100 * useful) / TICKS)}%`,
      'Overhead wasted': `${Math.round((100 * overhead) / TICKS)}%`,
      'Avg response delay': avgDelay === 'missed' ? '—' : `${avgDelay} ticks`,
      'Battery used': `${Math.round(energy)} mJ`,
    });

    if (scen === 'rare' && how === 'poll') {
      n.set(`<strong>Wasted checks & battery drain.</strong> Only 2 events arrived, yet the CPU woke every ${interval} ticks to ask “anything yet?”—and an arrival just after a check still waited up to ${interval} ticks.`);
    } else if (scen === 'rare' && how === 'irq') {
      n.set('<strong>Ideal for interrupts.</strong> The sensor sleeps in microamps and signals the CPU the instant rain or a keypress arrives: immediate response and minimal battery drain.');
    } else if (scen === 'storm' && how === 'irq') {
      n.set(`<strong>Interrupt storm (livelock risk)!</strong> ${evs.length} packets flooded in: saving and restoring registers on every interrupt ate ${Math.round((100 * overhead) / TICKS)}% of the CPU and left ${pending.length} packets queued. High-speed NICs switch to polling (NAPI) under heavy load!`);
    } else {
      n.set(`With ${scen === 'steady' ? 'predictable periodic readings' : 'heavy traffic'}, polling every ${interval} ticks bounds the worst-case latency and avoids per-event context-switch storms.`);
    }
  };

  host.append(
    row(
      seg('Mechanism', [['poll', 'Polling'], ['irq', 'Interrupts']], how, (v) => { how = v; draw(); }),
      seg('Event pattern', [['rare', 'Rare sensor / keyboard'], ['steady', 'Regular real-time'], ['storm', 'Network packet flood']], scen, (v) => { scen = v; draw(); }),
      range('Poll interval', 2, 20, 2, interval, (v) => { interval = v; draw(); }, (v) => `every ${v} ticks`),
    ),
    pic.wrap,
    r.el,
    n.el,
  );
  draw();
}
