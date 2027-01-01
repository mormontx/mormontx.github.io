import { codeBlock, mcq, pick, q, randInt, type MonsterTemplate } from './types';

const toBin = (n: number, bits = 8): string => (n >>> 0).toString(2).padStart(bits, '0');
const toHex = (n: number, digits = 2): string => n.toString(16).toUpperCase().padStart(digits, '0');
const toSigned8 = (n: number): number => (n >= 128 ? n - 256 : n);
const fmtNum = (n: number): string => n.toLocaleString('en-US');

interface RrProc {
  name: string;
  arrival: number;
  burst: number;
}

function solveRoundRobin(procs: RrProc[], quantum: number) {
  const n = procs.length;
  const rem = procs.map((p) => p.burst);
  const done = new Array<number>(n).fill(0);
  const added = new Array<boolean>(n).fill(false);
  const queue: number[] = [];
  const order = procs.map((p, i) => ({ i, arrival: p.arrival })).sort((a, b) => a.arrival - b.arrival || a.i - b.i);

  let t = 0;
  let completed = 0;
  const trace: string[] = [];

  const enqueueArrivals = (time: number) => {
    for (const o of order) {
      if (!added[o.i] && o.arrival <= time) {
        added[o.i] = true;
        queue.push(o.i);
      }
    }
  };

  enqueueArrivals(0);
  while (completed < n) {
    if (queue.length === 0) {
      const next = order.find((o) => !added[o.i])!;
      t = next.arrival;
      enqueueArrivals(t);
    }
    const idx = queue.shift()!;
    const run = Math.min(quantum, rem[idx]);
    trace.push(`${procs[idx].name}[${t}..${t + run}]`);
    t += run;
    rem[idx] -= run;
    enqueueArrivals(t);
    if (rem[idx] > 0) {
      queue.push(idx);
    } else {
      done[idx] = t;
      completed++;
    }
  }

  const turnaround = procs.map((p, i) => done[i] - p.arrival);
  const waiting = procs.map((p, i) => turnaround[i] - p.burst);
  const avgWait = waiting.reduce((a, b) => a + b, 0) / n;
  const avgTurn = turnaround.reduce((a, b) => a + b, 0) / n;
  return { done, turnaround, waiting, avgWait, avgTurn, trace };
}

function solveFcfs(procs: RrProc[]) {
  const sorted = [...procs].sort((a, b) => a.arrival - b.arrival);
  let t = 0;
  const waits: number[] = [];
  const lines: string[] = [];
  for (const p of sorted) {
    if (t < p.arrival) t = p.arrival;
    const wait = t - p.arrival;
    waits.push(wait);
    lines.push(`${p.name}: starts ${t}, wait ${wait}, ends ${t + p.burst}`);
    t += p.burst;
  }
  return { avgWait: waits.reduce((a, b) => a + b, 0) / sorted.length, lines };
}

function solveSjfNonPreemptive(procs: RrProc[]) {
  const rem = procs.map((p, i) => ({ ...p, i }));
  let t = 0;
  const waits: number[] = [];
  const lines: string[] = [];
  while (rem.length > 0) {
    const avail = rem.filter((p) => p.arrival <= t);
    if (avail.length === 0) {
      t = Math.min(...rem.map((p) => p.arrival));
      continue;
    }
    avail.sort((a, b) => a.burst - b.burst || a.arrival - b.arrival || a.i - b.i);
    const cur = avail[0];
    const wait = t - cur.arrival;
    waits.push(wait);
    lines.push(`${cur.name}: starts ${t}, wait ${wait}, ends ${t + cur.burst}`);
    t += cur.burst;
    const pos = rem.findIndex((x) => x.i === cur.i);
    rem.splice(pos, 1);
  }
  return { avgWait: waits.reduce((a, b) => a + b, 0) / procs.length, lines };
}

