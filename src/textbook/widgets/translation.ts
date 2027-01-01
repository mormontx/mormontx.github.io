import { C, line, note, range, readouts, row, seg, svg, text } from '../kit';

/** Compiler vs Interpreter vs Bytecode VM vs JIT compiler across loop iterations and error kinds. */
export default function (host: HTMLElement) {
  type Bug = 'none' | 'syntax' | 'late';
  let runs = 500;
  let bug: Bug = 'none';

  const ENGINES: [string, string, (n: number) => number][] = [
    ['Compiler (C / Rust)', C.green, (n) => 380 + n * 0.08],
    ['JIT VM (Java / JS)', '#2563eb', (n) => 95 + Math.min(n, 150) * 0.65 + (n > 150 ? 110 + (n - 150) * 0.11 : 0)],
    ['Bytecode VM (Python)', '#d97706', (n) => 45 + n * 0.72],
    ['Pure interpreter', C.purple, (n) => 5 + n * 1.45],
  ];

  const pic = svg(740, 250, 'Total time (translation plus execution) against number of loop iterations for four translation approaches', 500);
  const r = readouts('Fastest at this N', 'Compiler total', 'JIT VM total', 'Interpreter total');
  const n = note();

  const draw = () => {
    const W = 740;
    const H = 250;
    const maxN = Math.max(runs, 100);
    const maxY = Math.max(...ENGINES.map(([, , f]) => f(maxN)), 500);
    const X = (v: number) => 58 + (v / maxN) * (W - 266);
    const Y = (t: number) => H - 36 - (t / maxY) * (H - 56);

    let o = `<path d="M58,16 V${H - 36} H${W - 204}" fill="none" stroke="${C.line}" stroke-width="1.5"/>`;
    o += text(64, 14, 'total time (ms) = build + run', 'small', 'start') + text(W - 206, H - 10, `iterations N (0 to ${maxN.toLocaleString('en')}) →`, 'small', 'end');

    [0, 0.5, 1].forEach((frac) => {
      const val = Math.round(maxY * frac);
      o += line(58, Y(val), W - 206, Y(val), '#f0eaf7', 1) + text(50, Y(val) + 4, `${val}`, 'small', 'end');
    });

    ENGINES.forEach(([name, col, fn], idx) => {
      if (bug === 'syntax') {
        // Syntax error stops before loop! Pure interpreter might fail on parse or line 1
        const failT = idx === 0 ? 180 : idx === 3 ? 4 : 30;
        o += `<circle cx="${X(0)}" cy="${Y(failT)}" r="6" fill="${col}"/>`;
        o += text(W - 196, 42 + idx * 36, name, 'small', 'start');
        o += text(W - 196, 56 + idx * 36, `halted at ${failT} ms`, 'mono small', 'start');
        return;
      }
      const limitN = bug === 'late' && idx > 0 ? Math.min(maxN, Math.floor(maxN * 0.7)) : bug === 'late' && idx === 0 ? 0 : maxN;
      if (bug === 'late' && idx === 0) {
        // Static compiler catches type error before running!
        o += `<circle cx="${X(0)}" cy="${Y(220)}" r="6" fill="${col}"/>`;
        o += text(W - 196, 42, 'Compiler (C / Rust)', 'small', 'start');
        o += text(W - 196, 56, 'caught before run!', 'mono small', 'start');
        return;
      }
      const pts: string[] = [];
      for (let s = 0; s <= 60; s++) {
        const cur = (limitN * s) / 60;
        pts.push(`${X(cur).toFixed(1)},${Y(fn(cur)).toFixed(1)}`);
      }
      o += `<polyline points="${pts.join(' ')}" fill="none" stroke="${col}" stroke-width="2.8"/>`;
      const endY = Y(fn(limitN));
      o += `<circle cx="${X(limitN).toFixed(1)}" cy="${endY.toFixed(1)}" r="4.5" fill="${col}"/>`;
      o += `<rect x="${W - 198}" y="${33 + idx * 36}" width="10" height="10" rx="2" fill="${col}"/>`;
      o += text(W - 182, 42 + idx * 36, name, 'small', 'start');
      o += text(W - 182, 56 + idx * 36, bug === 'late' ? `crashed at i=${limitN}` : `${Math.round(fn(runs))} ms`, 'mono small', 'start');
    });

    // Vertical marker at current runs
    if (bug === 'none') {
      o += line(X(runs), 18, X(runs), H - 36, C.night, 1.4, '4 3');
    }
    pic.draw(o);

    if (bug === 'syntax') {
      r.set({ 'Fastest at this N': 'None (syntax error)', 'Compiler total': 'Caught during parse', 'JIT VM total': 'Caught during bytecode build', 'Interpreter total': 'Stops on faulty line' });
      n.set('<strong>Syntax error</strong> (e.g. a missing bracket): any tool that parses the file rejects it before real work starts.');
      return;
    }
    if (bug === 'late') {
      r.set({ 'Fastest at this N': 'Compiler prevented crash!', 'Compiler total': 'Caught at compile time (0 runs)', 'JIT VM total': `Crashed mid-run (70% in)`, 'Interpreter total': `Crashed mid-run (70% in)` });
      n.set('<strong>Type mismatch inside a rare <code>if</code> branch:</strong> a static compiler checks every branch before shipping, whereas a dynamic interpreter runs happily until a real user hits that branch at iteration ' + Math.floor(maxN * 0.7) + '.');
      return;
    }

    const times = ENGINES.map(([name, , fn]) => [name, fn(runs)] as const).sort((a, b) => a[1] - b[1]);
    r.set({
      'Fastest at this N': times[0][0].split(' ')[0],
      'Compiler total': `${Math.round(ENGINES[0][2](runs))} ms`,
      'JIT VM total': `${Math.round(ENGINES[1][2](runs))} ms`,
      'Interpreter total': `${Math.round(ENGINES[3][2](runs))} ms`,
    });

    if (runs < 180) {
      n.set(`<strong>Rapid testing (N = ${runs}).</strong> The interpreter starts in 5 ms and finishes before the compiler has even finished building the binary (380 ms).`);
    } else if (runs < 900) {
      n.set(`<strong>Notice the kink in the blue JIT curve at N = 150!</strong> The VM spots a “hot loop”, pauses briefly to compile it to native machine code, and from then on runs almost parallel to the green compiled line.`);
    } else {
      n.set(`<strong>Performance at scale (N = ${runs.toLocaleString('en')}).</strong> Up-front compilation pays off overwhelmingly once a loop runs thousands of times, and JIT compilation closes most of the gap while keeping portable bytecode.`);
    }
  };

  host.append(
    row(
      range('Loop iterations N', 20, 3000, 20, runs, (v) => { runs = v; draw(); }, (v) => v.toLocaleString('en')),
      seg('Inject an error', [['none', 'Valid code'], ['syntax', 'Syntax error'], ['late', 'Rare-branch type error']], bug, (v) => { bug = v; draw(); }),
    ),
    pic.wrap,
    r.el,
    n.el,
  );
  draw();
}
