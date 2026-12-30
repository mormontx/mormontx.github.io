import { box, C, note, readouts, row, seg, svg, text } from '../kit';

/** Four-stage instruction pipeline simulator with data hazards, forwarding, branch flush and dual-core mode. */
export default function (host: HTMLElement) {
  type Mode = 'serial' | 'pipe' | 'dual';
  type Prog = 'clean' | 'hazard' | 'branch';
  let mode: Mode = 'pipe';
  let prog: Prog = 'clean';

  const STAGES: [string, string][] = [
    ['F', '#bfdbfe'],
    ['D', '#fde68a'],
    ['E', '#bbf7d0'],
    ['W', '#e9d5ff'],
  ];

  const PROGS: Record<Prog, { code: string[]; desc: string }> = {
    clean: {
      code: ['LOAD R1, [10]', 'LOAD R2, [11]', 'ADD R3, R4, R5', 'STORE R6, [12]'],
      desc: 'Four independent instructions: no register is read right after being written.',
    },
    hazard: {
      code: ['LOAD R1, [10]', 'ADD R2, R1, 5', 'MUL R3, R2, 2', 'STORE R3, [12]'],
      desc: '<strong>Data dependency:</strong> instruction 2 needs <code>R1</code> before instruction 1 has reached Write-back, and instruction 3 needs <code>R2</code>.',
    },
    branch: {
      code: ['CMP R1, 0', 'BEQ target', 'ADD R2, 1 (flushed)', 'target: SUB R4, 1'],
      desc: '<strong>Control hazard:</strong> the CPU fetches instruction 3 before <code>BEQ</code> finishes Execute and discovers the jump was taken.',
    },
  };

  const pic = svg(680, 225, 'Clock-cycle grid showing Fetch, Decode, Execute and Write-back stages across instructions', 520);
  const r = readouts('Clock ticks', 'Throughput (IPC)', 'Speedup vs non-pipelined', 'Pipeline bubbles');
  const n = note();

  const buildSchedule = (): { grid: (string | null)[][]; ticks: number; bubbles: number; done: number } => {
    if (mode === 'serial') {
      const grid: (string | null)[][] = Array.from({ length: 4 }, () => []);
      let t = 0;
      const count = prog === 'branch' ? 3 : 4;
      const activeIdx = prog === 'branch' ? [0, 1, 3] : [0, 1, 2, 3];
      for (const idx of activeIdx) {
        for (let s = 0; s < 4; s++) {
          grid[idx][t] = STAGES[s][0];
          t += 1;
        }
      }
      return { grid, ticks: t, bubbles: 0, done: count };
    }

    if (mode === 'dual') {
      // Core 0 runs inst 0 & 2; Core 1 runs inst 1 & 3 in parallel (when independent)
      const grid: (string | null)[][] = Array.from({ length: 4 }, () => []);
      if (prog === 'clean') {
        // Core 0: inst 0 at t=0..3, inst 2 at t=1..4; Core 1: inst 1 at t=0..3, inst 3 at t=1..4
        [0, 1].forEach((ins) => STAGES.forEach(([st], k) => (grid[ins][k] = st)));
        [2, 3].forEach((ins) => STAGES.forEach(([st], k) => (grid[ins][k + 1] = st)));
        return { grid, ticks: 5, bubbles: 0, done: 4 };
      }
      if (prog === 'hazard') {
        // Dependent chain cannot split freely without waiting for R1 and R2!
        STAGES.forEach(([st], k) => (grid[0][k] = st));
        grid[1][1] = 'F'; grid[1][2] = 'D'; grid[1][3] = '·'; grid[1][4] = 'E'; grid[1][5] = 'W';
        grid[2][2] = 'F'; grid[2][3] = '·'; grid[2][4] = 'D'; grid[2][5] = '·'; grid[2][6] = 'E'; grid[2][7] = 'W';
        grid[3][4] = 'F'; grid[3][5] = 'D'; grid[3][6] = '·'; grid[3][7] = 'E'; grid[3][8] = 'W';
        return { grid, ticks: 9, bubbles: 4, done: 4 };
      }
    }

    // Single-core pipelined
    const grid: (string | null)[][] = Array.from({ length: 4 }, () => []);
    if (prog === 'clean') {
      for (let i = 0; i < 4; i++) STAGES.forEach(([st], k) => (grid[i][i + k] = st));
      return { grid, ticks: 7, bubbles: 0, done: 4 };
    }
    if (prog === 'hazard') {
      STAGES.forEach(([st], k) => (grid[0][k] = st));
      // Inst 1 stalls 1 cycle waiting for LOAD R1 data
      grid[1][1] = 'F'; grid[1][2] = 'D'; grid[1][3] = '·'; grid[1][4] = 'E'; grid[1][5] = 'W';
      // Inst 2 stalls waiting for ADD R2
      grid[2][2] = 'F'; grid[2][3] = '·'; grid[2][4] = 'D'; grid[2][5] = 'E'; grid[2][6] = 'W';
      grid[3][4] = 'F'; grid[3][5] = 'D'; grid[3][6] = 'E'; grid[3][7] = 'W';
      return { grid, ticks: 8, bubbles: 2, done: 4 };
    }
    // branch hazard
    STAGES.forEach(([st], k) => (grid[0][k] = st));
    STAGES.forEach(([st], k) => (grid[1][1 + k] = st));
    // Inst 2 fetched & decoded speculatively, flushed when BEQ executes at t=3!
    grid[2][2] = 'F'; grid[2][3] = 'D'; grid[2][4] = '✕';
    STAGES.forEach(([st], k) => (grid[3][4 + k] = st));
    return { grid, ticks: 8, bubbles: 2, done: 3 };
  };

  const draw = () => {
    const { grid, ticks, bubbles, done } = buildSchedule();
    const serialTicks = done * 4;
    const colsCount = Math.max(ticks, 8);
    const cw = Math.min(36, Math.floor(470 / colsCount));
    const x0 = 185;

    let o = text(14, 24, 'Instruction', 'small', 'start');
    for (let t = 0; t < ticks; t++) {
      o += text(x0 + t * cw + cw / 2, 24, String(t + 1), 'mono small');
    }

    PROGS[prog].code.forEach((lineStr, rowIdx) => {
      const y = 36 + rowIdx * 40;
      const coreTag = mode === 'dual' && prog === 'clean' ? `C${rowIdx % 2} ` : '';
      o += text(14, y + 22, coreTag + lineStr, 'mono small', 'start');
      for (let t = 0; t < ticks; t++) {
        const cell = grid[rowIdx][t];
        if (!cell) {
          o += box(x0 + t * cw + 1, y, cw - 3, 32, '#faf8fe', '#eee7f8', 1, 5);
        } else if (cell === '·' || cell === '✕') {
          o += box(x0 + t * cw + 1, y, cw - 3, 32, '#f3e8ff', C.purple, 1.5, 5) + text(x0 + t * cw + cw / 2, y + 21, cell === '·' ? 'stall' : 'flush', 'small');
        } else {
          const col = STAGES.find(([s]) => s === cell)?.[1] ?? '#fff';
          o += box(x0 + t * cw + 1, y, cw - 3, 32, col, C.night, 1.4, 5) + text(x0 + t * cw + cw / 2, y + 21, cell, 'mono');
        }
      }
    });

    o += text(14, 212, 'F = Fetch   D = Decode   E = Execute   W = Write-back', 'small', 'start');
    pic.draw(o);

    r.set({
      'Clock ticks': `${ticks} (vs ${serialTicks} serial)`,
      'Throughput (IPC)': `${(done / ticks).toFixed(2)} inst/tick`,
      'Speedup vs non-pipelined': `${(serialTicks / ticks).toFixed(2)}×`,
      'Pipeline bubbles': bubbles,
    });

    const extra =
      mode === 'serial'
        ? 'Without pipelining, three of the four hardware units stand idle on every clock tick.'
        : mode === 'dual' && prog === 'clean'
          ? 'With two independent cores, each with its own pipeline, two instructions enter Fetch on tick 1 and two finish together on ticks 4 and 5.'
          : mode === 'dual' && prog === 'hazard'
            ? 'Adding a second core barely helps when every instruction depends on the previous result (<strong>Amdahl’s law</strong>): data dependencies still force stalls.'
            : PROGS[prog].desc;
    n.set(extra);
  };

  host.append(
    row(
      seg('Architecture', [['serial', 'No pipeline'], ['pipe', '4-stage pipeline'], ['dual', 'Dual-core pipelined']], mode, (v) => { mode = v; draw(); }),
      seg('Instruction stream', [['clean', 'Independent'], ['hazard', 'Data hazard'], ['branch', 'Branch jump']], prog, (v) => { prog = v; draw(); }),
    ),
    pic.wrap,
    r.el,
    n.el,
  );
  draw();
}