export const POOL_A1: MonsterTemplate[] = [
  // =========================================================================
  // SECTION A1.1 — Computer Fundamentals (20 templates: 4/4/4/4/4)
  // HL: A1.1.3, A1.1.6 | SL: A1.1.1, A1.1.2, A1.1.4, A1.1.5, A1.1.7, A1.1.8, A1.1.9
  // =========================================================================

  // --- EASY (4) ---
  q('a1-1-01', 'A1.1', 'A1.1.1', 'SL', 'easy', 1, ['cpu', 'registers'], (rng) => {
    const item = pick(rng, [
      {
        desc: 'holds the memory address of the next instruction to be fetched',
        right: 'Program Counter (PC)',
        wrong: ['Memory Data Register (MDR)', 'Accumulator (ACC)', 'Current Instruction Register (IR)'],
        why: 'The PC stores the address of the next instruction in memory and increments during the fetch stage.',
      },
      {
        desc: 'holds the memory address of the location currently being read from or written to',
        right: 'Memory Address Register (MAR)',
        wrong: ['Memory Data Register (MDR)', 'Program Counter (PC)', 'Arithmetic Logic Unit (ALU)'],
        why: 'The MAR places the target address onto the address bus for memory reads and writes.',
      },
      {
        desc: 'temporarily holds the instruction or data word that has just arrived from RAM (or is about to be written to RAM)',
        right: 'Memory Data Register (MDR)',
        wrong: ['Memory Address Register (MAR)', 'Program Counter (PC)', 'Control Unit (CU)'],
        why: 'The MDR buffers data travelling over the bidirectional data bus between the CPU and main memory.',
      },
      {
        desc: 'stores the instruction currently being decoded and executed by the control unit',
        right: 'Instruction Register (IR)',
        wrong: ['Memory Address Register (MAR)', 'Program Counter (PC)', 'Accumulator (ACC)'],
        why: 'After arriving in the MDR, the instruction is copied to the IR so the CU can decode its opcode and operand.',
      },
      {
        desc: 'holds intermediate arithmetic and logic results produced by the ALU',
        right: 'Accumulator (ACC)',
        wrong: ['Memory Address Register (MAR)', 'Program Counter (PC)', 'Instruction Register (IR)'],
        why: 'The accumulator stores outputs from ALU operations such as addition, subtraction, and bitwise logic.',
      },
    ]);
    return mcq(
      rng,
      `<p>Which CPU register ${item.desc}?</p>`,
      item.right,
      item.wrong as [string, string, string],
      [item.why],
    );
  }),

  q('a1-1-02', 'A1.1', 'A1.1.4', 'SL', 'easy', 1, ['memory', 'hierarchy'], (rng) => {
    const item = pick(rng, [
      {
        q: 'Which type of memory is directly inside the CPU core, fastest of all, and smallest in capacity?',
        right: 'Registers',
        wrong: ['RAM', 'L3 cache', 'NVMe SSD'],
        why: 'Registers sit inside the core with single-cycle access time and hold only a few bytes.',
      },
      {
        q: 'Which memory type is volatile, holds currently running programs and data, and is slower than cache but far faster than secondary storage?',
        right: 'RAM (main memory)',
        wrong: ['ROM', 'L1 cache', 'Magnetic tape'],
        why: 'RAM is volatile primary memory holding active instructions and data for the CPU.',
      },
      {
        q: 'Which memory type is non-volatile primary memory that stores the firmware/bootstrap instructions needed when a computer powers on?',
        right: 'ROM',
        wrong: ['RAM', 'L2 cache', 'CPU registers'],
        why: 'ROM retains boot firmware (BIOS/UEFI) when power is removed.',
      },
      {
        q: 'Which memory layer sits directly between the CPU registers and main RAM to reduce average memory access latency?',
        right: 'Cache memory (SRAM)',
        wrong: ['Virtual memory', 'Optical storage', 'ROM'],
        why: 'Cache stores recently or frequently accessed instructions and data in fast SRAM close to the CPU.',
      },
    ]);
    return mcq(rng, `<p>${item.q}</p>`, item.right, item.wrong as [string, string, string], [item.why]);
  }),

  q('a1-1-03', 'A1.1', 'A1.1.7', 'SL', 'easy', 1, ['storage', 'secondary'], (rng) => {
    const item = pick(rng, [
      {
        scenario: 'a university laptop needing fast boot times, silent operation, and resistance to bumps while travelling',
        right: 'Solid-state drive (SSD)',
        wrong: ['Magnetic hard disk drive (HDD)', 'Magnetic tape cartridge', 'DVD-R optical disc'],
        why: 'SSDs use flash memory with no moving parts, giving low latency, shock resistance, and silent operation.',
      },
      {
        scenario: 'a hospital archiving 500 TB of patient backups off-site for 10 years at the lowest cost per terabyte',
        right: 'Magnetic tape',
        wrong: ['NVMe SSD', 'RAM disk', 'Blu-ray RW'],
        why: 'Magnetic tape offers the lowest cost per TB and long archival shelf life for sequential cold backups.',
      },
      {
        scenario: 'a home media server storing 24 TB of films cheaply where high random IOPS are not critical',
        right: 'Hard disk drive (HDD)',
        wrong: ['L3 cache', 'NVMe M.2 SSD', 'ROM'],
        why: 'HDDs provide large capacity at a lower cost per gigabyte than SSDs for sequential bulk media.',
      },
      {
        scenario: 'distributing a read-only copy of an operating system or documentary film cheaply in bulk physical mail',
        right: 'Optical disc (CD/DVD/Blu-ray)',
        wrong: ['NVMe SSD', 'SRAM cache', 'Magnetic tape drive'],
        why: 'Optical discs are inexpensive to stamp in bulk, lightweight, and naturally read-only.',
      },
    ]);
    return mcq(
      rng,
      `<p>Select the most suitable secondary storage medium for ${item.scenario}.</p>`,
      item.right,
      item.wrong as [string, string, string],
      [item.why],
    );
  }),

  q('a1-1-04', 'A1.1', 'A1.1.9', 'SL', 'easy', 1, ['cloud', 'service-models'], (rng) => {
    const item = pick(rng, [
      {
        scenario: 'a small accounting firm subscribing to a ready-made browser-based invoicing application with no servers or code to maintain',
        right: 'SaaS (Software as a Service)',
        wrong: ['IaaS (Infrastructure as a Service)', 'PaaS (Platform as a Service)', 'On-premises bare metal'],
        why: 'SaaS delivers complete end-user software over the web; the provider manages everything beneath the user data.',
      },
      {
        scenario: 'developers deploying custom web API code while the provider manages the OS, runtime, scaling, and patches',
        right: 'PaaS (Platform as a Service)',
        wrong: ['SaaS (Software as a Service)', 'IaaS (Infrastructure as a Service)', 'Edge computing'],
        why: 'PaaS lets developers focus purely on their application and data while offloading OS and server administration.',
      },
      {
        scenario: 'a systems team renting raw virtual machines, virtual networks, and block storage so they can install a custom Linux kernel and firewall rules',
        right: 'IaaS (Infrastructure as a Service)',
        wrong: ['SaaS (Software as a Service)', 'PaaS (Platform as a Service)', 'Public DNS'],
        why: 'IaaS provides virtualized compute, storage, and networking while giving the customer control over OS and software.',
      },
    ]);
    return mcq(
      rng,
      `<p>Which cloud service model best fits ${item.scenario}?</p>`,
      item.right,
      item.wrong as [string, string, string],
      [item.why],
    );
  }),

  // --- MEDIUM (4) ---
  q('a1-1-05', 'A1.1', 'A1.1.5', 'SL', 'medium', 1, ['fde', 'buses'], (rng) => {
    const item = pick(rng, [
      {
        q: 'During the <strong>fetch</strong> stage of the machine instruction cycle, which sequence of transfers occurs?',
        right: 'PC → MAR; read signal via control bus; instruction travels via data bus → MDR; MDR → IR; PC increments',
        wrong: [
          'MAR → PC; instruction travels via address bus → IR; ALU decodes opcode',
          'MDR → MAR; control unit executes opcode; PC resets to 0',
          'IR → MDR; write signal via data bus; MAR increments',
        ],
        why: 'Addresses go out on the address bus from MAR; instructions return on the data bus into MDR and then IR; PC advances.',
      },
      {
        q: 'Which statement accurately describes the <strong>address bus</strong> compared with the <strong>data bus</strong> in a von Neumann CPU?',
        right: 'The address bus is unidirectional (CPU to memory/I/O), whereas the data bus is bidirectional',
        wrong: [
          'Both buses are unidirectional from memory to the CPU',
          'The address bus is bidirectional, whereas the data bus only carries data into the CPU',
          'The address bus carries opcodes, whereas the data bus carries clock signals',
        ],
        why: 'Only the CPU sends target memory addresses (unidirectional), while data must be both read and written (bidirectional).',
      },
      {
        q: 'What is the immediate effect of widening the <strong>address bus</strong> from <em>n</em> bits to <em>n + 1</em> bits?',
        right: 'The number of directly addressable memory locations doubles',
        wrong: [
          'The CPU clock frequency doubles',
          'Each memory word becomes twice as wide',
          'The cache hit rate doubles automatically',
        ],
        why: 'With n address lines there are 2^n unique addresses; adding 1 bit yields 2^(n+1) = 2 × 2^n locations.',
      },
    ]);
    return mcq(rng, `<p>${item.q}</p>`, item.right, item.wrong as [string, string, string], [item.why]);
  }),

  q('a1-1-06', 'A1.1', 'A1.1.8', 'SL', 'medium', 2, ['compression', 'rle'], (rng) => {
    const alphabet = pick(rng, [
      ['B', 'W'],
      ['R', 'G'],
      ['0', '1'],
      ['A', 'B'],
    ]);
    const runs: Array<{ sym: string; count: number }> = [];
    const numRuns = randInt(rng, 4, 5);
    let idx = randInt(rng, 0, 1);
    for (let i = 0; i < numRuns; i++) {
      runs.push({ sym: alphabet[idx], count: randInt(rng, 2, 7) });
      idx = 1 - idx;
    }
    const raw = runs.map((r) => r.sym.repeat(r.count)).join('');
    const encoded = runs.map((r) => `${r.count}${r.sym}`).join('');
    const altEncoded = runs.map((r) => `${r.sym}${r.count}`).join('');
    return {
      kind: 'short',
      prompt: `<p>Apply <strong>run-length encoding (RLE)</strong> to the row below using <code>count</code> followed by <code>symbol</code> with no spaces (for example, <code>AAABB</code> becomes <code>3A2B</code>).</p>${codeBlock(raw)}`,
      placeholder: 'e.g. 4B3W2B',
      accepted: [encoded, encoded.toLowerCase(), altEncoded, altEncoded.toLowerCase()],
      markscheme: [
        `Count consecutive identical symbols: ${runs.map((r) => `${r.count} × ${r.sym}`).join(', ')}.`,
        `Encoded output (count-symbol): <code>${encoded}</code> (also note RLE is lossless).`,
      ],
    };
  }),

  q('a1-1-07', 'A1.1', 'A1.1.2', 'SL', 'medium', 1, ['gpu', 'simd'], (rng) => {
    const item = pick(rng, [
      {
        q: 'Which architectural characteristic explains why a GPU outperforms a CPU when applying a brightness filter to an 8-megapixel image?',
        right: 'Thousands of simple cores execute the same operation simultaneously across independent pixels (SIMD)',
        wrong: [
          'GPUs have higher single-core clock speeds and larger branch predictors than CPUs',
          'GPUs eliminate main memory altogether and store images inside registers',
          'GPUs run one instruction at a time sequentially with zero pipeline stages',
        ],
        why: 'Image filters perform identical arithmetic independently per pixel, matching a GPU’s massively parallel SIMD design.',
      },
      {
        q: 'Which workload is <strong>least</strong> suited to offloading onto a GPU?',
        right: 'Deeply branching operating system scheduling and sequential linked-list traversal',
        wrong: [
          'Matrix multiplication for neural network training',
          'Shading millions of independent triangle fragments in a 3D frame',
          'Updating particles in a physics simulation independently each step',
        ],
        why: 'GPUs suffer severe performance penalties from divergent branching and pointer-chasing sequential dependencies.',
      },
    ]);
    return mcq(rng, `<p>${item.q}</p>`, item.right, item.wrong as [string, string, string], [item.why]);
  }),

  q('a1-1-08', 'A1.1', 'A1.1.4', 'SL', 'medium', 2, ['memory', 'addressing'], (rng) => {
    const addrBits = pick(rng, [16, 20, 22, 24, 26]);
    const wordBytes = pick(rng, [1, 2, 4]);
    const totalBytes = Math.pow(2, addrBits) * wordBytes;
    const isMiB = totalBytes >= 1024 * 1024;
    const unit = isMiB ? 'MiB' : 'KiB';
    const val = isMiB ? totalBytes / (1024 * 1024) : totalBytes / 1024;
    return {
      kind: 'short',
      prompt: `<p>A computer has a <strong>${addrBits}-bit address bus</strong> and each uniquely addressable location stores <strong>${wordBytes} byte${wordBytes === 1 ? '' : 's'}</strong>. Calculate the maximum directly addressable memory in <strong>${unit}</strong> (using binary powers: 1 KiB = 1024 B, 1 MiB = 1024 KiB).</p>`,
      placeholder: `e.g. ${val}`,
      unitLabel: unit,
      accepted: [String(val), `${val} ${unit}`, `${val}${unit.toLowerCase()}`],
      numeric: { value: val, tolerance: 0 },
      markscheme: [
        `Number of addressable locations = 2^${addrBits} = ${fmtNum(Math.pow(2, addrBits))}.`,
        `Total bytes = 2^${addrBits} × ${wordBytes} = ${fmtNum(totalBytes)} B.`,
        `Convert to ${unit}: ${fmtNum(totalBytes)} / ${isMiB ? '1,048,576' : '1,024'} = <strong>${val} ${unit}</strong>.`,
      ],
    };
  }),

  // --- HARD (4) ---
  q('a1-1-09', 'A1.1', 'A1.1.6', 'HL', 'hard', 2, ['pipelining', 'speedup'], (rng) => {
    const k = pick(rng, [4, 5, 6]);
    const n = randInt(rng, 10, 40);
    const nonPipe = n * k;
    const pipe = k + (n - 1);
    const saved = nonPipe - pipe;
    const askSaved = rng() < 0.4;
    if (askSaved) {
      return {
        kind: 'short',
        prompt: `<p>A processor has an ideal <strong>${k}-stage pipeline</strong> (1 clock cycle per stage, no hazards). How many clock cycles are <strong>saved</strong> by executing <strong>${n} instructions</strong> pipelined compared with executing them non-pipelined?</p>`,
        placeholder: 'cycles saved',
        unitLabel: 'cycles',
        accepted: [String(saved), fmtNum(saved)],
        numeric: { value: saved, tolerance: 0 },
        markscheme: [
          `Non-pipelined cycles = n × k = ${n} × ${k} = ${nonPipe} cycles.`,
          `Pipelined cycles = k + (n − 1) = ${k} + ${n - 1} = ${pipe} cycles.`,
          `Cycles saved = ${nonPipe} − ${pipe} = <strong>${saved} cycles</strong>.`,
        ],
      };
    }
    return {
      kind: 'short',
      prompt: `<p>An ideal <strong>${k}-stage pipeline</strong> takes 1 clock cycle per stage with no stalls or hazards. How many total clock cycles are required to complete <strong>${n} independent instructions</strong>?</p>`,
      placeholder: 'total cycles',
      unitLabel: 'cycles',
      accepted: [String(pipe)],
      numeric: { value: pipe, tolerance: 0 },
      markscheme: [
        `The first instruction takes k = ${k} cycles to finish; each remaining (n − 1) = ${n - 1} instruction completes 1 cycle later.`,
        `Total = k + (n − 1) = ${k} + ${n - 1} = <strong>${pipe} cycles</strong> (vs ${nonPipe} non-pipelined).`,
      ],
    };
  }),

  q('a1-1-10', 'A1.1', 'A1.1.8', 'SL', 'hard', 2, ['compression', 'media'], (rng) => {
    const mode = rng() < 0.5 ? 'image' : 'audio';
    if (mode === 'image') {
      const w = pick(rng, [640, 800, 1024, 1280]);
      const h = pick(rng, [480, 600, 512, 768]);
      const bpp = pick(rng, [8, 16, 24]);
      const bytes = (w * h * bpp) / 8;
      const kb = bytes / 1000;
      const kbRounded = Math.round(kb * 10) / 10;
      return {
        kind: 'short',
        prompt: `<p>Calculate the <strong>uncompressed</strong> file size of a <strong>${w} × ${h}</strong> pixel bitmap image with a colour depth of <strong>${bpp} bits per pixel</strong>. Give your answer in <strong>KB</strong> (decimal: 1 KB = 1,000 bytes).</p>`,
        placeholder: `e.g. ${kbRounded}`,
        unitLabel: 'KB',
        accepted: [String(kb), String(kbRounded), fmtNum(kb)],
        numeric: { value: kb, tolerance: 0.5 },
        markscheme: [
          `Total pixels = ${w} × ${h} = ${fmtNum(w * h)}.`,
          `Total bits = ${fmtNum(w * h)} × ${bpp} = ${fmtNum(w * h * bpp)} bits.`,
          `Bytes = ${fmtNum(bytes)} B → Decimal KB = ${bytes} / 1,000 = <strong>${kbRounded} KB</strong>.`,
        ],
      };
    }
    const rate = pick(rng, [8000, 16000, 22050, 44100]);
    const depth = pick(rng, [8, 16]);
    const ch = pick(rng, [1, 2]);
    const secs = pick(rng, [10, 20, 30, 60]);
    const bytes = (rate * depth * ch * secs) / 8;
    const kb = bytes / 1000;
    return {
      kind: 'short',
      prompt: `<p>Calculate the <strong>uncompressed</strong> size of a <strong>${ch === 1 ? 'mono (1 channel)' : 'stereo (2 channels)'}</strong> audio clip recorded at <strong>${fmtNum(rate)} Hz</strong>, <strong>${depth}-bit</strong> sample depth, for <strong>${secs} seconds</strong>. Give your answer in <strong>KB</strong> (decimal: 1 KB = 1,000 bytes).</p>`,
      placeholder: `e.g. ${kb}`,
      unitLabel: 'KB',
      accepted: [String(kb), String(Math.round(kb * 10) / 10), fmtNum(kb)],
      numeric: { value: kb, tolerance: 0.5 },
      markscheme: [
        `Bits = ${fmtNum(rate)} × ${depth} × ${ch} × ${secs} = ${fmtNum(rate * depth * ch * secs)} bits.`,
        `Bytes = ${fmtNum(bytes)} B.`,
        `Decimal KB = ${bytes} / 1,000 = <strong>${kb} KB</strong>.`,
      ],
    };
  }),

  q('a1-1-11', 'A1.1', 'A1.1.3', 'HL', 'hard', 4, ['cpu', 'gpu', 'evaluation'], (rng) => {
    const scenario = pick(rng, [
      {
        task: 'training a deep convolutional neural network on 2 million labelled X-ray images',
        winner: 'gpu',
        reason: 'matrix multiplication and identical multiply-add operations repeated independently across millions of values',
      },
      {
        task: 'rendering real-time 4K shadows and post-processing shaders at 120 frames per second in a video game',
        winner: 'gpu',
        reason: 'millions of independent pixels/vertices undergo the same shader math each frame in parallel',
      },
      {
        task: 'executing an operating system kernel and low-latency SQL transaction engine with heavy conditional branching',
        winner: 'cpu',
        reason: 'sequential logic, irregular branching, and strict ordering favor a few fast complex cores with large caches and branch predictors',
      },
    ]);
    return {
      kind: 'structured',
      prompt: `<p>A research team is choosing between upgrading their <strong>CPU</strong> or adding a <strong>GPU</strong> for ${scenario.task}. Recommend the better choice and justify your answer using architecture, parallelism, and memory characteristics. <em>[4 marks]</em></p>`,
      rubric: [
        {
          point: `Correctly recommends ${scenario.winner.toUpperCase()} for the workload.`,
          keywords: scenario.winner === 'gpu' ? ['gpu', 'graphics processing'] : ['cpu', 'central processing'],
        },
        {
          point: 'Identifies core count / single-core latency vs massively parallel throughput.',
          keywords: ['core', 'parallel', 'thousands', 'latency', 'throughput', 'simd'],
        },
        {
          point: `Connects workload structure: ${scenario.reason}.`,
          keywords:
            scenario.winner === 'gpu'
              ? ['independent', 'same operation', 'matrix', 'pixel', 'shader', 'data-parallel', 'batch']
              : ['branch', 'sequential', 'depend', 'cache', 'single-thread', 'order'],
        },
        {
          point: 'Mentions memory bandwidth / transfer overhead (e.g. VRAM high bandwidth or PCIe copy cost).',
          keywords: ['bandwidth', 'vram', 'memory', 'transfer', 'pcie', 'cache'],
        },
      ],
    };
  }),

  q('a1-1-12', 'A1.1', 'A1.1.5', 'SL', 'hard', 4, ['fde', 'registers', 'buses'], (rng) => {
    const inst = pick(rng, ['LOAD R1, [0x4A]', 'ADD R2, [0x1C]', 'SUB R3, [0x88]']);
    return {
      kind: 'structured',
      prompt: `<p>Describe the complete <strong>fetch–decode–execute</strong> cycle for the instruction <code>${inst}</code>, clearly stating the roles of the <strong>PC</strong>, <strong>MAR</strong>, <strong>MDR</strong>, <strong>IR</strong>, and the three system buses. <em>[4 marks]</em></p>`,
      rubric: [
        {
          point: 'Fetch address: PC copies next instruction address to MAR and sends it over the address bus.',
          keywords: ['pc', 'mar', 'address bus'],
        },
        {
          point: 'Fetch data: Control unit signals read; instruction returns over the data bus into MDR, copies to IR, and PC increments.',
          keywords: ['mdr', 'data bus', 'ir', 'increment', 'control bus'],
        },
        {
          point: 'Decode: Control unit decodes the opcode and operand address from the IR.',
          keywords: ['decode', 'control unit', 'opcode', 'operand'],
        },
        {
          point: 'Execute: Target memory operand is fetched via MAR/MDR (and ALU performs arithmetic if ADD/SUB), storing result in the register.',
          keywords: ['execute', 'alu', 'result', 'register', 'accumulator', 'load'],
        },
      ],
    };
  }),

  // --- BRUTAL (4) ---
  q('a1-1-13', 'A1.1', 'A1.1.6', 'HL', 'brutal', 3, ['pipelining', 'hazards'], (rng) => {
    const k = pick(rng, [5, 6]);
    const n = randInt(rng, 8, 16);
    const dataStalls = randInt(rng, 2, 4);
    const branchFlushes = randInt(rng, 1, 2);
    const flushPenalty = pick(rng, [2, 3]);
    const total = k + (n - 1) + dataStalls + branchFlushes * flushPenalty;
    const prog = `MOV R1, #5
ADD R2, R1, #3   ; RAW stall
MUL R3, R2, R1   ; RAW stall
CMP R3, #40
BNE loop         ; control hazard`;
    return {
      kind: 'short',
      prompt: `<p>A CPU uses a <strong>${k}-stage pipeline</strong> (1 cycle per stage) running a sequence of <strong>${n} instructions</strong> resembling the fragment below. During execution, data hazards cause <strong>${dataStalls} stall cycle${dataStalls === 1 ? '' : 's'}</strong> in total, and <strong>${branchFlushes} mispredicted branch${branchFlushes === 1 ? '' : 'es'}</strong> each flush <strong>${flushPenalty} cycles</strong>. Calculate the total execution time in clock cycles.</p>${codeBlock(prog, 'asm')}`,
      placeholder: 'total cycles',
      unitLabel: 'cycles',
      accepted: [String(total)],
      numeric: { value: total, tolerance: 0 },
      markscheme: [
        `Ideal pipeline cycles = k + (n − 1) = ${k} + ${n - 1} = ${k + n - 1}.`,
        `Total penalty cycles = ${dataStalls} (data) + ${branchFlushes} × ${flushPenalty} (branch flush) = ${dataStalls + branchFlushes * flushPenalty}.`,
        `Total cycles = ${k + n - 1} + ${dataStalls + branchFlushes * flushPenalty} = <strong>${total} cycles</strong>.`,
      ],
    };
  }),

  q('a1-1-14', 'A1.1', 'A1.1.4', 'SL', 'brutal', 3, ['cache', 'emat'], (rng) => {
    const hitPct = pick(rng, [80, 85, 90, 92, 95, 96]);
    const hitRate = hitPct / 100;
    const tCache = pick(rng, [1, 2, 4]);
    const tRam = pick(rng, [50, 60, 80, 100, 120]);
    const emat = Math.round((hitRate * tCache + (1 - hitRate) * tRam) * 100) / 100;
    return {
      kind: 'short',
      prompt: `<p>A CPU’s L1 cache has a <strong>${hitPct}% hit rate</strong> and an access time of <strong>${tCache} ns</strong>. On a cache miss, data must be fetched from RAM, taking <strong>${tRam} ns</strong> total (inclusive of checking cache). Calculate the <strong>effective memory access time (EMAT)</strong> in nanoseconds.</p>`,
      placeholder: `e.g. ${emat}`,
      unitLabel: 'ns',
      accepted: [String(emat), emat.toFixed(1), emat.toFixed(2)],
      numeric: { value: emat, tolerance: 0.05 },
      markscheme: [
        `EMAT = (hit rate × t_cache) + (miss rate × t_RAM).`,
        `= (${hitRate} × ${tCache}) + (${(1 - hitRate).toFixed(2)} × ${tRam})`,
        `= ${(hitRate * tCache).toFixed(2)} + ${((1 - hitRate) * tRam).toFixed(2)} = <strong>${emat} ns</strong>.`,
      ],
    };
  }),

  q('a1-1-15', 'A1.1', 'A1.1.8', 'SL', 'brutal', 2, ['compression', 'lossy', 'lossless'], (rng) => {
    const item = pick(rng, [
      {
        q: 'An engineer compresses a medical CT scan used for tumor diagnosis using JPEG at quality 40, saving 92% disk space. What is the most critical technical flaw?',
        right: 'Lossy compression permanently discards high-frequency detail and can introduce artefacts that obscure or mimic pathology',
        wrong: [
          'JPEG cannot represent greyscale pixel values',
          'Lossy compression increases the file transfer time over HTTP',
          'JPEG reverses the byte order of every pixel row',
        ],
        why: 'Medical diagnostics and legal/financial records require lossless compression so exact original data is reconstructed.',
      },
      {
        q: 'Why can applying run-length encoding (RLE) to a high-ISO photograph actually <strong>increase</strong> its file size?',
        right: 'Sensor noise makes adjacent pixels differ, creating many length-1 runs that require both a count and a value',
        wrong: [
          'RLE always doubles the bit depth of RGB images',
          'RLE converts lossless pixels into lossy frequency coefficients',
          'RLE pads every pixel row to 1024 bytes',
        ],
        why: 'RLE expands data when runs are short because storing "1" plus the symbol costs more than storing the symbol alone.',
      },
    ]);
    return mcq(rng, `<p>${item.q}</p>`, item.right, item.wrong as [string, string, string], [item.why]);
  }),

  q('a1-1-16', 'A1.1', 'A1.1.3', 'HL', 'brutal', 2, ['cpu', 'gpu', 'bottleneck'], (rng) => {
    const memGBs = pick(rng, [60, 80, 100]);
    const gpuGBs = pick(rng, [900, 1200, 1500]);
    return mcq(
      rng,
      `<p>A CPU offers <strong>${memGBs} GB/s</strong> memory bandwidth with huge L3 caches; a discrete GPU offers <strong>${gpuGBs} GB/s</strong> HBM bandwidth but tiny per-core caches. A kernel performs only <strong>1 floating-point multiply per 16 bytes read</strong> from an array larger than all caches. Which bottleneck dominates?</p>`,
      'Memory bandwidth (memory-bound): the GPU finishes faster because HBM streams operands far faster than CPU DRAM',
      [
        'Compute bound (FLOPs): whichever chip has the higher clock speed always wins regardless of bandwidth',
        'Branch divergence: small caches on the GPU make single-instruction streaming impossible',
        'Instruction fetch: both chips spend 99% of time waiting on the BIOS in ROM',
      ],
      [
        'With low arithmetic intensity (1 op / 16 B) on arrays larger than cache, streaming memory bandwidth determines throughput.',
      ],
    );
  }),

  // --- NIGHTMARE (4) ---
  q('a1-1-17', 'A1.1', 'A1.1.6', 'HL', 'nightmare', 2, ['pipelining', 'raw-hazard'], (rng) => {
    const rA = pick(rng, ['R1', 'R2', 'R4']);
    const rB = pick(rng, ['R3', 'R5', 'R6']);
    const rC = pick(rng, ['R7', 'R8']);
    const code = `1: LOAD  ${rA}, [100]   ; writes ${rA} at end of MEM
2: ADD   ${rB}, ${rA}, #4   ; reads ${rA} in EX
3: SUB   ${rC}, ${rB}, #1   ; reads ${rB} in EX`;
    return mcq(
      rng,
      `<p>Consider a classic 5-stage pipeline (<code>IF → ID → EX → MEM → WB</code>) executing the fragment below <strong>with full ALU-to-ALU forwarding (bypassing) enabled</strong>. Where must a <strong>1-cycle load-use stall</strong> still be inserted?</p>${codeBlock(code, 'asm')}`,
      `Between instruction 1 (LOAD ${rA}) and instruction 2 (ADD ${rB}, ${rA}, #4)`,
      [
        `Between instruction 2 (ADD ${rB}) and instruction 3 (SUB ${rC}, ${rB}, #1)`,
        'No stall is needed at all because forwarding eliminates every hazard including load-use',
        'A 3-cycle stall is needed before instruction 1 (LOAD) can enter IF',
      ],
      [
        `LOAD produces ${rA} only after the MEM stage, whereas ADD needs ${rA} at the start of EX — 1 cycle too late even with forwarding (load-use hazard).`,
        `ADD→SUB is a pure ALU result available after EX, so forwarding supplies ${rB} with 0 stalls.`,
      ],
    );
  }),

  q('a1-1-18', 'A1.1', 'A1.1.1', 'SL', 'nightmare', 4, ['von-neumann', 'bottleneck'], (rng) => {
    const ghz = pick(rng, [3.2, 4.0, 4.8]);
    const ramNs = pick(rng, [60, 70, 80]);
    const cyclesPerRam = Math.round(ghz * ramNs);
    return {
      kind: 'structured',
      prompt: `<p>A CPU runs at <strong>${ghz} GHz</strong>, while main RAM requires <strong>${ramNs} ns</strong> per read (roughly <strong>${cyclesPerRam} clock cycles</strong>). Explain why doubling the clock speed alone will <strong>not</strong> double real-world performance, naming the <strong>von Neumann bottleneck</strong> and describing two architectural mitigations. <em>[4 marks]</em></p>`,
      rubric: [
        {
          point: 'Defines the von Neumann bottleneck: instructions and data share a single bus/path between CPU and main memory.',
          keywords: ['von neumann', 'shared bus', 'same bus', 'single bus', 'bottleneck'],
        },
        {
          point: `Links CPU–RAM speed gap (~${cyclesPerRam} cycles stalled per miss), so faster clock just wastes cycles waiting for memory.`,
          keywords: ['wait', 'stall', 'idle', 'memory wall', 'latency', 'ram'],
        },
        {
          point: 'Mitigation 1: multi-level cache (L1/L2/L3 SRAM) exploiting spatial/temporal locality.',
          keywords: ['cache', 'sram', 'locality'],
        },
        {
          point: 'Mitigation 2: Harvard/split instruction & data caches, wider buses, prefetching, or pipelining.',
          keywords: ['harvard', 'split cache', 'wider bus', 'prefetch', 'pipeline', 'bandwidth'],
        },
      ],
    };
  }),

  q('a1-1-19', 'A1.1', 'A1.1.9', 'SL', 'nightmare', 4, ['cloud', 'architecture', 'evaluation'], (rng) => {
    const org = pick(rng, [
      'a national bank handling regulated customer transactions and legacy mainframes',
      'a biotech startup whose DNA analysis bursts to 500 servers for 2 hours each Friday and sits idle otherwise',
      'a hospital network migrating patient imaging while keeping strict on-site data sovereignty',
    ]);
    return {
      kind: 'structured',
      prompt: `<p>Evaluate the choice of <strong>public cloud vs private cloud vs hybrid cloud</strong> and an appropriate service model (<strong>IaaS / PaaS / SaaS</strong>) for ${org}. Include cost (CapEx vs OpEx), scalability, security/compliance, and vendor lock-in. <em>[4 marks]</em></p>`,
      rubric: [
        {
          point: 'Selects and justifies a fitting deployment model (hybrid, private, or public) tailored to the scenario.',
          keywords: ['hybrid', 'private', 'public'],
        },
        {
          point: 'Selects and justifies a suitable service model (IaaS/PaaS/SaaS) matching control vs management needs.',
          keywords: ['iaas', 'paas', 'saas'],
        },
        {
          point: 'Discusses cost structure (CapEx vs OpEx, pay-as-you-go elasticity) or burst scalability.',
          keywords: ['capex', 'opex', 'pay', 'elastic', 'scal', 'burst', 'cost'],
        },
        {
          point: 'Discusses compliance/data sovereignty/security and vendor lock-in risk.',
          keywords: ['lock-in', 'vendor', 'compliance', 'sovereignty', 'gdpr', 'hipaa', 'security', 'regulat', 'outage'],
        },
      ],
    };
  }),

  q('a1-1-20', 'A1.1', 'A1.1.6', 'HL', 'nightmare', 4, ['pipelining', 'hazards', 'mitigation'], (rng) => {
    const k = pick(rng, [5, 8, 12]);
    return {
      kind: 'structured',
      prompt: `<p>A modern processor designer wants to deepen its instruction pipeline to <strong>${k} stages</strong> to raise clock frequency. Identify and explain the <strong>three classes of pipeline hazards</strong> (structural, data, and control) and evaluate why a deeper pipeline suffers a steeper penalty from mispredicted branches. <em>[4 marks]</em></p>`,
      rubric: [
        {
          point: 'Structural hazard: two instructions need the same hardware resource (e.g. unified memory port) on the same cycle.',
          keywords: ['structural', 'hardware', 'resource', 'same cycle', 'port'],
        },
        {
          point: 'Data hazard: an instruction depends on the result of a previous in-flight instruction (e.g. RAW), mitigated by forwarding/stalling.',
          keywords: ['data hazard', 'raw', 'depend', 'forward', 'bypass'],
        },
        {
          point: 'Control hazard: branch/jump outcome is unknown when fetching the next instruction, mitigated by branch prediction.',
          keywords: ['control hazard', 'branch', 'jump', 'predict'],
        },
        {
          point: 'Deeper pipeline evaluation: more in-flight instructions must be flushed on a misprediction, increasing wasted cycles (and diminishing returns).',
          keywords: ['flush', 'penalt', 'wasted', 'more stage', 'mispredict', 'bubble'],
        },
      ],
    };
  }),

  // =========================================================================
  // SECTION A1.2 — Data Representation & Computer Logic (20 templates: 4/4/4/4/4)
  // All SL: A1.2.1–A1.2.5
  // =========================================================================

  // --- EASY (4) ---
  q('a1-2-01', 'A1.2', 'A1.2.1', 'SL', 'easy', 1, ['binary', 'decimal'], (rng) => {
    const n = randInt(rng, 19, 245);
    const bin = toBin(n, 8);
    return {
      kind: 'short',
      prompt: `<p>Convert the unsigned 8-bit binary number <code>${bin}</code> to <strong>decimal (base 10)</strong>.</p>`,
      placeholder: 'decimal value',
      accepted: [String(n)],
      numeric: { value: n, tolerance: 0 },
      markscheme: [
        `Place values with bit 1: ${[128, 64, 32, 16, 8, 4, 2, 1].filter((_, i) => bin[i] === '1').join(' + ')}.`,
        `Sum = <strong>${n}</strong>.`,
      ],
    };
  }),

  q('a1-2-02', 'A1.2', 'A1.2.1', 'SL', 'easy', 1, ['binary', 'hex'], (rng) => {
    const n = randInt(rng, 26, 250);
    const bin = toBin(n, 8);
    const hex = toHex(n, 2);
    const wrong1 = toHex((n ^ 0x0f) & 0xff, 2);
    const wrong2 = toHex(((n << 4) | (n >> 4)) & 0xff, 2);
    const wrong3 = toHex((n + 16) & 0xff, 2);
    const set = new Set([hex]);
    const dists: string[] = [];
    for (const cand of [wrong1, wrong2, wrong3, toHex((n + 1) & 0xff, 2), toHex((n ^ 0xf0) & 0xff, 2)]) {
      if (!set.has(cand) && dists.length < 3) {
        set.add(cand);
        dists.push(cand);
      }
    }
    return mcq(
      rng,
      `<p>Convert the 8-bit binary value <code>${bin}</code> to <strong>hexadecimal</strong>.</p>`,
      `0x${hex}`,
      [dists[0], dists[1], dists[2]].map((d) => `0x${d}`) as [string, string, string],
      [`Split into nibbles: <code>${bin.slice(0, 4)}</code> = ${hex[0]} and <code>${bin.slice(4)}</code> = ${hex[1]} → <strong>0x${hex}</strong>.`],
    );
  }),

  q('a1-2-03', 'A1.2', 'A1.2.2', 'SL', 'easy', 1, ['bits', 'encoding'], (rng) => {
    const bits = randInt(rng, 5, 10);
    const patterns = Math.pow(2, bits);
    return mcq(
      rng,
      `<p>How many <strong>distinct</strong> bit patterns can be represented using exactly <strong>${bits} bits</strong>?</p>`,
      String(patterns),
      [String(patterns / 2), String(bits * 2), String(patterns * 2)],
      [`With n bits there are 2^n distinct patterns: 2^${bits} = <strong>${patterns}</strong>.`],
    );
  }),

  q('a1-2-04', 'A1.2', 'A1.2.3', 'SL', 'easy', 1, ['gates', 'logic'], (rng) => {
    const a = randInt(rng, 0, 1);
    const b = randInt(rng, 0, 1);
    const gates: Array<{ name: string; fn: (x: number, y: number) => number; note: string }> = [
      { name: 'AND', fn: (x, y) => x & y, note: '1 only when both inputs are 1' },
      { name: 'OR', fn: (x, y) => x | y, note: '1 when at least one input is 1' },
      { name: 'NAND', fn: (x, y) => 1 - (x & y), note: '0 only when both inputs are 1' },
      { name: 'NOR', fn: (x, y) => 1 - (x | y), note: '1 only when both inputs are 0' },
      { name: 'XOR', fn: (x, y) => x ^ y, note: '1 when inputs differ' },
      { name: 'XNOR', fn: (x, y) => 1 - (x ^ y), note: '1 when inputs are equal' },
    ];
    const g = pick(rng, gates);
    const out = g.fn(a, b);
    return mcq(
      rng,
      `<p>What is the output of a 2-input <strong>${g.name}</strong> gate when <code>A = ${a}</code> and <code>B = ${b}</code>?</p>`,
      String(out),
      [String(1 - out), 'Undefined (floating)', 'Depends on clock edge'],
      [`${g.name} outputs ${g.note}. For A=${a}, B=${b}, output = <strong>${out}</strong>.`],
    );
  }),

  // --- MEDIUM (4) ---
  q('a1-2-05', 'A1.2', 'A1.2.1', 'SL', 'medium', 2, ['hex', 'decimal'], (rng) => {
    const n = randInt(rng, 170, 3800);
    const hex = n.toString(16).toUpperCase();
    return {
      kind: 'short',
      prompt: `<p>Convert the hexadecimal number <code>0x${hex}</code> to <strong>decimal (base 10)</strong>.</p>`,
      placeholder: 'decimal value',
      accepted: [String(n), fmtNum(n)],
      numeric: { value: n, tolerance: 0 },
      markscheme: [
        `Expand base-16 digits: ${hex
          .split('')
          .map((ch, i) => `${parseInt(ch, 16)}×16^${hex.length - 1 - i}`)
          .join(' + ')}.`,
        `Total = <strong>${n}</strong>.`,
      ],
    };
  }),

  q('a1-2-06', 'A1.2', 'A1.2.1', 'SL', 'medium', 2, ['twos-complement', 'signed'], (rng) => {
    const val = randInt(rng, -118, -7);
    const byte = (val + 256) & 0xff;
    const bin = toBin(byte, 8);
    return {
      kind: 'short',
      prompt: `<p>The 8-bit pattern <code>${bin}</code> represents a signed integer in <strong>two’s complement</strong>. What is its decimal value?</p>`,
      placeholder: 'e.g. -42',
      accepted: [String(val)],
      numeric: { value: val, tolerance: 0 },
      markscheme: [
        `MSB is 1, so the value is negative.`,
        `Signed formula: −128 + ${byte - 128} = <strong>${val}</strong> (equivalently invert bits + 1 = ${Math.abs(val)}, then negate).`,
      ],
    };
  }),

  q('a1-2-07', 'A1.2', 'A1.2.2', 'SL', 'medium', 1, ['ascii', 'unicode', 'encoding'], (rng) => {
    const code = randInt(rng, 65, 90);
    const ch = String.fromCharCode(code);
    const bin = toBin(code, 8);
    return mcq(
      rng,
      `<p>The byte <code>${bin}</code> is stored in memory. In ASCII it represents the character <code>${ch}</code>; as an unsigned integer it represents <strong>${code}</strong>. What determines which meaning the CPU gives it?</p>`,
      'The context and instructions of the program interpreting that memory address',
      [
        'A hidden 9th metadata tag bit attached to every byte in DRAM',
        'Whether the byte is stored in odd or even physical RAM chips',
        'The monitor refresh rate when reading the file',
      ],
      [`Bit patterns carry no inherent type; context/encoding rules determine whether <code>${bin}</code> is read as '${ch}', ${code}, a colour channel, or an opcode.`],
    );
  }),

  q('a1-2-08', 'A1.2', 'A1.2.4', 'SL', 'medium', 1, ['truth-table', 'boolean'], (rng) => {
    const specs: Array<{ name: string; vals: [number, number, number, number] }> = [
      { name: 'A NAND B', vals: [1, 1, 1, 0] },
      { name: 'A NOR B', vals: [1, 0, 0, 0] },
      { name: 'A XOR B', vals: [0, 1, 1, 0] },
      { name: 'A XNOR B', vals: [1, 0, 0, 1] },
      { name: 'A AND (NOT B)', vals: [0, 0, 1, 0] },
      { name: '(NOT A) OR B', vals: [1, 1, 0, 1] },
    ];
    const target = pick(rng, specs);
    const wrong = specs.filter((s) => s.name !== target.name).slice(0, 3).map((s) => s.name);
    const table = `A B | Q\n0 0 | ${target.vals[0]}\n0 1 | ${target.vals[1]}\n1 0 | ${target.vals[2]}\n1 1 | ${target.vals[3]}`;
    return mcq(
      rng,
      `<p>Which Boolean expression matches the truth table below?</p>${codeBlock(table)}`,
      target.name,
      wrong as [string, string, string],
      [`Checking all 4 rows (00, 01, 10, 11) gives [${target.vals.join(', ')}], which matches <strong>${target.name}</strong>.`],
    );
  }),

  // --- HARD (4) ---
  q('a1-2-09', 'A1.2', 'A1.2.1', 'SL', 'hard', 2, ['twos-complement', 'arithmetic'], (rng) => {
    const a = randInt(rng, 25, 95);
    const b = randInt(rng, -110, -20);
    const res = a + b;
    const resByte = (res + 256) & 0xff;
    const bin = toBin(resByte, 8);
    return {
      kind: 'short',
      prompt: `<p>Compute <code>${toBin((a + 256) & 0xff, 8)} + ${toBin((b + 256) & 0xff, 8)}</code> in <strong>8-bit two’s complement</strong>. Enter the resulting 8-bit binary pattern (discard any carry out of the MSB).</p>`,
      placeholder: '8-bit binary',
      accepted: [bin, `${bin.slice(0, 4)} ${bin.slice(4)}`],
      markscheme: [
        `Decimal check: (${a}) + (${b}) = ${res} (fits in [−128, +127], so no overflow).`,
        `8-bit two’s complement of ${res} = <strong>${bin}</strong>.`,
      ],
    };
  }),

  q('a1-2-10', 'A1.2', 'A1.2.2', 'SL', 'hard', 2, ['media', 'bitrate'], (rng) => {
    const fps = pick(rng, [24, 25, 30, 60]);
    const w = pick(rng, [320, 640, 1280]);
    const h = pick(rng, [240, 360, 720]);
    const bpp = pick(rng, [8, 16, 24]);
    const secs = pick(rng, [2, 5, 10]);
    const bytes = (w * h * bpp * fps * secs) / 8;
    const mb = bytes / 1_000_000;
    const rounded = Math.round(mb * 100) / 100;
    return {
      kind: 'short',
      prompt: `<p>Calculate the <strong>uncompressed</strong> file size of a silent video clip: <strong>${w} × ${h}</strong> pixels, <strong>${bpp}-bit</strong> colour depth, <strong>${fps} fps</strong>, lasting <strong>${secs} seconds</strong>. Give your answer in <strong>MB</strong> (decimal: 1 MB = 1,000,000 bytes).</p>`,
      placeholder: `e.g. ${rounded}`,
      unitLabel: 'MB',
      accepted: [String(rounded), mb.toFixed(1), mb.toFixed(2)],
      numeric: { value: rounded, tolerance: 0.1 },
      markscheme: [
        `Per frame = (${w} × ${h} × ${bpp}) / 8 = ${fmtNum((w * h * bpp) / 8)} B.`,
        `Total frames = ${fps} × ${secs} = ${fps * secs}.`,
        `Total = ${fmtNum(bytes)} B = <strong>${rounded} MB</strong>.`,
      ],
    };
  }),

  q('a1-2-11', 'A1.2', 'A1.2.4', 'SL', 'hard', 2, ['boolean', 'evaluation'], (rng) => {
    const A = randInt(rng, 0, 1);
    const B = randInt(rng, 0, 1);
    const C = randInt(rng, 0, 1);
    const variant = pick(rng, [
      { expr: 'Q = (A AND (NOT B)) OR (B XOR C)', out: (A & (1 - B)) | (B ^ C) },
      { expr: 'Q = NOT((A OR B) AND C)', out: 1 - ((A | B) & C) },
      { expr: 'Q = (A XOR B) AND (NOT C)', out: (A ^ B) & (1 - C) },
      { expr: 'Q = (NOT A AND C) OR (A AND B)', out: ((1 - A) & C) | (A & B) },
    ]);
    return mcq(
      rng,
      `<p>Evaluate the Boolean expression below when <code>A = ${A}</code>, <code>B = ${B}</code>, <code>C = ${C}</code>:</p>${codeBlock(variant.expr)}`,
      String(variant.out),
      [String(1 - variant.out), '2', 'Cannot be determined without C = 1'],
      [`Substitute A=${A}, B=${B}, C=${C} into <code>${variant.expr}</code> → <strong>${variant.out}</strong>.`],
    );
  }),

  q('a1-2-12', 'A1.2', 'A1.2.5', 'SL', 'hard', 4, ['adder', 'gates', 'alu'], (rng) => {
    const kind = pick(rng, ['half adder', 'full adder']);
    return {
      kind: 'structured',
      prompt: `<p>Explain how a <strong>${kind}</strong> adds binary digits using logic gates, stating its inputs, outputs, and exact gate equations. ${kind === 'full adder' ? 'Explain why it is needed to chain into a multi-bit ripple-carry adder.' : 'Explain one limitation that prevents chaining half adders alone.'} <em>[4 marks]</em></p>`,
      rubric: [
        {
          point: kind === 'half adder' ? 'Inputs A, B; outputs Sum (S) and Carry (C).' : 'Inputs A, B, Carry-in (Cin); outputs Sum (S) and Carry-out (Cout).',
          keywords: kind === 'half adder' ? ['sum', 'carry'] : ['cin', 'carry-in', 'carry in', 'sum', 'cout', 'carry-out', 'carry out'],
        },
        {
          point: kind === 'half adder' ? 'Sum equation: S = A XOR B.' : 'Sum equation: S = A XOR B XOR Cin.',
          keywords: ['xor'],
        },
        {
          point: kind === 'half adder' ? 'Carry equation: C = A AND B.' : 'Carry equation: Cout = (A AND B) OR (Cin AND (A XOR B)).',
          keywords: ['and', 'or'],
        },
        {
          point: kind === 'half adder' ? 'Limitation: has no carry-in input, so cannot accept carry from a previous bit.' : 'Chaining: Cout of bit i feeds into Cin of bit i+1 (ripple-carry).',
          keywords: kind === 'half adder' ? ['carry-in', 'carry in', 'previous'] : ['ripple', 'chain', 'next bit', 'previous'],
        },
      ],
    };
  }),

  // --- BRUTAL (4) ---
  q('a1-2-13', 'A1.2', 'A1.2.5', 'SL', 'brutal', 3, ['adder', '4-bit', 'carry'], (rng) => {
    const a = randInt(rng, 5, 15);
    const b = randInt(rng, 5, 15);
    const cin = randInt(rng, 0, 1);
    const total = a + b + cin;
    const sum4 = total & 0x0f;
    const cout = (total >> 4) & 1;
    const full5 = `${cout}${toBin(sum4, 4)}`;
    return {
      kind: 'short',
      prompt: `<p>A 4-bit ripple-carry adder receives <code>A = ${toBin(a, 4)}</code>, <code>B = ${toBin(b, 4)}</code>, and <code>C<sub>in</sub> = ${cin}</code>. Give the <strong>5-bit combined result</strong> formatted as <code>C<sub>out</sub>S<sub>3</sub>S<sub>2</sub>S<sub>1</sub>S<sub>0</sub></code> (no spaces).</p>`,
      placeholder: '5-bit binary',
      accepted: [full5, `${cout} ${toBin(sum4, 4)}`],
      markscheme: [
        `Decimal check: A = ${a}, B = ${b}, Cin = ${cin} → Total = ${total}.`,
        `4-bit sum S = ${toBin(sum4, 4)} (${sum4}), Carry-out Cout = ${cout}.`,
        `Combined 5-bit output: <strong>${full5}</strong>.`,
      ],
    };
  }),

  q('a1-2-14', 'A1.2', 'A1.2.4', 'SL', 'brutal', 2, ['boolean', 'demorgan'], (rng) => {
    const item = pick(rng, [
      {
        expr: 'NOT(A AND (NOT B))',
        right: '(NOT A) OR B',
        wrong: ['(NOT A) AND B', 'A OR (NOT B)', '(NOT A) AND (NOT B)'],
        why: 'By De Morgan: ¬(A · ¬B) = ¬A + ¬¬B = ¬A + B.',
      },
      {
        expr: 'NOT((NOT A) OR B)',
        right: 'A AND (NOT B)',
        wrong: ['A OR (NOT B)', '(NOT A) AND B', 'A AND B'],
        why: 'By De Morgan: ¬(¬A + B) = ¬¬A · ¬B = A · ¬B.',
      },
      {
        expr: 'A OR (A AND B)',
        right: 'A',
        wrong: ['A AND B', 'B', 'A OR B'],
        why: 'By the absorption law: A + AB = A(1 + B) = A.',
      },
      {
        expr: '(A AND B) OR (A AND (NOT B))',
        right: 'A',
        wrong: ['B', 'A OR B', 'NOT B'],
        why: 'Factor A: A(B + ¬B) = A · 1 = A.',
      },
    ]);
    return mcq(
      rng,
      `<p>Which expression is logically <strong>equivalent</strong> to <code>${item.expr}</code>?</p>`,
      item.right,
      item.wrong as [string, string, string],
      [item.why],
    );
  }),

  q('a1-2-15', 'A1.2', 'A1.2.2', 'SL', 'brutal', 2, ['media', 'quantization'], (rng) => {
    const bitsOld = pick(rng, [8, 12, 16]);
    const extra = pick(rng, [2, 3, 4]);
    const bitsNew = bitsOld + extra;
    const factor = Math.pow(2, extra);
    return mcq(
      rng,
      `<p>An engineer upgrades an audio ADC’s bit depth from <strong>${bitsOld} bits</strong> to <strong>${bitsNew} bits</strong> while keeping the sample rate and duration constant. How does the number of discrete amplitude levels change?</p>`,
      `It multiplies by ${factor} (while file size increases by ${Math.round((extra / bitsOld) * 100)}%)`,
      [
        `It multiplies by ${extra} (while file size increases by ${factor}×)`,
        `It stays unchanged, only the maximum representable frequency increases`,
        `It doubles regardless of how many bits were added`,
      ],
      [`Each extra bit doubles amplitude resolution: 2^${bitsNew} / 2^${bitsOld} = 2^${extra} = ${factor}× levels. Storage grows linearly by ${extra}/${bitsOld}.`],
    );
  }),

  q('a1-2-16', 'A1.2', 'A1.2.3', 'SL', 'brutal', 4, ['nand', 'universality'], (rng) => {
    const target = pick(rng, ['NOT', 'AND', 'OR']);
    return {
      kind: 'structured',
      prompt: `<p>Explain what it means for the <strong>NAND gate</strong> to be <em>functionally complete (universal)</em>, and show how to construct a <strong>${target}</strong> gate using <strong>only NAND gates</strong> (state gate count and exact connections). <em>[4 marks]</em></p>`,
      rubric: [
        {
          point: 'Defines functional completeness: any Boolean function/logic circuit can be built from NAND gates alone.',
          keywords: ['any boolean', 'any circuit', 'every gate', 'all other gate', 'universal'],
        },
        {
          point:
            target === 'NOT'
              ? 'Uses 1 NAND gate with both inputs tied together: A NAND A = NOT A.'
              : target === 'AND'
                ? 'Uses 2 NAND gates: invert the output of A NAND B by passing it into both inputs of a second NAND.'
                : 'Uses 3 NAND gates: invert A and B individually (De Morgan), then NAND the two inverted signals.',
          keywords:
            target === 'NOT'
              ? ['1', 'one', 'tie', 'both input', 'a nand a']
              : target === 'AND'
                ? ['2', 'two', 'invert', 'not']
                : ['3', 'three', 'de morgan', 'invert'],
        },
        {
          point: 'Gives correct Boolean equation verifying equivalence.',
          keywords: ['nand', 'not', '=', '¬'],
        },
        {
          point: 'States a practical manufacturing benefit (single gate type simplifies fabrication/inventory).',
          keywords: ['manufactur', 'fabricat', 'cheap', 'single', 'standard', 'transistor', 'cost'],
        },
      ],
    };
  }),

  // --- NIGHTMARE (4) ---
  q('a1-2-17', 'A1.2', 'A1.2.4', 'SL', 'nightmare', 2, ['kmap', 'simplification'], (rng) => {
    const cases = [
      {
        grid: `      BC: 00  01  11  10\nA = 0  :   1   1   0   0\nA = 1  :   1   1   0   0`,
        right: 'NOT B',
        wrong: ['NOT C', 'A AND (NOT B)', 'NOT A'],
      },
      {
        grid: `      BC: 00  01  11  10\nA = 0  :   0   0   1   1\nA = 1  :   0   0   1   1`,
        right: 'B',
        wrong: ['C', 'B AND C', 'A OR B'],
      },
      {
        grid: `      BC: 00  01  11  10\nA = 0  :   1   0   0   1\nA = 1  :   1   0   0   1`,
        right: 'NOT C',
        wrong: ['NOT B', 'A XOR C', '(NOT B) AND (NOT C)'],
      },
      {
        grid: `      BC: 00  01  11  10\nA = 0  :   0   0   0   0\nA = 1  :   1   1   1   1`,
        right: 'A',
        wrong: ['A AND B', 'A OR C', 'B OR C'],
      },
      {
        grid: `      BC: 00  01  11  10\nA = 0  :   0   1   1   0\nA = 1  :   1   1   1   1`,
        right: 'A OR C',
        wrong: ['A AND C', 'B OR C', 'A OR B'],
      },
    ];
    const c = pick(rng, cases);
    return mcq(
      rng,
      `<p>Simplify the 3-variable <strong>Karnaugh map</strong> below (columns in Gray code order <code>00, 01, 11, 10</code>) to its minimal Sum-of-Products expression:</p>${codeBlock(c.grid)}`,
      c.right,
      c.wrong as [string, string, string],
      [`Grouping the largest power-of-2 rectangles (including wrap-around between 00 and 10) simplifies to <strong>${c.right}</strong>.`],
    );
  }),

  q('a1-2-18', 'A1.2', 'A1.2.1', 'SL', 'nightmare', 2, ['twos-complement', 'overflow'], (rng) => {
    const a = randInt(rng, 70, 120);
    const b = randInt(rng, Math.max(20, 128 - a), 120);
    const raw = (a + b) & 0xff;
    const interpreted = toSigned8(raw);
    return mcq(
      rng,
      `<p>Two 8-bit <strong>signed two’s complement</strong> numbers <code>${toBin(a, 8)}</code> (+${a}) and <code>${toBin(b, 8)}</code> (+${b}) are added. The hardware produces <code>${toBin(raw, 8)}</code>. Which statement is true?</p>`,
      `Signed overflow occurred: the result wraps to ${interpreted} because two positives yielded a negative sign bit`,
      [
        `No overflow occurred because the carry out of the MSB is 0`,
        `No overflow occurred; the correct signed result is +${a + b} in 8 bits`,
        `Underflow occurred because the result exceeded −128`,
      ],
      [
        `True sum is +${a + b} > +127 (max 8-bit signed value). Result bit pattern <code>${toBin(raw, 8)}</code> reads as ${interpreted}. Overflow is detected when carry-into-MSB ≠ carry-out-of-MSB (or two same-sign operands yield opposite sign).`,
      ],
    );
  }),

  q('a1-2-19', 'A1.2', 'A1.2.5', 'SL', 'nightmare', 4, ['logic-design', 'simplification'], (rng) => {
    const domain = pick(rng, ['reactor coolant alarm', 'greenhouse ventilation fan', 'aircraft landing-gear warning']);
    return {
      kind: 'structured',
      prompt: `<p>A <strong>${domain}</strong> triggers output <code>Q = 1</code> when <code>(A AND B) OR (A AND (NOT B) AND C) OR (A AND B AND C)</code>. Simplify the Boolean expression to its minimal form, state the reduced gate count vs the original, and explain two hardware benefits of simplifying logic circuits before mass production. <em>[4 marks]</em></p>`,
      rubric: [
        {
          point: 'Correctly simplifies to A AND (B OR C) (or AB + AC).',
          keywords: ['a and (b or c)', 'a(b+c)', 'ab + ac', 'a·(b+c)', '(a and b) or (a and c)', 'a and b or a and c'],
        },
        {
          point: 'Shows algebraic/K-map absorption step correctly.',
          keywords: ['factor', 'absorb', 'absorption', 'k-map', 'karnaugh', 'c +', '1 +'],
        },
        {
          point: 'Quantifies fewer gates required (down from 6+ gates to 2 gates).',
          keywords: ['2 gate', 'two gate', 'fewer gate', 'less gate', 'reduc'],
        },
        {
          point: 'States two hardware benefits: lower propagation delay, lower power/heat, smaller silicon area, or lower cost.',
          keywords: ['delay', 'faster', 'power', 'heat', 'cost', 'area', 'transistor', 'silicon'],
        },
      ],
    };
  }),

  q('a1-2-20', 'A1.2', 'A1.2.2', 'SL', 'nightmare', 4, ['audio', 'nyquist', 'aliasing'], (rng) => {
    const maxFreq = pick(rng, [8, 12, 16, 20]);
    const nyquist = maxFreq * 2;
    const badRate = maxFreq + 4;
    return {
      kind: 'structured',
      prompt: `<p>A recording captures acoustic frequencies up to <strong>${maxFreq} kHz</strong>. State the <strong>minimum sample rate</strong> required by the Nyquist–Shannon theorem, explain what happens if the ADC samples at only <strong>${badRate} kHz</strong>, and explain the distinct effect of reducing bit depth from 24 bits to 8 bits. <em>[4 marks]</em></p>`,
      rubric: [
        {
          point: `Correct minimum Nyquist rate: ${nyquist} kHz (2 × ${maxFreq} kHz).`,
          keywords: [String(nyquist), 'twice', '2 ×', '2*'],
        },
        {
          point: 'Identifies aliasing when sampling below Nyquist (high frequencies fold back as false lower frequencies).',
          keywords: ['alias', 'false', 'fold', 'distort'],
        },
        {
          point: 'Mentions anti-aliasing low-pass filter before sampling (optional bonus coverage).',
          keywords: ['low-pass', 'filter', 'nyquist', 'reconstruct', 'sample rate'],
        },
        {
          point: 'Explains reduced bit depth increases quantization error / noise floor and shrinks dynamic range.',
          keywords: ['quantiz', 'noise', 'dynamic range', 'rounding', 'step'],
        },
      ],
    };
  }),

  // =========================================================================
  // SECTION A1.3 — Operating Systems & Control Systems (20 templates: 4/4/4/4/4)
  // HL: A1.3.5, A1.3.6, A1.3.7 | SL: A1.3.1–A1.3.4
  // =========================================================================

  // --- EASY (4) ---
  q('a1-3-01', 'A1.3', 'A1.3.1', 'SL', 'easy', 1, ['os', 'abstraction'], (rng) => {
    return mcq(
      rng,
      `<p>Which statement best describes the operating system’s role of <strong>hardware abstraction</strong>?</p>`,
      'Providing a consistent software interface (APIs/system calls) that hides low-level device differences from applications',
      [
        'Physically removing cache memory from the motherboard to simplify software',
        'Compiling every user application into raw BIOS firmware',
        'Preventing users from ever creating more than one file per folder',
      ],
      ['Abstraction lets programs call e.g. open()/read() without knowing SSD vs HDD controller details.'],
    );
  }),

  q('a1-3-02', 'A1.3', 'A1.3.2', 'SL', 'easy', 1, ['os', 'functions'], (rng) => {
    const item = pick(rng, [
      {
        desc: 'allocating RAM regions, isolating processes from each other, and handling virtual memory/paging',
        right: 'Memory management',
        wrong: ['File system management', 'Peripheral spooling', 'Power management'],
      },
      {
        desc: 'translating generic OS I/O calls into vendor-specific commands for a GPU, printer, or Wi-Fi card',
        right: 'Device driver management',
        wrong: ['CPU scheduling', 'User authentication', 'Virtual paging'],
      },
      {
        desc: 'deciding which ready process receives the CPU next and for how long',
        right: 'Process scheduling',
        wrong: ['File compression', 'Interrupt vectoring', 'Access control lists'],
      },
    ]);
    return mcq(
      rng,
      `<p>Which OS function is responsible for ${item.desc}?</p>`,
      item.right,
      item.wrong as [string, string, string],
      [`<strong>${item.right}</strong> handles this responsibility inside the OS.`],
    );
  }),

  q('a1-3-03', 'A1.3', 'A1.3.4', 'SL', 'easy', 1, ['polling', 'interrupts'], (rng) => {
    return mcq(
      rng,
      `<p>Which statement accurately contrasts <strong>polling</strong> with <strong>interrupt-driven I/O</strong>?</p>`,
      'Polling repeatedly checks a device status flag, whereas an interrupt lets the device notify the CPU only when it needs service',
      [
        'Polling only works on SSDs, whereas interrupts only work on keyboards',
        'Interrupts waste more CPU time when a device is idle than continuous polling',
        'Polling pauses the entire motherboard clock until a key is pressed',
      ],
      ['Interrupts avoid busy-waiting by allowing the CPU to run useful work until a device raises an IRQ line.'],
    );
  }),

  q('a1-3-04', 'A1.3', 'A1.3.6', 'HL', 'easy', 1, ['control', 'open-closed-loop'], (rng) => {
    const item = pick(rng, [
      {
        sys: 'a basic toaster that runs a heating element for a fixed 90 seconds without measuring bread colour',
        right: 'Open-loop control system',
        wrong: ['Closed-loop control system', 'Distributed consensus system', 'Real-time feedback loop'],
      },
      {
        sys: 'a room thermostat that measures air temperature continuously and switches the heater off once the setpoint is reached',
        right: 'Closed-loop control system',
        wrong: ['Open-loop control system', 'Batch processing system', 'Static lookup system'],
      },
      {
        sys: 'a car cruise-control unit comparing actual wheel speed against the target speed to adjust throttle automatically',
        right: 'Closed-loop control system',
        wrong: ['Open-loop control system', 'Non-feedback timer', 'Manual override switch'],
      },
    ]);
    return mcq(
      rng,
      `<p>Classify ${item.sys}.</p>`,
      item.right,
      item.wrong as [string, string, string],
      ['Closed-loop systems use sensor feedback to compare output against a setpoint; open-loop systems do not.'],
    );
  }),

  // --- MEDIUM (4) ---
  q('a1-3-05', 'A1.3', 'A1.3.3', 'SL', 'medium', 1, ['scheduling', 'algorithms'], (rng) => {
    const item = pick(rng, [
      {
        desc: 'suffers from the <em>convoy effect</em> when one long CPU-bound job blocks many short jobs behind it',
        right: 'First-Come, First-Served (FCFS)',
        wrong: ['Shortest Job First (SJF)', 'Round Robin (RR)', 'Multi-level feedback queue'],
      },
      {
        desc: 'provably minimizes average waiting time for a known batch of jobs, but can starve long jobs',
        right: 'Shortest Job First (SJF)',
        wrong: ['First-Come, First-Served (FCFS)', 'Round Robin (RR)', 'Random selection'],
      },
      {
        desc: 'gives every ready process a fixed time slice (quantum) in cyclic order for responsive multitasking',
        right: 'Round Robin (RR)',
        wrong: ['First-Come, First-Served (FCFS)', 'Shortest Job First (SJF)', 'Non-preemptive priority'],
      },
    ]);
    return mcq(
      rng,
      `<p>Which CPU scheduling algorithm ${item.desc}?</p>`,
      item.right,
      item.wrong as [string, string, string],
      [`<strong>${item.right}</strong> exhibits this property.`],
    );
  }),

  q('a1-3-06', 'A1.3', 'A1.3.4', 'SL', 'medium', 2, ['polling', 'overhead'], (rng) => {
    const pollHz = pick(rng, [500, 1000, 2000, 5000]);
    const cycles = pick(rng, [200, 400, 500, 1000]);
    const cpuMHz = pick(rng, [10, 20, 40, 50]);
    const pct = Math.round(((pollHz * cycles) / (cpuMHz * 1_000_000)) * 10000) / 100;
    return {
      kind: 'short',
      prompt: `<p>A microcontroller runs at <strong>${cpuMHz} MHz</strong> (${fmtNum(cpuMHz * 1_000_000)} cycles/s) and polls a sensor <strong>${fmtNum(pollHz)} times per second</strong>. Each poll consumes <strong>${cycles} CPU cycles</strong>. What <strong>percentage (%)</strong> of total CPU capacity is spent polling?</p>`,
      placeholder: `e.g. ${pct}`,
      unitLabel: '%',
      accepted: [String(pct), `${pct}%`],
      numeric: { value: pct, tolerance: 0.05 },
      markscheme: [
        `Polling cycles/s = ${pollHz} × ${cycles} = ${fmtNum(pollHz * cycles)}.`,
        `Overhead = (${fmtNum(pollHz * cycles)} / ${fmtNum(cpuMHz * 1_000_000)}) × 100 = <strong>${pct}%</strong>.`,
      ],
    };
  }),

  q('a1-3-07', 'A1.3', 'A1.3.7', 'HL', 'medium', 1, ['control', 'adc', 'dac', 'actuator'], (rng) => {
    const item = pick(rng, [
      {
        role: 'converts a continuous analogue voltage from a temperature sensor into a binary value for the processor',
        right: 'Analogue-to-Digital Converter (ADC)',
        wrong: ['Digital-to-Analogue Converter (DAC)', 'Actuator', 'Transducer heater'],
      },
      {
        role: 'receives a digital control command and physically turns a valve, moves a motor, or switches a relay',
        right: 'Actuator',
        wrong: ['Sensor', 'ADC', 'Feedback comparator'],
      },
      {
        role: 'converts a processor’s digital control number into a varying analogue voltage to drive a variable-speed fan',
        right: 'Digital-to-Analogue Converter (DAC)',
        wrong: ['Analogue-to-Digital Converter (ADC)', 'Thermistor', 'Hall-effect sensor'],
      },
    ]);
    return mcq(
      rng,
      `<p>In a computerised control system, which component ${item.role}?</p>`,
      item.right,
      item.wrong as [string, string, string],
      [`The <strong>${item.right}</strong> performs this role in the sense → convert → decide → act loop.`],
    );
  }),

  q('a1-3-08', 'A1.3', 'A1.3.5', 'HL', 'medium', 1, ['multitasking', 'context-switch'], (rng) => {
    return mcq(
      rng,
      `<p>During a <strong>context switch</strong> between Process A and Process B on a single core, what must the OS save inside Process A’s Process Control Block (PCB)?</p>`,
      'CPU register values, program counter (PC), stack pointer, and process state',
      [
        'Every file currently saved on the SSD',
        'A duplicate copy of the entire operating system kernel',
        'All packets currently waiting inside the home router',
      ],
      ['Saving PC, registers, and state lets the OS later resume Process A at the exact instruction where it paused.'],
    );
  }),

  // --- HARD (4) ---
  q('a1-3-09', 'A1.3', 'A1.3.3', 'SL', 'hard', 3, ['scheduling', 'fcfs', 'sjf'], (rng) => {
    const algo = pick(rng, ['FCFS', 'SJF']);
    const procs: RrProc[] = [
      { name: 'P1', arrival: 0, burst: randInt(rng, 4, 10) },
      { name: 'P2', arrival: 0, burst: randInt(rng, 2, 7) },
      { name: 'P3', arrival: 0, burst: randInt(rng, 3, 9) },
      { name: 'P4', arrival: 0, burst: randInt(rng, 1, 6) },
    ];
    const res = algo === 'FCFS' ? solveFcfs(procs) : solveSjfNonPreemptive(procs);
    const avg = Math.round(res.avgWait * 100) / 100;
    const table = procs.map((p) => `${p.name} | arrival ${p.arrival} | burst ${p.burst} ms`).join('\n');
    return {
      kind: 'short',
      prompt: `<p>Four processes all arrive at <code>t = 0</code>. Calculate the <strong>average waiting time (ms)</strong> using non-preemptive <strong>${algo}</strong> scheduling (round to 2 decimal places if needed).</p>${codeBlock(table)}`,
      placeholder: `e.g. ${avg}`,
      unitLabel: 'ms',
      accepted: [String(avg), avg.toFixed(2), avg.toFixed(1)],
      numeric: { value: avg, tolerance: 0.05 },
      markscheme: [...res.lines, `Average waiting time = <strong>${avg} ms</strong>.`],
    };
  }),

  q('a1-3-10', 'A1.3', 'A1.3.4', 'SL', 'hard', 3, ['polling', 'interrupts', 'calculation'], (rng) => {
    const pollHz = pick(rng, [1000, 2000, 4000]);
    const pollCycles = pick(rng, [40, 50, 80]);
    const eventHz = pick(rng, [10, 20, 40]);
    const isrCycles = pick(rng, [300, 400, 500]);
    const pCost = pollHz * pollCycles;
    const iCost = eventHz * isrCycles;
    const diff = pCost - iCost;
    return {
      kind: 'short',
      prompt: `<p>A device generates an event <strong>${eventHz} times/s</strong>. Handling it via an interrupt takes <strong>${isrCycles} cycles</strong> per event. Polling instead checks the device <strong>${fmtNum(pollHz)} times/s</strong> at <strong>${pollCycles} cycles</strong> per check. How many CPU cycles <strong>per second</strong> are saved by using interrupts instead of polling?</p>`,
      placeholder: 'cycles/s saved',
      unitLabel: 'cycles/s',
      accepted: [String(diff), fmtNum(diff)],
      numeric: { value: diff, tolerance: 0 },
      markscheme: [
        `Polling cost = ${pollHz} × ${pollCycles} = ${fmtNum(pCost)} cycles/s.`,
        `Interrupt cost = ${eventHz} × ${isrCycles} = ${fmtNum(iCost)} cycles/s.`,
        `Saved = ${fmtNum(pCost)} − ${fmtNum(iCost)} = <strong>${fmtNum(diff)} cycles/s</strong>.`,
      ],
    };
  }),

  q('a1-3-11', 'A1.3', 'A1.3.5', 'HL', 'hard', 4, ['multitasking', 'quantum', 'overhead'], (rng) => {
    const qSmall = pick(rng, [1, 2]);
    const sw = pick(rng, [0.5, 1]);
    return {
      kind: 'structured',
      prompt: `<p>An operating system lowers its Round Robin time quantum from 20 ms to <strong>${qSmall} ms</strong> while each context switch takes <strong>${sw} ms</strong>. Explain what happens during a context switch and evaluate the trade-off between interactivity and CPU throughput. <em>[4 marks]</em></p>`,
      rubric: [
        {
          point: 'Context switch saves/restores PCB (registers, PC, stack pointer, memory mappings).',
          keywords: ['pcb', 'register', 'program counter', 'pc', 'save', 'restore', 'state'],
        },
        {
          point: 'Cache/TLB pollution: newly scheduled process suffers cold cache misses.',
          keywords: ['cache', 'tlb', 'cold', 'miss', 'flush'],
        },
        {
          point: 'Smaller quantum improves interactivity/response time for short or UI tasks.',
          keywords: ['respons', 'interactiv', 'fair', 'latency', 'short'],
        },
        {
          point: `Large fraction of CPU time (${Math.round((sw / (qSmall + sw)) * 100)}%) is wasted on switching overhead, lowering throughput.`,
          keywords: ['overhead', 'throughput', 'waste', 'percent', 'utiliz', 'efficien'],
        },
      ],
    };
  }),

  q('a1-3-12', 'A1.3', 'A1.3.6', 'HL', 'hard', 4, ['control', 'feedback', 'evaluation'], (rng) => {
    const sys = pick(rng, ['automated greenhouse irrigation', 'microwave oven', 'traffic light junction']);
    return {
      kind: 'structured',
      prompt: `<p>Compare an <strong>open-loop</strong> and a <strong>closed-loop</strong> design for a <strong>${sys}</strong>. Give one concrete disturbance the open-loop system fails to handle and explain how adding feedback fixes it, plus one disadvantage of the closed-loop design. <em>[4 marks]</em></p>`,
      rubric: [
        {
          point: 'Defines open-loop operation (fixed timer/schedule, no measurement of output).',
          keywords: ['open-loop', 'open loop', 'timer', 'fixed', 'no feedback', 'without feedback'],
        },
        {
          point: 'Identifies a realistic disturbance (e.g., sudden rain/heatwave, frozen food, rush-hour queue).',
          keywords: ['weather', 'rain', 'temp', 'heat', 'cold', 'frozen', 'traffic', 'queue', 'disturb', 'external', 'change'],
        },
        {
          point: 'Explains closed-loop feedback comparing sensor measurement to target/setpoint and adjusting actuator.',
          keywords: ['sensor', 'feedback', 'setpoint', 'target', 'compare', 'adjust', 'actuator'],
        },
        {
          point: 'Gives one disadvantage of closed-loop (higher cost, calibration, sensor failure, oscillation/complexity).',
          keywords: ['cost', 'expensive', 'complex', 'fail', 'sensor', 'oscillat', 'calibrat', 'maint'],
        },
      ],
    };
  }),

  // --- BRUTAL (4) ---
  q('a1-3-13', 'A1.3', 'A1.3.3', 'SL', 'brutal', 3, ['scheduling', 'round-robin'], (rng) => {
    const quantum = pick(rng, [2, 3, 4]);
    const procs: RrProc[] = [
      { name: 'P1', arrival: 0, burst: randInt(rng, 4, 8) },
      { name: 'P2', arrival: 0, burst: randInt(rng, 2, 7) },
      { name: 'P3', arrival: 0, burst: randInt(rng, 3, 9) },
    ];
    const res = solveRoundRobin(procs, quantum);
    const avgWait = Math.round(res.avgWait * 100) / 100;
    const table = procs.map((p) => `${p.name} | arrival 0 | burst ${p.burst} ms`).join('\n');
    return {
      kind: 'short',
      prompt: `<p>Three processes arrive together at <code>t = 0</code>. Using <strong>Round Robin</strong> with quantum <code>q = ${quantum} ms</code> (zero context-switch cost), calculate the <strong>average waiting time (ms)</strong> to 2 decimal places.</p>${codeBlock(table)}`,
      placeholder: `e.g. ${avgWait}`,
      unitLabel: 'ms',
      accepted: [String(avgWait), avgWait.toFixed(2), avgWait.toFixed(1)],
      numeric: { value: avgWait, tolerance: 0.05 },
      markscheme: [
        `Schedule trace: ${res.trace.join(' → ')}.`,
        `Completion times: ${procs.map((p, i) => `${p.name}=${res.done[i]}`).join(', ')}.`,
        `Waiting times (done − burst): ${procs.map((p, i) => `${p.name}=${res.waiting[i]}`).join(', ')}.`,
        `Average wait = <strong>${avgWait} ms</strong>.`,
      ],
    };
  }),

  q('a1-3-14', 'A1.3', 'A1.3.2', 'SL', 'brutal', 2, ['memory', 'paging'], (rng) => {
    const pageKB = pick(rng, [4, 8, 16]);
    const offsetBits = Math.round(Math.log2(pageKB * 1024));
    const virtBits = pick(rng, [24, 28, 32]);
    const vpnBits = virtBits - offsetBits;
    return {
      kind: 'short',
      prompt: `<p>A paged virtual memory system uses <strong>${virtBits}-bit virtual addresses</strong> and a page size of <strong>${pageKB} KiB</strong> (1 KiB = 1,024 B). How many bits are used for the <strong>virtual page number (VPN)</strong>?</p>`,
      placeholder: 'VPN bits',
      unitLabel: 'bits',
      accepted: [String(vpnBits)],
      numeric: { value: vpnBits, tolerance: 0 },
      markscheme: [
        `Page size = ${pageKB} × 1024 = ${pageKB * 1024} B = 2^${offsetBits} B → offset needs ${offsetBits} bits.`,
        `Remaining VPN bits = ${virtBits} − ${offsetBits} = <strong>${vpnBits} bits</strong>.`,
      ],
    };
  }),

  q('a1-3-15', 'A1.3', 'A1.3.5', 'HL', 'brutal', 2, ['deadlock', 'coffman'], (rng) => {
    const item = pick(rng, [
      {
        fix: 'Requiring every thread to acquire locks in a strictly increasing global ID order (e.g., Lock 1 always before Lock 2)',
        cond: 'Circular wait',
        wrong: ['Mutual exclusion', 'No preemption', 'Hold and wait'],
      },
      {
        fix: 'Forcing a process to request and receive all resources it needs simultaneously before starting, releasing any partial grant',
        cond: 'Hold and wait',
        wrong: ['Circular wait', 'Mutual exclusion', 'No preemption'],
      },
      {
        fix: 'Allowing the OS to forcibly reclaim a locked resource from a waiting process and roll it back',
        cond: 'No preemption',
        wrong: ['Mutual exclusion', 'Circular wait', 'Hold and wait'],
      },
    ]);
    return mcq(
      rng,
      `<p>Which of the four necessary Coffman conditions for <strong>deadlock</strong> is broken by the following rule?</p><p><em>${item.fix}.</em></p>`,
      item.cond,
      item.wrong as [string, string, string],
      [`Breaking <strong>${item.cond}</strong> prevents deadlock because all four conditions must hold simultaneously.`],
    );
  }),

  q('a1-3-16', 'A1.3', 'A1.3.7', 'HL', 'brutal', 2, ['control', 'hysteresis', 'adc'], (rng) => {
    const setpt = randInt(rng, 20, 24);
    const band = pick(rng, [0.5, 1]);
    return mcq(
      rng,
      `<p>A furnace turns ON below <strong>${setpt - band}°C</strong> and OFF above <strong>${setpt + band}°C</strong> rather than switching at a single threshold of ${setpt}°C. Why is this <strong>hysteresis (deadband)</strong> used in closed-loop control?</p>`,
      'To prevent rapid chattering/oscillation around the setpoint caused by sensor noise, protecting the actuator from wear',
      [
        'To convert the thermostat into an open-loop timer',
        'To double the bit resolution of the ADC automatically',
        'To eliminate the need for a temperature sensor',
      ],
      ['Hysteresis keeps the actuator steady when readings fluctuate slightly around the setpoint, extending relay/heater lifespan.'],
    );
  }),

  // --- NIGHTMARE (4) ---
  q('a1-3-17', 'A1.3', 'A1.3.3', 'SL', 'nightmare', 3, ['scheduling', 'round-robin', 'arrivals'], (rng) => {
    const quantum = pick(rng, [2, 3]);
    const procs: RrProc[] = [
      { name: 'P1', arrival: 0, burst: randInt(rng, 4, 7) },
      { name: 'P2', arrival: 1, burst: randInt(rng, 3, 6) },
      { name: 'P3', arrival: 2, burst: randInt(rng, 2, 5) },
    ];
    const res = solveRoundRobin(procs, quantum);
    const avgTurn = Math.round(res.avgTurn * 100) / 100;
    const table = procs.map((p) => `${p.name} | arrival ${p.arrival} ms | burst ${p.burst} ms`).join('\n');
    return {
      kind: 'short',
      prompt: `<p>Three processes arrive at <strong>staggered times</strong>. Using <strong>Round Robin</strong> with quantum <code>q = ${quantum} ms</code> (new arrivals enter the back of the ready queue before a preempted process re-queues at the same timestamp), calculate the <strong>average turnaround time (ms)</strong> to 2 decimal places.</p>${codeBlock(table)}`,
      placeholder: `e.g. ${avgTurn}`,
      unitLabel: 'ms',
      accepted: [String(avgTurn), avgTurn.toFixed(2), avgTurn.toFixed(1)],
      numeric: { value: avgTurn, tolerance: 0.05 },
      markscheme: [
        `Gantt trace: ${res.trace.join(' → ')}.`,
        `Turnaround (completion − arrival): ${procs.map((p, i) => `${p.name}=${res.turnaround[i]}`).join(', ')}.`,
        `Average turnaround = <strong>${avgTurn} ms</strong>.`,
      ],
    };
  }),

  q('a1-3-18', 'A1.3', 'A1.3.5', 'HL', 'nightmare', 4, ['deadlock', 'concurrency'], (rng) => {
    const r1 = pick(rng, ['Account_A', 'Mutex_DB', 'Printer_Lock']);
    const r2 = pick(rng, ['Account_B', 'Mutex_Log', 'Scanner_Lock']);
    const code = `Thread 1: lock(${r1}); lock(${r2}); work(); unlock();
Thread 2: lock(${r2}); lock(${r1}); work(); unlock();`;
    return {
      kind: 'structured',
      prompt: `<p>Analyse the concurrent code fragment below. Explain how it can enter a <strong>deadlock</strong>, name all <strong>four Coffman conditions</strong> satisfied, and propose a concrete fix. <em>[4 marks]</em></p>${codeBlock(code)}`,
      rubric: [
        {
          point: `Interleaving: T1 acquires ${r1}, T2 acquires ${r2}, then each blocks forever waiting for the other’s lock.`,
          keywords: ['wait', 'block', 'hold', 'interleav', 'forever'],
        },
        {
          point: 'Names Mutual Exclusion and Hold & Wait.',
          keywords: ['mutual exclusion', 'hold and wait', 'hold & wait'],
        },
        {
          point: 'Names No Preemption and Circular Wait.',
          keywords: ['no preemption', 'circular wait'],
        },
        {
          point: `Concrete fix: enforce global lock ordering (${r1} always before ${r2}), try-lock with backoff/timeout, or single coarse lock.`,
          keywords: ['order', 'timeout', 'try-lock', 'trylock', 'backoff', 'same order', 'single lock', 'preempt'],
        },
      ],
    };
  }),

  q('a1-3-19', 'A1.3', 'A1.3.4', 'SL', 'nightmare', 4, ['interrupts', 'isr', 'real-time'], (rng) => {
    const src = pick(rng, ['network card packet arrival', 'hardware timer tick', 'emergency brake sensor']);
    return {
      kind: 'structured',
      prompt: `<p>Trace every step the CPU and OS execute when a high-priority <strong>${src}</strong> triggers a hardware interrupt while a user program is running, including how nested/lower-priority interrupts are handled safely. <em>[4 marks]</em></p>`,
      rubric: [
        {
          point: 'Finishes current instruction, checks IRQ line, and saves CPU context (PC, registers, status flags) onto the stack.',
          keywords: ['pc', 'register', 'stack', 'save', 'current instruction', 'context'],
        },
        {
          point: 'Looks up the handler address in the Interrupt Vector Table (IVT) and jumps to the ISR.',
          keywords: ['vector', 'ivt', 'isr', 'interrupt service routine', 'handler'],
        },
        {
          point: 'Handles priority/masking (disables equal/lower priority interrupts; allows higher priority if nested).',
          keywords: ['priority', 'mask', 'disable', 'nested', 'higher'],
        },
        {
          point: 'Restores saved context/PC and resumes the interrupted user process seamlessly.',
          keywords: ['restore', 'pop', 'resume', 'return', 'iret'],
        },
      ],
    };
  }),

  q('a1-3-20', 'A1.3', 'A1.3.7', 'HL', 'nightmare', 4, ['control', 'safety', 'design'], (rng) => {
    const sys = pick(rng, ['automated insulin pump', 'autonomous elevator braking system', 'industrial chemical reactor cooling loop']);
    return {
      kind: 'structured',
      prompt: `<p>Design a reliable <strong>closed-loop control system</strong> for an <strong>${sys}</strong>. Specify the sensors/ADC, control algorithm (including fail-safe/watchdog), actuators/DAC, and one safety or ethical risk of full automation. <em>[4 marks]</em></p>`,
      rubric: [
        {
          point: 'Identifies appropriate sensors and ADC sampling converting physical quantities to digital inputs.',
          keywords: ['sensor', 'adc', 'analogue', 'analog', 'sample', 'measure'],
        },
        {
          point: 'Describes control logic comparing input to setpoint (feedback loop, thresholds, PID/hysteresis).',
          keywords: ['setpoint', 'threshold', 'feedback', 'compare', 'pid', 'hysteresis', 'algorithm'],
        },
        {
          point: 'Specifies DAC/actuator output and a fail-safe mechanism (watchdog timer, redundant sensor, hardware cutoff).',
          keywords: ['actuator', 'dac', 'fail-safe', 'failsafe', 'watchdog', 'redundan', 'override', 'cutoff', 'shut down'],
        },
        {
          point: 'Evaluates an ethical/safety risk (sensor drift, software bug, liability, loss of human oversight).',
          keywords: ['safety', 'ethic', 'liabil', 'bug', 'drift', 'human', 'harm', 'life', 'fail', 'accountab'],
        },
      ],
    };
  }),

  // =========================================================================
  // SECTION A1.4 — Translation (20 templates: 4/4/4/4/4) — ALL HL (A1.4.1)
  // =========================================================================

  // --- EASY (4) ---
  q('a1-4-01', 'A1.4', 'A1.4.1', 'HL', 'easy', 1, ['translation', 'compiler', 'interpreter'], (rng) => {
    const item = pick(rng, [
      {
        q: 'Which translator converts an entire high-level source program into standalone machine code <strong>before</strong> execution begins?',
        right: 'Compiler',
        wrong: ['Interpreter', 'Debugger', 'Linker'],
      },
      {
        q: 'Which translator reads and executes high-level source code one statement/line at a time without producing a standalone native executable?',
        right: 'Interpreter',
        wrong: ['Compiler', 'Assembler', 'Static linker'],
      },
      {
        q: 'Which translator converts human-readable mnemonic instructions such as <code>ADD R1, R2</code> directly into binary opcodes?',
        right: 'Assembler',
        wrong: ['Interpreter', 'Bytecode VM', 'Pre-processor'],
      },
    ]);
    return mcq(rng, `<p>${item.q}</p>`, item.right, item.wrong as [string, string, string], [
      `<strong>${item.right}</strong> matches that exact translation role.`,
    ]);
  }),

  q('a1-4-02', 'A1.4', 'A1.4.1', 'HL', 'easy', 1, ['translation', 'abstraction'], (rng) => {
    return mcq(
      rng,
      `<p>Order the following languages from <strong>lowest</strong> abstraction (closest to hardware) to <strong>highest</strong> abstraction:</p>`,
      'Machine code → Assembly language → High-level language (e.g. Python/Java)',
      [
        'Assembly language → Machine code → High-level language',
        'High-level language → Assembly language → Machine code',
        'Machine code → High-level language → Assembly language',
      ],
      ['Machine code is raw binary executed directly; assembly uses 1:1 mnemonics; HLLs abstract hardware completely.'],
    );
  }),

  q('a1-4-03', 'A1.4', 'A1.4.1', 'HL', 'easy', 1, ['translation', 'bytecode'], (rng) => {
    return mcq(
      rng,
      `<p>What is <strong>bytecode</strong> (such as Java <code>.class</code> files)?</p>`,
      'An intermediate, platform-independent instruction format designed to be executed by a virtual machine',
      [
        'Raw x86 machine code tied permanently to a single CPU model',
        'Plain-text source code with comments stripped out',
        'Compressed image sprites bundled inside a program',
      ],
      ['Compiling to bytecode lets the same file run on any OS/CPU that provides a compatible VM (e.g., JVM).'],
    );
  }),

  q('a1-4-04', 'A1.4', 'A1.4.1', 'HL', 'easy', 1, ['translation', 'errors'], (rng) => {
    return mcq(
      rng,
      `<p>A programmer forgets a closing parenthesis on line 80 of a 100-line script inside an <code>if</code> branch that rarely runs. Under which translator is the error guaranteed to be caught <strong>before</strong> the program starts running?</p>`,
      'A compiler',
      ['A pure line-by-line interpreter', 'Neither; syntax errors are only caught after deployment', 'A CPU hardware interrupt'],
      ['A compiler parses the entire source file ahead of execution and halts with a syntax error before generating code.'],
    );
  }),

  // --- MEDIUM (4) ---
  q('a1-4-05', 'A1.4', 'A1.4.1', 'HL', 'medium', 1, ['translation', 'choice'], (rng) => {
    const item = pick(rng, [
      {
        s: 'a commercial AAA video game requiring maximum frame rate and protecting proprietary algorithms from casual inspection',
        right: 'Ahead-of-time (AOT) compiler',
        wrong: ['Pure line-by-line interpreter', 'Two-pass assembler only', 'Browser script shell'],
      },
      {
        s: 'a data scientist interactively testing one-line chart tweaks inside a notebook',
        right: 'Interpreter',
        wrong: ['Cross-compiler targeting ARM firmware', 'Hardware linker', 'Static optimizer'],
      },
      {
        s: 'an enterprise banking client that must run identically on Windows, macOS, and Linux desktops',
        right: 'Bytecode compiler + Virtual Machine (hybrid)',
        wrong: ['CPU-specific machine-code hex patch', 'Unchecked assembly script', 'Single-platform C binary'],
      },
    ]);
    return mcq(
      rng,
      `<p>Which translation approach best suits ${item.s}?</p>`,
      item.right,
      item.wrong as [string, string, string],
      [`<strong>${item.right}</strong> best balances performance, portability, IP protection, and iteration speed.`],
    );
  }),

  q('a1-4-06', 'A1.4', 'A1.4.1', 'HL', 'medium', 1, ['translation', 'linker', 'phases'], (rng) => {
    const item = pick(rng, [
      {
        desc: 'combines multiple compiled object files and external library code into one final executable',
        right: 'Linker',
        wrong: ['Lexer (scanner)', 'Parser', 'Pre-processor'],
      },
      {
        desc: 'breaks raw source characters into meaningful tokens such as keywords, identifiers, and literals',
        right: 'Lexical analyser (lexer)',
        wrong: ['Linker', 'Loader', 'Register allocator'],
      },
      {
        desc: 'checks that token sequences obey the language’s grammar rules, typically producing an Abstract Syntax Tree (AST)',
        right: 'Syntax analyser (parser)',
        wrong: ['Loader', 'Assembler', 'Memory manager'],
      },
    ]);
    return mcq(
      rng,
      `<p>Which stage or tool in the compilation toolchain ${item.desc}?</p>`,
      item.right,
      item.wrong as [string, string, string],
      [`The <strong>${item.right}</strong> performs this exact step.`],
    );
  }),

  q('a1-4-07', 'A1.4', 'A1.4.1', 'HL', 'medium', 2, ['translation', 'breakeven'], (rng) => {
    const compileS = pick(rng, [6, 8, 10, 12, 15]);
    const tComp = pick(rng, [1, 2]);
    const tInterp = tComp + pick(rng, [2, 3, 4]);
    const exactK = compileS / (tInterp - tComp);
    const minRuns = Number.isInteger(exactK) ? exactK + 1 : Math.ceil(exactK);
    return {
      kind: 'short',
      prompt: `<p>A program takes <strong>${compileS} s</strong> to compile once, and then <strong>${tComp} s</strong> per run. Running it via an interpreter has 0 s compile time, but takes <strong>${tInterp} s</strong> per run. What is the <strong>smallest integer number of runs</strong> for which compiling is strictly faster overall than interpreting?</p>`,
      placeholder: 'minimum runs',
      unitLabel: 'runs',
      accepted: [String(minRuns)],
      numeric: { value: minRuns, tolerance: 0 },
      markscheme: [
        `Inequality: ${compileS} + ${tComp}k < ${tInterp}k ⇒ ${compileS} < ${tInterp - tComp}k ⇒ k > ${(compileS / (tInterp - tComp)).toFixed(2)}.`,
        `Smallest integer k strictly faster: <strong>${minRuns} runs</strong>.`,
      ],
    };
  }),

  q('a1-4-08', 'A1.4', 'A1.4.1', 'HL', 'medium', 1, ['translation', 'jit'], (rng) => {
    return mcq(
      rng,
      `<p>What is the purpose of a <strong>Just-In-Time (JIT)</strong> compiler inside a modern virtual machine (such as the JVM or V8)?</p>`,
      'To compile frequently executed ("hot") bytecode paths into native machine code at runtime for speed',
      [
        'To rewrite Python source files into HTML during installation',
        'To eliminate RAM usage by running every program inside ROM',
        'To strip all type checks permanently before shipping source code',
      ],
      ['JIT combines VM portability with near-native speed on loops and hot functions by compiling them on the fly.'],
    );
  }),

  // --- HARD (4) ---
  q('a1-4-09', 'A1.4', 'A1.4.1', 'HL', 'hard', 2, ['assembler', 'branch-offset'], (rng) => {
    const startAddr = pick(rng, [0x100, 0x200, 0x400]);
    const instLen = pick(rng, [2, 4]);
    const branchIdx = randInt(rng, 2, 4);
    const targetIdx = branchIdx + randInt(rng, 2, 5);
    const nextPc = startAddr + (branchIdx + 1) * instLen;
    const targetAddr = startAddr + targetIdx * instLen;
    const offset = targetAddr - nextPc;
    const snippet = `0x${toHex(startAddr + branchIdx * instLen, 3)}: BNE target   ; ${instLen}-byte instruction\n... (${targetIdx - branchIdx - 1} instructions of ${instLen} bytes each)\n0x${toHex(targetAddr, 3)}: target: ADD R1, R2`;
    return {
      kind: 'short',
      prompt: `<p>In a PC-relative branch instruction, the encoded offset equals <code>target_address − PC_after_fetch</code> (where <code>PC_after_fetch</code> points to the instruction immediately after <code>BNE</code>). Compute the decimal byte offset for the code below.</p>${codeBlock(snippet, 'asm')}`,
      placeholder: 'byte offset',
      unitLabel: 'bytes',
      accepted: [String(offset), `+${offset}`],
      numeric: { value: offset, tolerance: 0 },
      markscheme: [
        `PC after fetching BNE = 0x${toHex(startAddr + branchIdx * instLen, 3)} + ${instLen} = 0x${toHex(nextPc, 3)} (${nextPc}).`,
        `Offset = 0x${toHex(targetAddr, 3)} − 0x${toHex(nextPc, 3)} = ${targetAddr} − ${nextPc} = <strong>${offset} bytes</strong>.`,
      ],
    };
  }),

  q('a1-4-10', 'A1.4', 'A1.4.1', 'HL', 'hard', 2, ['machine-code', 'opcode'], (rng) => {
    const totalBits = pick(rng, [16, 24, 32]);
    const opBits = pick(rng, [4, 5, 6]);
    const regBits = pick(rng, [3, 4]);
    const numRegs = pick(rng, [1, 2]);
    const immBits = totalBits - opBits - numRegs * regBits;
    const maxOps = Math.pow(2, opBits);
    const askOps = rng() < 0.4;
    if (askOps) {
      return {
        kind: 'short',
        prompt: `<p>A fixed-length <strong>${totalBits}-bit</strong> machine instruction reserves <strong>${opBits} bits</strong> for the opcode, ${numRegs} register field${numRegs === 1 ? '' : 's'} of ${regBits} bits each, and the rest for an immediate value. How many distinct <strong>opcodes</strong> can the ISA support?</p>`,
        placeholder: 'max opcodes',
        accepted: [String(maxOps)],
        numeric: { value: maxOps, tolerance: 0 },
        markscheme: [`With ${opBits} opcode bits: 2^${opBits} = <strong>${maxOps} distinct opcodes</strong>.`],
      };
    }
    return {
      kind: 'short',
      prompt: `<p>A fixed-length <strong>${totalBits}-bit</strong> instruction format contains a <strong>${opBits}-bit opcode</strong>, <strong>${numRegs} register specifier${numRegs === 1 ? '' : 's'}</strong> of <strong>${regBits} bits</strong> each, and an immediate/address field using the remaining bits. How many bits are left for the <strong>immediate field</strong>?</p>`,
      placeholder: 'bits',
      unitLabel: 'bits',
      accepted: [String(immBits)],
      numeric: { value: immBits, tolerance: 0 },
      markscheme: [`${totalBits} − ${opBits} − (${numRegs} × ${regBits}) = <strong>${immBits} bits</strong>.`],
    };
  }),

  q('a1-4-11', 'A1.4', 'A1.4.1', 'HL', 'hard', 4, ['translation', 'comparison'], (rng) => {
    const project = pick(rng, ['commercial desktop CAD suite', 'fast-prototyped web automation tool', 'flight-control module']);
    return {
      kind: 'structured',
      prompt: `<p>Compare using a <strong>compiler</strong> versus an <strong>interpreter</strong> for developing and distributing a <strong>${project}</strong>, addressing execution speed, error detection, source-code protection, and portability. <em>[4 marks]</em></p>`,
      rubric: [
        {
          point: 'Execution speed: compiled native code runs faster with no runtime translation overhead.',
          keywords: ['speed', 'faster', 'native', 'overhead', 'optimiz', 'optimis'],
        },
        {
          point: 'Error detection: compiler reports syntax/type errors before execution; interpreter halts on the offending line at runtime.',
          keywords: ['syntax', 'before', 'compile-time', 'runtime', 'line', 'halt', 'report'],
        },
        {
          point: 'IP / source protection: compiled executable hides source; interpreted code ships readable source.',
          keywords: ['source', 'protect', 'ip', 'reverse', 'hide', 'readable', 'intellectual'],
        },
        {
          point: 'Portability: interpreter/script runs wherever the interpreter exists; compiler must target each OS/CPU architecture.',
          keywords: ['portab', 'cross-platform', 'platform', 'recompile', 'architecture', 'os'],
        },
      ],
    };
  }),

  q('a1-4-12', 'A1.4', 'A1.4.1', 'HL', 'hard', 4, ['bytecode', 'vm', 'jit'], (rng) => {
    const lang = pick(rng, ['Java (JVM)', 'C# (.NET CLR)', 'Kotlin (JVM)']);
    return {
      kind: 'structured',
      prompt: `<p>Explain how <strong>${lang}</strong> combines ahead-of-time bytecode compilation, a virtual machine, and JIT compilation to achieve both portability and high runtime performance. <em>[4 marks]</em></p>`,
      rubric: [
        {
          point: 'Source code is compiled once into platform-independent bytecode.',
          keywords: ['bytecode', 'intermediate', 'compile', 'independent'],
        },
        {
          point: 'Each target OS/CPU runs a platform-specific virtual machine that interprets/executes that bytecode.',
          keywords: ['virtual machine', 'vm', 'jvm', 'clr', 'os', 'platform', 'interpret'],
        },
        {
          point: 'JIT compiles hot/repeated bytecode methods into native machine code at runtime for speed.',
          keywords: ['jit', 'just-in-time', 'hot', 'native', 'machine code', 'runtime'],
        },
        {
          point: 'Notes a trade-off (startup/warmup latency, extra RAM footprint, or VM dependency).',
          keywords: ['startup', 'warmup', 'memory', 'ram', 'overhead', 'slower start', 'install'],
        },
      ],
    };
  }),

  // --- BRUTAL (4) ---
  q('a1-4-13', 'A1.4', 'A1.4.1', 'HL', 'brutal', 3, ['jit', 'warmup', 'breakeven'], (rng) => {
    const warmup = pick(rng, [200, 300, 400, 500]);
    const tInterp = pick(rng, [10, 12, 15]);
    const tJit = pick(rng, [2, 3, 4, 5]);
    const diff = tInterp - tJit;
    const minIters = Number.isInteger(warmup / diff) ? warmup / diff + 1 : Math.ceil(warmup / diff);
    return {
      kind: 'short',
      prompt: `<p>A function takes <strong>${tInterp} ms</strong> per call when interpreted. A JIT compiler spends <strong>${warmup} ms</strong> once compiling it, after which each call takes <strong>${tJit} ms</strong>. What is the minimum number of calls needed for JIT execution to beat pure interpretation strictly?</p>`,
      placeholder: 'calls',
      unitLabel: 'calls',
      accepted: [String(minIters)],
      numeric: { value: minIters, tolerance: 0 },
      markscheme: [
        `Solve: ${warmup} + ${tJit}N < ${tInterp}N ⇒ ${warmup} < ${diff}N ⇒ N > ${(warmup / diff).toFixed(2)}.`,
        `Minimum integer calls = <strong>${minIters}</strong>.`,
      ],
    };
  }),

  q('a1-4-14', 'A1.4', 'A1.4.1', 'HL', 'brutal', 2, ['compiler', 'phases'], (rng) => {
    const item = pick(rng, [
      {
        code: 'int count = "hello" + 5;',
        right: 'Semantic analysis (type checking)',
        wrong: ['Lexical analysis', 'Linking', 'Loading'],
        why: 'The tokens and grammar are valid, so lexer and parser pass; type checking catches adding a string to an int.',
      },
      {
        code: 'if (x > 3 { print(x); }',
        right: 'Syntax analysis (parsing)',
        wrong: ['Code optimization', 'Semantic type checking', 'Dynamic linking'],
        why: 'Missing closing parenthesis violates the grammar rules detected by the parser.',
      },
      {
        code: 'float price = 19.99 @ tax;',
        right: 'Lexical analysis (tokenizing)',
        wrong: ['Code generation', 'Linking', 'JIT specialization'],
        why: 'The illegal symbol "@" is not a valid token in the language’s lexical rules.',
      },
      {
        code: 'x = y * 1 + 0;  // transformed to x = y;',
        right: 'Code optimization',
        wrong: ['Lexical analysis', 'Syntax analysis', 'Loading'],
        why: 'Algebraic simplification removes redundant operations while preserving observable behavior.',
      },
    ]);
    return mcq(
      rng,
      `<p>Which compiler phase is directly responsible for flagging or performing the operation below?</p>${codeBlock(item.code)}`,
      item.right,
      item.wrong as [string, string, string],
      [item.why],
    );
  }),

  q('a1-4-15', 'A1.4', 'A1.4.1', 'HL', 'brutal', 2, ['linking', 'static', 'dynamic'], (rng) => {
    return mcq(
      rng,
      `<p>A security patch is released for a widely used TLS cryptography library shared by 40 applications on a Linux server. Which advantage favours <strong>dynamic linking</strong> over static linking?</p>`,
      'Updating the single shared library file patches all 40 apps at once without recompiling each executable',
      [
        'Dynamic linking embeds a private copy inside every binary, preventing any library updates',
        'Dynamic linking removes the need for an operating system loader completely',
        'Dynamic linking guarantees faster startup than static binaries with zero symbol resolution',
      ],
      ['Dynamic linking reduces disk/RAM duplication and allows centralized security patching of shared libraries.'],
    );
  }),

  q('a1-4-16', 'A1.4', 'A1.4.1', 'HL', 'brutal', 2, ['assembler', 'symbol-table'], (rng) => {
    const base = pick(rng, [0x1000, 0x2000]);
    const lines = [
      { label: 'start:', bytes: pick(rng, [2, 4]) },
      { label: 'loop:', bytes: pick(rng, [2, 4]) },
      { label: '', bytes: pick(rng, [2, 4]) },
      { label: 'done:', bytes: 2 },
    ];
    let cur = base;
    const addrs: Record<string, number> = {};
    const textLines: string[] = [];
    for (const l of lines) {
      if (l.label) addrs[l.label] = cur;
      textLines.push(`${l.label.padEnd(7)} INST  ; ${l.bytes} bytes`);
      cur += l.bytes;
    }
    const target = 'done:';
    const ansHex = `0x${addrs[target].toString(16).toUpperCase()}`;
    return {
      kind: 'short',
      prompt: `<p>A two-pass assembler begins assembling at address <code>0x${base.toString(16).toUpperCase()}</code>. What hexadecimal address is recorded in the <strong>symbol table</strong> for label <code>done</code>?</p>${codeBlock(textLines.join('\n'), 'asm')}`,
      placeholder: `e.g. ${ansHex}`,
      accepted: [ansHex, ansHex.toLowerCase(), addrs[target].toString(16).toUpperCase(), addrs[target].toString(16)],
      markscheme: [
        `Cumulative sizes before done: ${lines.slice(0, 3).map((l) => `${l.bytes}B`).join(' + ')} = ${addrs[target] - base} bytes.`,
        `Address = 0x${base.toString(16).toUpperCase()} + 0x${(addrs[target] - base).toString(16).toUpperCase()} = <strong>${ansHex}</strong>.`,
      ],
    };
  }),

  // --- NIGHTMARE (4) ---
  q('a1-4-17', 'A1.4', 'A1.4.1', 'HL', 'nightmare', 2, ['translation', 'linker', 'errors'], (rng) => {
    const fnName = pick(rng, ['computeHash', 'verifyToken', 'readSensor']);
    const code = `extern int ${fnName}(int x);\nint main(void) {\n  return ${fnName}(42);\n}`;
    return mcq(
      rng,
      `<p>The C snippet below passes lexical, syntax, and semantic analysis cleanly, yet the build fails with <code>undefined reference to '${fnName}'</code>. Which tool raised this error and why?</p>${codeBlock(code, 'c')}`,
      `The linker — the declaration satisfied the compiler, but no object file or library provided the function’s compiled body`,
      [
        `The lexer — '${fnName}' is an illegal identifier character sequence`,
        `The parser — the semicolon after extern is invalid syntax`,
        `The CPU ALU — 42 overflows a 32-bit signed integer`,
      ],
      ['extern promises the compiler the symbol exists elsewhere; the linker fails when resolving symbol definitions across object files.'],
    );
  }),

  q('a1-4-18', 'A1.4', 'A1.4.1', 'HL', 'nightmare', 4, ['translation', 'safety-critical', 'aot'], (rng) => {
    const dom = pick(rng, ['avionics flight controller', 'cardiac pacemaker firmware', 'nuclear reactor shutdown system']);
    return {
      kind: 'structured',
      prompt: `<p>Explain why engineers developing an <strong>${dom}</strong> choose <strong>ahead-of-time (AOT) compilation</strong> with strict static analysis over dynamic interpretation or JIT compilation. Discuss determinism, error catching, resource footprint, and worst-case execution time (WCET). <em>[4 marks]</em></p>`,
      rubric: [
        {
          point: 'Determinism / WCET: no unpredictable JIT pauses, garbage collection, or dynamic recompilation jitter.',
          keywords: ['determin', 'wcet', 'predict', 'pause', 'jitter', 'real-time', 'latency'],
        },
        {
          point: 'Early verification: static type/syntax/formal checks catch bugs before deployment.',
          keywords: ['static', 'before', 'compile-time', 'early', 'verify', 'formal', 'bug'],
        },
        {
          point: 'Minimal hardware footprint: no VM/interpreter runtime needed on constrained microcontroller ROM/RAM.',
          keywords: ['memory', 'ram', 'rom', 'footprint', 'runtime', 'vm', 'embedded', 'constrained'],
        },
        {
          point: 'Certification / direct hardware control: auditable machine code matching exact certified binary.',
          keywords: ['certif', 'audit', 'binary', 'hardware', 'direct', 'safety', 'unchanged'],
        },
      ],
    };
  }),

  q('a1-4-19', 'A1.4', 'A1.4.1', 'HL', 'nightmare', 4, ['assembler', 'two-pass'], (rng) => {
    const label = pick(rng, ['END_LOOP', 'SKIP_ERR', 'EXIT_OK']);
    return {
      kind: 'structured',
      prompt: `<p>An assembly program jumps forward to a label <code>${label}</code> defined 40 lines later. Explain why a <strong>single-pass assembler</strong> cannot encode that jump immediately and describe how a <strong>two-pass assembler</strong> solves forward references using a symbol table. <em>[4 marks]</em></p>`,
      rubric: [
        {
          point: 'Forward reference problem: when encountering JMP/BNE, the assembler does not yet know the memory address of the label.',
          keywords: ['forward reference', 'unknown', 'not yet', 'later', 'address'],
        },
        {
          point: 'Pass 1: tracks location counter (LC), measures instruction sizes, and builds the symbol table mapping labels to addresses.',
          keywords: ['pass 1', 'first pass', 'symbol table', 'location counter', 'address'],
        },
        {
          point: 'Pass 2: translates mnemonics into binary opcodes and resolves labels by looking up their addresses in the symbol table.',
          keywords: ['pass 2', 'second pass', 'lookup', 'look up', 'opcode', 'binary', 'encode'],
        },
        {
          point: 'Notes the final output is object code (ready for the linker/loader).',
          keywords: ['object', 'linker', 'machine code', 'executable', 'offset'],
        },
      ],
    };
  }),

  q('a1-4-20', 'A1.4', 'A1.4.1', 'HL', 'nightmare', 4, ['translation', 'evaluation', 'vm'], (rng) => {
    const ctx = pick(rng, ['serverless cloud function (AWS Lambda) with frequent cold starts', 'browser plugin executing untrusted third-party scripts', 'mobile game engine targeting iOS and Android']);
    return {
      kind: 'structured',
      prompt: `<p>Evaluate <strong>AOT native compilation</strong>, <strong>bytecode + VM/JIT</strong>, and <strong>pure interpretation</strong> for a <strong>${ctx}</strong> across cold-start latency, peak throughput, sandboxing/security, and cross-platform delivery. Recommend one approach. <em>[4 marks]</em></p>`,
      rubric: [
        {
          point: 'Cold-start latency: AOT starts fastest; JIT/VM adds warmup delay.',
          keywords: ['cold start', 'startup', 'warm', 'boot', 'init'],
        },
        {
          point: 'Peak throughput: AOT and warmed JIT deliver near-native speed; pure interpretation is slowest.',
          keywords: ['throughput', 'peak', 'speed', 'native', 'slow'],
        },
        {
          point: 'Security/sandboxing: VM/interpreter isolates untrusted code safely; native code needs OS sandboxing.',
          keywords: ['sandbox', 'security', 'isolat', 'untrusted', 'safe', 'memory safe'],
        },
        {
          point: 'Cross-platform delivery & clear justified recommendation.',
          keywords: ['cross-platform', 'portab', 'recommend', 'choose', 'best', 'bytecode'],
        },
      ],
    };
  }),
];
