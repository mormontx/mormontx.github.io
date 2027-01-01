import { B1_LABS } from './b1';
import { evalBoolExpr, parsePyBindings, renderBarPlot, renderLinePlot, type PyVal } from './plot';

export interface Preset {
  label: string;
  code: string;
}

export interface LabSpec {
  defaults: Record<string, PyVal>;
  code: string;
  presets: Preset[];
  run: (vals: Record<string, PyVal>) => { svg: string; out: string };
}

const num = (v: PyVal, fallback = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : fallback);
const bool = (v: PyVal, fallback = false) => (typeof v === 'boolean' ? v : fallback);
const str = (v: PyVal, fallback = '') => (typeof v === 'string' ? v : fallback);
const arr = (v: PyVal, fallback: number[] = []) => (Array.isArray(v) ? v : fallback);
const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));

const G = '#39ff14'; // lime green
const B = '#e4ff1a'; // lime yellow
const O = '#c084fc'; // purple
const S = '#d8b4fe'; // soft purple
const R = '#9dff00'; // lime

export const A1_LABS: Record<string, LabSpec> = {
  // ---------------- A1.1 ----------------
  'cpu-clock-wall': {
    defaults: { clock_ghz: 3.0, signal_cm_ns: 15, chip_cm: 2.0, board_cm: 12.0, alu_pj: 1.0, bus_pj: 140.0 },
    code: `# Edit any value & press Run & Plot
clock_ghz = 3.0       # GHz (ticks/ns)
signal_cm_ns = 15     # copper speed (cm/ns)
chip_cm = 2.0         # die width (cm)
board_cm = 12.0       # CPU-to-RAM trace (cm)
alu_pj = 1.0          # pJ per ALU op
bus_pj = 140.0        # pJ per off-chip read`,
    presets: [
      { label: '3 GHz Desktop', code: 'clock_ghz = 3.0\nsignal_cm_ns = 15\nchip_cm = 2.0\nboard_cm = 12.0\nalu_pj = 1.0\nbus_pj = 140.0' },
      { label: '6 GHz Overclock', code: 'clock_ghz = 6.0\nsignal_cm_ns = 15\nchip_cm = 2.0\nboard_cm = 12.0\nalu_pj = 1.0\nbus_pj = 140.0' },
      { label: 'Vacuum Light (30 cm/ns)', code: 'clock_ghz = 3.0\nsignal_cm_ns = 30\nchip_cm = 2.0\nboard_cm = 12.0\nalu_pj = 1.0\nbus_pj = 140.0' },
    ],
    run(v) {
      const f = clamp(num(v.clock_ghz, 3), 0.2, 10);
      const c = clamp(num(v.signal_cm_ns, 15), 1, 30);
      const chip = clamp(num(v.chip_cm, 2), 0.2, 10);
      const board = clamp(num(v.board_cm, 12), 1, 40);
      const ratio = num(v.bus_pj, 140) / Math.max(0.01, num(v.alu_pj, 1));
      const pts: [number, number][] = [];
      for (let ghz = 0.5; ghz <= 6.01; ghz += 0.25) pts.push([ghz, c / ghz]);
      const reachNow = c / f;
      const tickNs = 1 / f;
      return {
        svg: renderLinePlot({
          title: 'Max Signal Reach per Tick vs Clock Speed',
          xLabel: 'Clock frequency (GHz)',
          yLabel: 'Reach / tick (cm)',
          xMin: 0.5,
          xMax: 6,
          yMin: 0,
          yMax: Math.max(board * 1.25, c / 1.0, 20),
          series: [{ name: 'Signal reach (cm/tick)', color: G, pts }],
          refs: [
            { axis: 'y', val: board, label: `Board ${board} cm`, color: O },
            { axis: 'y', val: chip, label: `Die ${chip} cm`, color: B },
          ],
          dots: [{ x: clamp(f, 0.5, 6), y: reachNow, color: G, label: `${reachNow.toFixed(1)} cm` }],
        }),
        out: `tick_duration = ${tickNs.toFixed(2)} ns\nreach_per_tick = ${reachNow.toFixed(2)} cm\ncrosses_board_in_1_tick? ${reachNow >= board ? 'YES' : 'NO (needs wait cycles/cache)'}\ncrosses_chip_in_1_tick?  ${reachNow >= chip ? 'YES' : 'NO (multi-cycle wiring)'}\nenergy_ratio (bus/ALU) = ${ratio.toFixed(0)}x more energy to fetch from RAM`,
      };
    },
  },

  'pixel-throughput': {
    defaults: { width: 1920, height: 1080, ops_per_pixel: 80, cpu_ghz: 4.0, gpu_lanes: 2048, gpu_ghz: 1.5 },
    code: `# Compare 1 CPU core vs GPU lanes
width = 1920
height = 1080
ops_per_pixel = 80
cpu_ghz = 4.0
gpu_lanes = 2048
gpu_ghz = 1.5`,
    presets: [
      { label: '1080p Gaming', code: 'width = 1920\nheight = 1080\nops_per_pixel = 80\ncpu_ghz = 4.0\ngpu_lanes = 2048\ngpu_ghz = 1.5' },
      { label: '4K Ray-Trace', code: 'width = 3840\nheight = 2160\nops_per_pixel = 240\ncpu_ghz = 4.0\ngpu_lanes = 2048\ngpu_ghz = 1.5' },
      { label: 'Small 480p', code: 'width = 640\nheight = 480\nops_per_pixel = 20\ncpu_ghz = 4.0\ngpu_lanes = 512\ngpu_ghz = 1.5' },
    ],
    run(v) {
      const px = Math.max(1000, num(v.width, 1920) * num(v.height, 1080));
      const ops = Math.max(1, num(v.ops_per_pixel, 80));
      const cpuRate = Math.max(0.1, num(v.cpu_ghz, 4)) * 1e9;
      const gpuRate = Math.max(1, num(v.gpu_lanes, 2048)) * Math.max(0.1, num(v.gpu_ghz, 1.5)) * 1e9 * 0.25;
      const cpuPts: [number, number][] = [];
      const gpuPts: [number, number][] = [];
      for (let mp = 0.5; mp <= 8.5; mp += 0.5) {
        cpuPts.push([mp, Math.min(240, cpuRate / (mp * 1e6 * ops))]);
        gpuPts.push([mp, Math.min(240, gpuRate / (mp * 1e6 * ops))]);
      }
      const mpNow = px / 1e6;
      const cpuFps = cpuRate / (px * ops);
      const gpuFps = gpuRate / (px * ops);
      return {
        svg: renderLinePlot({
          title: 'Frame Rate (FPS) vs Megapixels',
          xLabel: 'Frame size (Megapixels)',
          yLabel: 'FPS (capped 240)',
          xMin: 0.5,
          xMax: 8.5,
          yMin: 0,
          yMax: 240,
          series: [
            { name: 'GPU parallel lanes', color: G, pts: gpuPts },
            { name: '1 fast CPU core', color: B, pts: cpuPts },
          ],
          refs: [{ axis: 'y', val: 60, label: '60 FPS target', color: O }],
          dots: [
            { x: clamp(mpNow, 0.5, 8.5), y: Math.min(240, gpuFps), color: G },
            { x: clamp(mpNow, 0.5, 8.5), y: Math.min(240, cpuFps), color: B },
          ],
        }),
        out: `pixels = ${(px / 1e6).toFixed(2)} MP (${Math.round(px).toLocaleString('en')})\nCPU_1_core_fps = ${cpuFps.toFixed(1)} FPS\nGPU_parallel_fps = ${gpuFps.toFixed(1)} FPS\nspeedup = ${(gpuFps / Math.max(0.01, cpuFps)).toFixed(1)}x faster on GPU`,
      };
    },
  },

  'pcie-crossover': {
    defaults: { copy_overhead_us: 120, cpu_cores: 4, gpu_lanes: 128, branch_divergence: 0.0 },
    code: `# Find when GPU beats CPU after PCIe copy tax
copy_overhead_us = 120   # bus transfer tax (µs)
cpu_cores = 4
gpu_lanes = 128
branch_divergence = 0.0  # 0.0 (uniform) to 0.9`,
    presets: [
      { label: 'Pure Data-Parallel', code: 'copy_overhead_us = 120\ncpu_cores = 4\ngpu_lanes = 128\nbranch_divergence = 0.0' },
      { label: 'Heavy if/else (0.8)', code: 'copy_overhead_us = 120\ncpu_cores = 4\ngpu_lanes = 128\nbranch_divergence = 0.8' },
      { label: 'Fast Unified RAM', code: 'copy_overhead_us = 25\ncpu_cores = 4\ngpu_lanes = 128\nbranch_divergence = 0.0' },
    ],
    run(v) {
      const ov = Math.max(0, num(v.copy_overhead_us, 120));
      const cpuC = Math.max(1, num(v.cpu_cores, 4));
      const gpuL = Math.max(1, num(v.gpu_lanes, 128));
      const div = clamp(num(v.branch_divergence, 0), 0, 0.95);
      const tCpu = (n: number) => 2 + (n * 0.28) / cpuC;
      const tGpu = (n: number) => ov + (n * 0.9) / (gpuL * (1 - div));
      const cpuPts: [number, number][] = [];
      const gpuPts: [number, number][] = [];
      let cross = -1;
      for (let n = 0; n <= 8000; n += 250) {
        const tc = tCpu(n);
        const tg = tGpu(n);
        cpuPts.push([n, tc]);
        gpuPts.push([n, tg]);
        if (cross < 0 && tg < tc) cross = n;
      }
      const maxY = Math.max(tCpu(8000), tGpu(8000), ov + 40);
      return {
        svg: renderLinePlot({
          title: 'Total Time (µs) vs Array Size N',
          xLabel: 'Workload items N',
          yLabel: 'Total time (µs)',
          xMin: 0,
          xMax: 8000,
          yMin: 0,
          yMax: maxY,
          series: [
            { name: 'CPU total', color: B, pts: cpuPts },
            { name: 'GPU total (incl. copy)', color: G, pts: gpuPts },
          ],
          refs: cross > 0 ? [{ axis: 'x', val: cross, label: `N*≈${cross}`, color: O }] : undefined,
        }),
        out: `time_at_N=64:   CPU=${tCpu(64).toFixed(1)} µs | GPU=${tGpu(64).toFixed(1)} µs\ntime_at_N=4096: CPU=${tCpu(4096).toFixed(1)} µs | GPU=${tGpu(4096).toFixed(1)} µs\ncrossover N* = ${cross > 0 ? `~${cross} items` : 'Never (CPU wins up to 8000!)'}`,
      };
    },
  },

  'lru-working-set': {
    defaults: { cache_size: 3, trace: [0, 1, 2, 0, 1, 2, 0, 1, 2, 0, 1, 2], hit_ns: 1, miss_ns: 100 },
    code: `# Edit cache_size or loop trace & run LRU
cache_size = 3
trace = [0, 1, 2, 0, 1, 2, 0, 1, 2, 0, 1, 2]
hit_ns = 1
miss_ns = 100`,
    presets: [
      { label: 'Fits Cache (0,1,2)', code: 'cache_size = 3\ntrace = [0, 1, 2, 0, 1, 2, 0, 1, 2, 0, 1, 2]\nhit_ns = 1\nmiss_ns = 100' },
      { label: 'Thrashing (0,1,2,3)', code: 'cache_size = 3\ntrace = [0, 1, 2, 3, 0, 1, 2, 3, 0, 1, 2, 3]\nhit_ns = 1\nmiss_ns = 100' },
      { label: 'Cache Size 4', code: 'cache_size = 4\ntrace = [0, 1, 2, 3, 0, 1, 2, 3, 0, 1, 2, 3]\nhit_ns = 1\nmiss_ns = 100' },
    ],
    run(v) {
      const cap = Math.max(1, Math.round(num(v.cache_size, 3)));
      const tr = arr(v.trace, [0, 1, 2]);
      const hitNs = Math.max(0.1, num(v.hit_ns, 1));
      const missNs = Math.max(hitNs, num(v.miss_ns, 100));
      const simLru = (seq: number[], c: number) => {
        const q: number[] = [];
        let hits = 0;
        for (const x of seq) {
          const i = q.indexOf(x);
          if (i >= 0) { hits++; q.splice(i, 1); q.push(x); }
          else { if (q.length >= c) q.shift(); q.push(x); }
        }
        return seq.length ? (100 * hits) / seq.length : 0;
      };
      const curRate = simLru(tr, cap);
      const avgNs = (curRate / 100) * hitNs + (1 - curRate / 100) * missNs;
      const bars = [1, 2, 3, 4, 5, 6].map((w) => {
        const loop = Array.from({ length: 4 * w }, (_, k) => k % w);
        const hr = simLru(loop, cap);
        return { label: `W=${w}`, value: hr, color: hr > 0 ? G : O, tag: `${Math.round(hr)}%` };
      });
      return {
        svg: renderBarPlot({
          title: `LRU Hit Rate vs Working Set W (cache=${cap})`,
          yLabel: 'Hit rate (%)',
          yMax: 100,
          bars,
        }),
        out: `your_trace_len = ${tr.length} accesses\nyour_hit_rate  = ${curRate.toFixed(1)}%\navg_access     = ${avgNs.toFixed(1)} ns\ncliff occurs when W > ${cap} (cache capacity)`,
      };
    },
  },

  'fde-bus-traffic': {
    defaults: { instructions: 100, mem_op_ratio: 0.4, alu_ticks: 1, bus_ticks: 6 },
    code: `# Von Neumann Fetch/Execute bus traffic
instructions = 100
mem_op_ratio = 0.40   # fraction reading RAM
alu_ticks = 1
bus_ticks = 6         # ticks per RAM trip`,
    presets: [
      { label: 'Typical Loop', code: 'instructions = 100\nmem_op_ratio = 0.40\nalu_ticks = 1\nbus_ticks = 6' },
      { label: 'Fast Cache (bus=1)', code: 'instructions = 100\nmem_op_ratio = 0.40\nalu_ticks = 1\nbus_ticks = 1' },
      { label: 'Memory-Heavy (0.9)', code: 'instructions = 100\nmem_op_ratio = 0.90\nalu_ticks = 1\nbus_ticks = 8' },
    ],
    run(v) {
      const n = Math.max(1, num(v.instructions, 100));
      const m = clamp(num(v.mem_op_ratio, 0.4), 0, 1);
      const alu = Math.max(0.5, num(v.alu_ticks, 1));
      const bus = clamp(num(v.bus_ticks, 6), 1, 14);
      const totPts: [number, number][] = [];
      const fetchPts: [number, number][] = [];
      const aluPts: [number, number][] = [];
      for (let b = 1; b <= 12; b += 1) {
        fetchPts.push([b, n * b]);
        aluPts.push([b, n * alu]);
        totPts.push([b, n * (b + m * b + alu)]);
      }
      const totNow = n * (bus + m * bus + alu);
      const pctBus = (100 * n * (bus + m * bus)) / totNow;
      return {
        svg: renderLinePlot({
          title: 'Total FDE Ticks vs Memory Bus Latency',
          xLabel: 'RAM bus latency (ticks)',
          yLabel: 'Total ticks',
          xMin: 1,
          xMax: 12,
          yMin: 0,
          yMax: n * (12 + m * 12 + alu) * 1.08,
          series: [
            { name: 'Total (Fetch+Data+ALU)', color: G, pts: totPts },
            { name: 'Fetch bus wait alone', color: B, pts: fetchPts },
            { name: 'ALU compute alone', color: O, dash: '5 4', pts: aluPts },
          ],
          dots: [{ x: clamp(bus, 1, 12), y: totNow, color: G, label: `${Math.round(totNow)}` }],
        }),
        out: `fetch_bus_ticks = ${Math.round(n * bus)}\ndata_bus_ticks  = ${Math.round(n * m * bus)}\nalu_ticks       = ${Math.round(n * alu)}\nbus_share       = ${pctBus.toFixed(1)}% of total execution time!`,
      };
    },
  },

  'amdahl-pipeline': {
    defaults: { serial_fraction: 0.3, hazard_rate: 0.25, stages: 4, max_cores: 16 },
    code: `# Amdahl's Law + pipeline hazard model
serial_fraction = 0.30  # dependent fraction
hazard_rate = 0.25      # stall rate in pipeline
stages = 4
max_cores = 16`,
    presets: [
      { label: 'Dependent Chain (0.30)', code: 'serial_fraction = 0.30\nhazard_rate = 0.25\nstages = 4\nmax_cores = 16' },
      { label: 'Mostly Parallel (0.05)', code: 'serial_fraction = 0.05\nhazard_rate = 0.05\nstages = 4\nmax_cores = 16' },
      { label: 'Strictly Serial (0.90)', code: 'serial_fraction = 0.90\nhazard_rate = 0.60\nstages = 4\nmax_cores = 16' },
    ],
    run(v) {
      const s = clamp(num(v.serial_fraction, 0.3), 0.02, 1);
      const h = clamp(num(v.hazard_rate, 0.25), 0, 1);
      const k = Math.max(1, Math.round(num(v.stages, 4)));
      const maxC = clamp(Math.round(num(v.max_cores, 16)), 2, 32);
      const ceiling = 1 / s;
      const amdPts: [number, number][] = [];
      const linPts: [number, number][] = [];
      for (let c = 1; c <= maxC; c++) {
        amdPts.push([c, 1 / (s + (1 - s) / c)]);
        linPts.push([c, Math.min(ceiling * 1.25, c)]);
      }
      const sp2 = 1 / (s + (1 - s) / 2);
      const sp8 = 1 / (s + (1 - s) / 8);
      const pipeTicks = k + 3 + Math.round(h * 4);
      return {
        svg: renderLinePlot({
          title: `Multi-Core Speedup (serial=${s.toFixed(2)})`,
          xLabel: 'Processor cores',
          yLabel: 'Speedup (×)',
          xMin: 1,
          xMax: maxC,
          yMin: 1,
          yMax: Math.max(2, Math.min(maxC, ceiling * 1.22)),
          series: [
            { name: 'Actual Amdahl speedup', color: G, pts: amdPts },
            { name: 'Naive linear ideal', color: S, dash: '5 4', pts: linPts },
          ],
          refs: [{ axis: 'y', val: ceiling, label: `Ceiling ${ceiling.toFixed(1)}×`, color: O }],
          dots: [{ x: 2, y: sp2, color: B, label: `2c: ${sp2.toFixed(2)}×` }],
        }),
        out: `amdahl_ceiling (∞ cores) = ${ceiling.toFixed(2)}x\nspeedup_at_2_cores       = ${sp2.toFixed(2)}x\nspeedup_at_8_cores       = ${sp8.toFixed(2)}x\n4-instr_pipeline_ticks   = ${pipeTicks} (vs ${k * 4} non-pipelined)`,
      };
    },
  },

  'storage-tco': {
    defaults: { data_tb: 120, random_reads: 500, ssd_per_tb: 85, hdd_per_tb: 18 },
    code: `# Storage cost vs budget ($)
data_tb = 120
random_reads = 500     # seeks/day
ssd_per_tb = 85        # $/TB
hdd_per_tb = 18        # $/TB`,
    presets: [
      { label: '120 TB Archive', code: 'data_tb = 120\nrandom_reads = 500\nssd_per_tb = 85\nhdd_per_tb = 18' },
      { label: '1 TB Laptop', code: 'data_tb = 1\nrandom_reads = 50000\nssd_per_tb = 85\nhdd_per_tb = 18' },
      { label: 'Cheap SSD Future', code: 'data_tb = 120\nrandom_reads = 500\nssd_per_tb = 22\nhdd_per_tb = 18' },
    ],
    run(v) {
      const tb = Math.max(0.5, num(v.data_tb, 120));
      const ssdC = tb * Math.max(1, num(v.ssd_per_tb, 85));
      const hddC = tb * Math.max(1, num(v.hdd_per_tb, 18));
      const nasC = hddC * 1.45 + 350;
      const optC = tb * 1024 / 25 * 0.6;
      const reads = Math.max(1, num(v.random_reads, 500));
      return {
        svg: renderBarPlot({
          title: `Total Media Cost ($) for ${tb} TB`,
          yLabel: 'Cost (USD)',
          bars: [
            { label: 'NVMe SSD', value: ssdC, color: B, tag: `$${Math.round(ssdC)}` },
            { label: '3.5" HDD', value: hddC, color: G, tag: `$${Math.round(hddC)}` },
            { label: 'RAID NAS', value: nasC, color: R, tag: `$${Math.round(nasC)}` },
            { label: 'Optical', value: optC, color: O, tag: `$${Math.round(optC)}` },
          ],
        }),
        out: `HDD cost = $${Math.round(hddC).toLocaleString('en')} (seek time ~${(reads * 8 / 1000).toFixed(2)} s)\nSSD cost = $${Math.round(ssdC).toLocaleString('en')} (seek time ~${(reads * 0.08 / 1000).toFixed(4)} s)\nNAS (redundant HDD) = $${Math.round(nasC).toLocaleString('en')}\nHDD saves $${Math.round(ssdC - hddC).toLocaleString('en')} vs SSD at ${tb} TB`,
      };
    },
  },

  'rle-entropy': {
    defaults: { pixels: 'BBBBBBWWWWBBBBWWWWWW', repeat_prob: 0.75 },
    code: `# Test lossless RLE on your own string!
pixels = "BBBBBBWWWWBBBBWWWWWW"
repeat_prob = 0.75     # P(next == current)`,
    presets: [
      { label: 'Long Runs', code: 'pixels = "BBBBBBWWWWBBBBWWWWWW"\nrepeat_prob = 0.80' },
      { label: 'Alternating Trap', code: 'pixels = "BWBWBWBWBWBWBWBWBWBW"\nrepeat_prob = 0.00' },
      { label: 'Random Coin Flip', code: 'pixels = "BBWBWWBWBBBWWBWBWWBW"\nrepeat_prob = 0.50' },
    ],
    run(v) {
      const s = str(v.pixels, 'BBBBWWWW').trim() || 'B';
      let enc = '';
      for (let i = 0; i < s.length; ) {
        let j = i;
        while (j < s.length && s[j] === s[i]) j++;
        enc += `${j - i}${s[i]}`;
        i = j;
      }
      const p = clamp(num(v.repeat_prob, 0.75), 0, 0.96);
      const pts: [number, number][] = [];
      for (let pr = 0; pr <= 0.95; pr += 0.05) {
        // Expected run length = 1 / (1 - p); RLE stores 2 chars per run
        pts.push([pr, 2 * (1 - pr)]);
      }
      const ratio = enc.length / s.length;
      return {
        svg: renderLinePlot({
          title: 'RLE Size Ratio vs Repetition Prob.',
          xLabel: 'P(next pixel == current)',
          yLabel: 'Encoded / Raw ratio',
          xMin: 0,
          xMax: 0.95,
          yMin: 0,
          yMax: 2.15,
          series: [{ name: 'Expected RLE ratio = 2(1−p)', color: G, pts }],
          refs: [
            { axis: 'y', val: 1.0, label: '1.0× break-even', color: O },
            { axis: 'x', val: 0.5, label: 'p=0.5', color: B },
          ],
          dots: [{ x: p, y: 2 * (1 - p), color: G }],
        }),
        out: `raw     = "${s}" (${s.length} chars)\nencoded = "${enc}" (${enc.length} chars)\nratio   = ${ratio.toFixed(2)}x ${ratio > 1 ? '(EXPANDED!)' : ratio === 1 ? '(no gain)' : '(compressed!)'}\nbreak-even requires p > 0.50`,
      };
    },
  },

  'cloud-scaling-cost': {
    defaults: { base_rps: 40, surge_mult: 6, onprem_cap: 120 },
    code: `# 24-hour traffic spike vs served RPS
base_rps = 40          # normal load (req/s)
surge_mult = 6         # peak multiplier
onprem_cap = 120       # fixed rack ceiling`,
    presets: [
      { label: 'Viral 6× Spike', code: 'base_rps = 40\nsurge_mult = 6\nonprem_cap = 120' },
      { label: 'Over-provisioned Rack', code: 'base_rps = 40\nsurge_mult = 6\nonprem_cap = 260' },
      { label: 'Calm Steady Load', code: 'base_rps = 40\nsurge_mult = 1.5\nonprem_cap = 120' },
    ],
    run(v) {
      const base = Math.max(5, num(v.base_rps, 40));
      const mult = clamp(num(v.surge_mult, 6), 1, 12);
      const cap = Math.max(10, num(v.onprem_cap, 120));
      const demand = (h: number) => base + (base * (mult - 1)) * Math.exp(-((h - 14) ** 2) / 5);
      const dPts: [number, number][] = [];
      const oPts: [number, number][] = [];
      let dropped = 0;
      let total = 0;
      for (let h = 0; h <= 24; h++) {
        const d = demand(h);
        const served = Math.min(d, cap);
        dPts.push([h, d]);
        oPts.push([h, served]);
        total += d;
        dropped += Math.max(0, d - cap);
      }
      return {
        svg: renderLinePlot({
          title: '24h Traffic Demand vs Fixed Server Cap',
          xLabel: 'Hour of day',
          yLabel: 'Requests / sec',
          xMin: 0,
          xMax: 24,
          yMin: 0,
          yMax: Math.max(demand(14), cap) * 1.15,
          series: [
            { name: 'PaaS auto-scaled (all served)', color: G, pts: dPts },
            { name: 'Own Servers (capped)', color: O, dash: '5 4', pts: oPts },
          ],
          refs: [{ axis: 'y', val: cap, label: `Rack cap ${Math.round(cap)}`, color: B }],
        }),
        out: `peak_demand  = ${Math.round(demand(14))} req/s\nonprem_cap   = ${Math.round(cap)} req/s\ndropped_reqs = ${((100 * dropped) / total).toFixed(1)}% of daily traffic\nidle_waste   = ${Math.round(Math.max(0, cap - base))} req/s spare off-peak`,
      };
    },
  },

  // ---------------- A1.2 ----------------
  'base-growth': {
    defaults: { value: 229, bits: 8, supply_v: 3.3, noise_v: 0.4 },
    code: `# Why physics picked base 2 + nibble hex
value = 229
bits = 8
supply_v = 3.3         # Volts
noise_v = 0.4          # thermal spike (Volts)`,
    presets: [
      { label: '3.3V Chip (E5)', code: 'value = 229\nbits = 8\nsupply_v = 3.3\nnoise_v = 0.4' },
      { label: 'Low-Power 1.2V', code: 'value = 77\nbits = 8\nsupply_v = 1.2\nnoise_v = 0.4' },
      { label: 'Quiet Lab 0.15V', code: 'value = 255\nbits = 8\nsupply_v = 3.3\nnoise_v = 0.15' },
    ],
    run(v) {
      const val = clamp(Math.round(num(v.value, 229)), 0, 65535);
      const bits = clamp(Math.round(num(v.bits, 8)), 4, 16);
      const sup = Math.max(0.5, num(v.supply_v, 3.3));
      const noise = Math.max(0.05, num(v.noise_v, 0.4));
      const bases = [2, 4, 8, 10, 16];
      const bars = bases.map((b) => {
        const margin = sup / (b - 1);
        return { label: `Base ${b}`, value: margin, color: margin > noise * 2 ? G : O, tag: `${margin.toFixed(2)}V` };
      });
      const bin = val.toString(2).padStart(bits, '0').replace(/(.{4})(?=.)/g, '$1 ');
      const hex = val.toString(16).toUpperCase().padStart(Math.ceil(bits / 4), '0');
      return {
        svg: renderBarPlot({
          title: 'Voltage Step Margin per State vs Noise',
          yLabel: 'Volts / state',
          bars,
          ref: { val: noise * 2, label: `2× noise (${(noise * 2).toFixed(2)}V)`, color: B },
        }),
        out: `decimal = ${val}\nbinary  = ${bin}\nhex     = 0x${hex} (${Math.ceil(bits / 4)} nibbles)\nbase-2 gap = ${sup.toFixed(2)} V | base-10 gap = ${(sup / 9).toFixed(2)} V`,
      };
    },
  },

  'nyquist-snr': {
    defaults: { signal_hz: 600, sample_rate_hz: 2400, bit_depth: 4 },
    code: `# Test Nyquist limit (sample > 2 * signal_hz)
signal_hz = 600
sample_rate_hz = 2400
bit_depth = 4`,
    presets: [
      { label: 'Above Nyquist (2400)', code: 'signal_hz = 600\nsample_rate_hz = 2400\nbit_depth = 4' },
      { label: 'Aliasing! (800 Hz)', code: 'signal_hz = 600\nsample_rate_hz = 800\nbit_depth = 4' },
      { label: 'Coarse 2-bit Audio', code: 'signal_hz = 600\nsample_rate_hz = 4000\nbit_depth = 2' },
    ],
    run(v) {
      const f = clamp(num(v.signal_hz, 600), 100, 1500);
      const fs = clamp(num(v.sample_rate_hz, 2400), 200, 6000);
      const bd = clamp(Math.round(num(v.bit_depth, 4)), 1, 16);
      const levels = Math.pow(2, bd);
      const quant = (y: number) => Math.round(((y + 1) / 2) * (levels - 1)) / (levels - 1) * 2 - 1;
      const T = 0.005;
      const wavePts: [number, number][] = [];
      for (let i = 0; i <= 100; i++) {
        const t = (T * i) / 100;
        wavePts.push([t * 1000, Math.sin(2 * Math.PI * f * t)]);
      }
      const sampPts: [number, number][] = [];
      const dt = 1 / fs;
      for (let t = 0; t <= T + 1e-9; t += dt) {
        sampPts.push([t * 1000, quant(Math.sin(2 * Math.PI * f * t))]);
      }
      const alias = fs < 2 * f;
      const fAlias = alias ? Math.abs(f - Math.round(f / fs) * fs) : f;
      return {
        svg: renderLinePlot({
          title: alias ? `ALIASING! Ghost ≈ ${Math.round(fAlias)} Hz` : 'Wave vs Quantized Samples (5 ms)',
          xLabel: 'Time (ms)',
          yLabel: 'Amplitude',
          xMin: 0,
          xMax: 5,
          yMin: -1.2,
          yMax: 1.2,
          series: [
            { name: `True ${f} Hz wave`, color: B, pts: wavePts },
            { name: `Sampled (${fs} Hz, ${bd}-bit)`, color: alias ? O : G, pts: sampPts },
          ],
        }),
        out: `nyquist_min = ${2 * f} Hz\nstatus      = ${alias ? `ALIASED! fake pitch ≈ ${Math.round(fAlias)} Hz` : 'Captured cleanly'}\nlevels      = 2^${bd} = ${levels} amplitude steps\nSNR_approx  = ${(6.02 * bd + 1.76).toFixed(1)} dB`,
      };
    },
  },

  'nand-universality': {
    defaults: { expr_a: 'A AND B', nand_only_expr: 'NAND(NAND(A, B), NAND(A, B))' },
    code: `# Prove two circuits match on all 4 rows!
# Use A, B, AND, OR, XOR, NOT, NAND(x,y)
expr_a = "A AND B"
nand_only_expr = "NAND(NAND(A, B), NAND(A, B))"`,
    presets: [
      { label: 'Build AND from NAND', code: 'expr_a = "A AND B"\nnand_only_expr = "NAND(NAND(A, B), NAND(A, B))"' },
      { label: 'Build OR from NAND', code: 'expr_a = "A OR B"\nnand_only_expr = "NAND(NAND(A, A), NAND(B, B))"' },
      { label: 'Build XOR from NAND', code: 'expr_a = "A XOR B"\nnand_only_expr = "NAND(NAND(A, NAND(A, B)), NAND(B, NAND(A, B)))"' },
    ],
    run(v) {
      const ea = str(v.expr_a, 'A AND B');
      const eb = str(v.nand_only_expr, 'NAND(NAND(A, B), NAND(A, B))');
      try {
        const pairs: [number, number][] = [[0, 0], [0, 1], [1, 0], [1, 1]];
        const rows = pairs.map(([A, B]) => {
          const ra = evalBoolExpr(ea, { A, B });
          const rb = evalBoolExpr(eb, { A, B });
          return { A, B, ra, rb, ok: ra === rb };
        });
        const matches = rows.filter((r) => r.ok).length;
        const usesOnlyNand = !/\b(AND|OR|XOR|NOT|NOR)\b|[&|^~!]/.test(eb);
        return {
          svg: renderBarPlot({
            title: `Truth-Table Match: ${matches}/4 Rows`,
            yLabel: 'Output (0/1)',
            yMax: 1.2,
            bars: rows.map((r) => ({
              label: `(${r.A},${r.B})`,
              value: r.rb,
              color: r.ok ? G : O,
              tag: r.ok ? `${r.ra}=${r.rb}` : `${r.ra}≠${r.rb}`,
            })),
          }),
          out: rows.map((r) => `(${r.A},${r.B}) -> expr_a=${r.ra} | yours=${r.rb} ${r.ok ? '✓' : '✗'}`).join('\n') +
            `\nequivalent? ${matches === 4 ? 'YES' : 'NO'} | NAND-only? ${usesOnlyNand ? 'YES' : 'uses non-NAND ops'}`,
        };
      } catch (e) {
        return {
          svg: renderBarPlot({ title: 'Syntax Error', yLabel: 'Output', yMax: 1, bars: [{ label: 'ERR', value: 0, color: O, tag: '!' }] }),
          out: `Parse error: ${(e as Error).message}`,
        };
      }
    },
  },

  'kmap-cost': {
    defaults: { ones: [1, 3, 5, 6, 7] },
    code: `# Active rows (0..7) of 3-variable truth table
# Row index = 4*A + 2*B + C (greenhouse fan default)
ones = [1, 3, 5, 6, 7]`,
    presets: [
      { label: 'Greenhouse Fan', code: 'ones = [1, 3, 5, 6, 7]' },
      { label: 'Checkerboard (XOR)', code: 'ones = [1, 2, 4, 7]' },
      { label: 'Single Block of 4', code: 'ones = [0, 1, 2, 3]' },
    ],
    run(v) {
      const ones = new Set(arr(v.ones, [1, 3, 5, 6, 7]).map((n) => Math.round(n)).filter((n) => n >= 0 && n <= 7));
      // Unsimplified sum-of-minterms: 3 NOTs + 2 ANDs per minterm + (m-1) ORs
      const m = ones.size;
      const rawGates = m === 0 ? 0 : m * 2 + Math.max(0, m - 1) + 3;
      // Compute exact minimum number of prime implicants via covering of 3-var cubes
      const cubes: { mask: number; val: number; size: number; lits: number }[] = [];
      for (let mask = 0; mask < 8; mask++) {
        for (let val = 0; val < 8; val++) {
          if ((val & ~mask) !== 0) continue;
          let ok = true;
          let size = 0;
          for (let r = 0; r < 8; r++) {
            if ((r & ~mask) === val) { size++; if (!ones.has(r)) ok = false; }
          }
          if (ok) cubes.push({ mask, val, size, lits: 3 - ((mask & 1) + ((mask >> 1) & 1) + ((mask >> 2) & 1)) });
        }
      }
      // Greedy largest-cube cover for clean demo metric
      const uncovered = new Set(ones);
      const chosen: typeof cubes = [];
      while (uncovered.size > 0) {
        cubes.sort((a, b) => {
          const ca = [...uncovered].filter((r) => (r & ~a.mask) === a.val).length;
          const cb = [...uncovered].filter((r) => (r & ~b.mask) === b.val).length;
          return cb - ca || b.size - a.size;
        });
        const best = cubes[0];
        chosen.push(best);
        for (const r of [...uncovered]) if ((r & ~best.mask) === best.val) uncovered.delete(r);
      }
      const simpGates = m === 0 ? 0 : chosen.reduce((s, c) => s + Math.max(0, c.lits - 1), 0) + Math.max(0, chosen.length - 1);
      const cubeName = (c: { mask: number; val: number }) => {
        const names = ['A', 'B', 'C'];
        const parts: string[] = [];
        for (let b = 2; b >= 0; b--) {
          if ((c.mask >> b) & 1) continue;
          parts.push(((c.val >> b) & 1) ? names[2 - b] : `~${names[2 - b]}`);
        }
        return parts.join('') || '1';
      };
      return {
        svg: renderBarPlot({
          title: 'Gate Count: Raw Minterms vs K-Map',
          yLabel: 'Logic gates',
          bars: [
            { label: 'Unsimplified', value: rawGates, color: O, tag: `${rawGates}` },
            { label: 'K-Map Min', value: simpGates, color: G, tag: `${simpGates}` },
          ],
        }),
        out: `ones (${m} rows) = [${[...ones].sort().join(', ')}]\nminimal_expr = ${m ? chosen.map(cubeName).join(' + ') : '0'}\ngates_saved  = ${rawGates - simpGates} (${rawGates ? Math.round((100 * (rawGates - simpGates)) / rawGates) : 0}% fewer)`,
      };
    },
  },

  'adder-delay': {
    defaults: { expr_raw: 'NOT(NOT A OR NOT B) OR (A AND NOT B)', expr_simple: 'A', gate_delay_ps: 18, max_bits: 64 },
    code: `# Verify equivalence + Ripple-Carry delay
expr_raw = "NOT(NOT A OR NOT B) OR (A AND NOT B)"
expr_simple = "A"
gate_delay_ps = 18     # ps per gate
max_bits = 64`,
    presets: [
      { label: '6 Gates → 1 Wire', code: 'expr_raw = "NOT(NOT A OR NOT B) OR (A AND NOT B)"\nexpr_simple = "A"\ngate_delay_ps = 18\nmax_bits = 64' },
      { label: 'De Morgan Check', code: 'expr_raw = "NOT(A AND B)"\nexpr_simple = "(NOT A) OR (NOT B)"\ngate_delay_ps = 18\nmax_bits = 64' },
      { label: 'Fast 8 ps Gates', code: 'expr_raw = "NOT(NOT A OR NOT B) OR (A AND NOT B)"\nexpr_simple = "A"\ngate_delay_ps = 8\nmax_bits = 64' },
    ],
    run(v) {
      const er = str(v.expr_raw, 'A');
      const es = str(v.expr_simple, 'A');
      const d = clamp(num(v.gate_delay_ps, 18), 2, 60);
      const maxB = clamp(Math.round(num(v.max_bits, 64)), 8, 128);
      let equivTxt = '';
      try {
        const pairs: [number, number][] = [[0, 0], [0, 1], [1, 0], [1, 1]];
        const ok = pairs.filter(([A, B]) => evalBoolExpr(er, { A, B }) === evalBoolExpr(es, { A, B })).length;
        equivTxt = `${ok}/4 rows match ${ok === 4 ? '✓ PROVEN EQUIVALENT' : '✗ NOT EQUIVALENT'}`;
      } catch (e) {
        equivTxt = `Expr error: ${(e as Error).message}`;
      }
      const ripPts: [number, number][] = [];
      const claPts: [number, number][] = [];
      for (let b = 4; b <= maxB; b += 4) {
        ripPts.push([b, 2 * b * d]);
        claPts.push([b, (4 + Math.log2(b)) * d]);
      }
      return {
        svg: renderLinePlot({
          title: 'Adder Carry Delay vs Word Size',
          xLabel: 'Word width (bits)',
          yLabel: 'Delay (ps)',
          xMin: 4,
          xMax: maxB,
          yMin: 0,
          yMax: Math.max(380, 2 * maxB * d * 1.05),
          series: [
            { name: 'Ripple-carry (O(n))', color: O, pts: ripPts },
            { name: 'Carry-lookahead (O(log n))', color: G, pts: claPts },
          ],
          refs: [{ axis: 'y', val: 333, label: '3 GHz tick (333 ps)', color: B }],
        }),
        out: `boolean_check: ${equivTxt}\nripple_64bit   = ${2 * 64 * d} ps (>${Math.round((2 * 64 * d) / 333)} ticks at 3 GHz!)\nlookahead_64b  = ${Math.round((4 + Math.log2(64)) * d)} ps`,
      };
    },
  },

  // ---------------- A1.3 ----------------
  'syscall-overhead': {
    defaults: { total_kb: 1024, write_chunk_b: 64, syscall_us: 1.5, drive_us: 40 },
    code: `# Why OS buffered abstraction matters
total_kb = 1024        # 1 MB file
write_chunk_b = 64     # bytes per write call
syscall_us = 1.5       # OS trap overhead (µs)
drive_us = 40          # SSD write per 4 KB block`,
    presets: [
      { label: 'Tiny 64 B Writes', code: 'total_kb = 1024\nwrite_chunk_b = 64\nsyscall_us = 1.5\ndrive_us = 40' },
      { label: 'Buffered 4 KB', code: 'total_kb = 1024\nwrite_chunk_b = 4096\nsyscall_us = 1.5\ndrive_us = 40' },
      { label: 'Huge 16 KB', code: 'total_kb = 1024\nwrite_chunk_b = 16384\nsyscall_us = 1.5\ndrive_us = 40' },
    ],
    run(v) {
      const bytes = Math.max(4096, num(v.total_kb, 1024) * 1024);
      const chunk = clamp(num(v.write_chunk_b, 64), 32, 65536);
      const sc = Math.max(0.1, num(v.syscall_us, 1.5));
      const drv = Math.max(1, num(v.drive_us, 40));
      const calcMs = (ch: number) => ((bytes / ch) * sc + (bytes / 4096) * drv) / 1000;
      const bars = [64, 256, 1024, 4096, 16384].map((ch) => {
        const ms = calcMs(ch);
        return { label: ch >= 1024 ? `${ch / 1024}KB` : `${ch}B`, value: ms, color: ch >= 4096 ? G : O, tag: `${ms.toFixed(1)}ms` };
      });
      const now = calcMs(chunk);
      return {
        svg: renderBarPlot({ title: 'Total Write Time (ms) vs Buffer Size', yLabel: 'Time (ms)', bars }),
        out: `calls_needed = ${Math.round(bytes / chunk).toLocaleString('en')} syscalls\ntotal_time   = ${now.toFixed(2)} ms\nsyscall_tax  = ${(((bytes / chunk) * sc) / 1000).toFixed(2)} ms\nbuffering to 4 KB saves ${(calcMs(64) / calcMs(4096)).toFixed(1)}x time!`,
      };
    },
  },

  'vm-thrashing': {
    defaults: { ram_gb: 8, active_gb: 11, ram_ns: 100, ssd_ns: 50000 },
    code: `# Virtual memory paging cliff
ram_gb = 8             # physical RAM
active_gb = 11         # open apps working set
ram_ns = 100
ssd_ns = 50000         # 50 µs SSD page read`,
    presets: [
      { label: 'Fits in RAM (6 GB)', code: 'ram_gb = 8\nactive_gb = 6\nram_ns = 100\nssd_ns = 50000' },
      { label: 'Thrashing (11 GB)', code: 'ram_gb = 8\nactive_gb = 11\nram_ns = 100\nssd_ns = 50000' },
      { label: 'Upgrade to 16 GB', code: 'ram_gb = 16\nactive_gb = 11\nram_ns = 100\nssd_ns = 50000' },
    ],
    run(v) {
      const ram = Math.max(1, num(v.ram_gb, 8));
      const act = Math.max(1, num(v.active_gb, 11));
      const rNs = Math.max(1, num(v.ram_ns, 100));
      const sNs = Math.max(rNs, num(v.ssd_ns, 50000));
      const thr = (gb: number) => {
        if (gb <= ram) return 100;
        const fault = Math.min(0.4, ((gb - ram) / gb) * 0.25);
        const eff = (1 - fault) * rNs + fault * sNs;
        return Math.max(1, (100 * rNs) / eff);
      };
      const pts: [number, number][] = [];
      for (let g = 2; g <= 16; g += 0.5) pts.push([g, thr(g)]);
      const now = thr(act);
      return {
        svg: renderLinePlot({
          title: 'Effective Speed vs Active App Memory',
          xLabel: 'Active apps (GB)',
          yLabel: 'Speed (% of RAM)',
          xMin: 2,
          xMax: 16,
          yMin: 0,
          yMax: 105,
          series: [{ name: 'Effective throughput (%)', color: G, pts }],
          refs: [{ axis: 'x', val: ram, label: `RAM=${ram}GB`, color: B }],
          dots: [{ x: clamp(act, 2, 16), y: now, color: act > ram ? O : G, label: `${now.toFixed(1)}%` }],
        }),
        out: `active_memory = ${act} GB vs RAM = ${ram} GB\neffective_spd = ${now.toFixed(1)}% of normal RAM speed\nstate         = ${act > ram ? 'THRASHING (paging to SSD!)' : 'Healthy (all pages in RAM)'}`,
      };
    },
  },

  'rr-quantum': {
    defaults: { bursts: [24, 3, 3, 4], quantum: 4, switch_cost: 0.8 },
    code: `# Tune Round Robin quantum vs switch tax
bursts = [24, 3, 3, 4]  # job durations (ms)
quantum = 4             # time slice (ms)
switch_cost = 0.8       # context-switch cost (ms)`,
    presets: [
      { label: 'Balanced (q=4)', code: 'bursts = [24, 3, 3, 4]\nquantum = 4\nswitch_cost = 0.8' },
      { label: 'Too Tiny (q=1)', code: 'bursts = [24, 3, 3, 4]\nquantum = 1\nswitch_cost = 0.8' },
      { label: 'Huge Slice (q=20)', code: 'bursts = [24, 3, 3, 4]\nquantum = 20\nswitch_cost = 0.8' },
    ],
    run(v) {
      const b = arr(v.bursts, [24, 3, 3, 4]).map((x) => Math.max(1, x));
      const qNow = clamp(num(v.quantum, 4), 1, 20);
      const sw = clamp(num(v.switch_cost, 0.8), 0, 4);
      const sim = (q: number) => {
        const rem = [...b];
        const first: number[] = b.map(() => -1);
        let t = 0;
        let switches = 0;
        let last = -1;
        while (rem.some((x) => x > 0)) {
          for (let i = 0; i < rem.length; i++) {
            if (rem[i] <= 0) continue;
            if (last !== -1 && last !== i) { t += sw; switches++; }
            if (first[i] < 0) first[i] = t;
            const step = Math.min(q, rem[i]);
            t += step;
            rem[i] -= step;
            last = i;
          }
        }
        const avgResp = first.reduce((a, x) => a + x, 0) / first.length;
        const ohPct = (100 * switches * sw) / Math.max(1, t);
        return { avgResp, ohPct, switches };
      };
      const respPts: [number, number][] = [];
      const ohPts: [number, number][] = [];
      for (let q = 1; q <= 20; q++) {
        const r = sim(q);
        respPts.push([q, r.avgResp]);
        ohPts.push([q, r.ohPct]);
      }
      const cur = sim(qNow);
      return {
        svg: renderLinePlot({
          title: 'Response Time vs Switch Overhead',
          xLabel: 'Time quantum q (ms)',
          yLabel: 'ms / % overhead',
          xMin: 1,
          xMax: 20,
          yMin: 0,
          yMax: Math.max(...respPts.map((p) => p[1]), ...ohPts.map((p) => p[1]), 10) * 1.12,
          series: [
            { name: 'Context-switch overhead (%)', color: O, pts: ohPts },
            { name: 'Avg first response (ms)', color: G, pts: respPts },
          ],
          dots: [
            { x: qNow, y: cur.ohPct, color: O },
            { x: qNow, y: cur.avgResp, color: G },
          ],
        }),
        out: `quantum q      = ${qNow} ms\ncontext_sw     = ${cur.switches} switches\noverhead       = ${cur.ohPct.toFixed(1)}% CPU lost\navg_first_resp = ${cur.avgResp.toFixed(1)} ms`,
      };
    },
  },

  'poll-vs-irq': {
    defaults: { poll_hz: 1000, poll_cost: 20, irq_cost: 120, events_per_sec: 50 },
    code: `# Find the polling vs interrupt crossover
poll_hz = 1000          # checks per second
poll_cost = 20          # CPU cycles per check
irq_cost = 120          # cycles per interrupt
events_per_sec = 50     # sensor / packet rate`,
    presets: [
      { label: 'Rain Sensor (5 Hz)', code: 'poll_hz = 1000\npoll_cost = 20\nirq_cost = 120\nevents_per_sec = 5' },
      { label: 'Crossover Hunt', code: 'poll_hz = 1000\npoll_cost = 20\nirq_cost = 120\nevents_per_sec = 167' },
      { label: 'Packet Flood (2000 Hz)', code: 'poll_hz = 1000\npoll_cost = 20\nirq_cost = 120\nevents_per_sec = 2000' },
    ],
    run(v) {
      const pHz = Math.max(1, num(v.poll_hz, 1000));
      const pCost = Math.max(1, num(v.poll_cost, 20));
      const iCost = Math.max(1, num(v.irq_cost, 120));
      const ev = clamp(num(v.events_per_sec, 50), 1, 4000);
      const pollFix = (pHz * pCost) / 1000;
      const irqAt = (e: number) => (e * iCost) / 1000;
      const pPts: [number, number][] = [];
      const iPts: [number, number][] = [];
      for (let e = 0; e <= 1000; e += 50) {
        pPts.push([e, pollFix]);
        iPts.push([e, irqAt(e)]);
      }
      const xStar = (pHz * pCost) / iCost;
      const nowI = irqAt(ev);
      return {
        svg: renderLinePlot({
          title: 'CPU Overhead (k-cycles/s) vs Event Rate',
          xLabel: 'Events per second (Hz)',
          yLabel: 'k-cycles / s',
          xMin: 0,
          xMax: 1000,
          yMin: 0,
          yMax: Math.max(pollFix, irqAt(1000)) * 1.1,
          series: [
            { name: 'Interrupts (linear)', color: O, pts: iPts },
            { name: 'Polling (constant)', color: G, pts: pPts },
          ],
          refs: [{ axis: 'x', val: xStar, label: `Crossover ${Math.round(xStar)} Hz`, color: B }],
        }),
        out: `crossover_rate   = ${Math.round(xStar)} events/sec\nat ${ev} Hz: Polling = ${pollFix.toFixed(1)}k | Interrupts = ${nowI.toFixed(1)}k\nwinner_at_${ev}Hz = ${nowI < pollFix ? 'INTERRUPTS' : 'POLLING'}`,
      };
    },
  },

  'contention-throughput': {
    defaults: { processes: 6, lock_fraction: 0.25, ordered_locks: true },
    code: `# Shared-lock contention & deadlock risk
processes = 6
lock_fraction = 0.25   # time inside critical lock
ordered_locks = True   # False allows circular wait`,
    presets: [
      { label: 'Ordered Locks', code: 'processes = 6\nlock_fraction = 0.25\nordered_locks = True' },
      { label: 'Unordered (Risk!)', code: 'processes = 6\nlock_fraction = 0.25\nordered_locks = False' },
      { label: 'Low Contention (0.05)', code: 'processes = 8\nlock_fraction = 0.05\nordered_locks = True' },
    ],
    run(v) {
      const pNow = clamp(Math.round(num(v.processes, 6)), 1, 12);
      const lf = clamp(num(v.lock_fraction, 0.25), 0.01, 0.95);
      const ordered = bool(v.ordered_locks, true);
      const usl = (n: number) => n / (1 + lf * (n - 1) + 0.04 * lf * n * (n - 1));
      const pts: [number, number][] = [];
      const lin: [number, number][] = [];
      for (let n = 1; n <= 12; n++) {
        pts.push([n, ordered ? usl(n) : usl(n) * (n > 2 ? 0.55 : 1)]);
        lin.push([n, Math.min(8, n)]);
      }
      const cur = ordered ? usl(pNow) : usl(pNow) * (pNow > 2 ? 0.55 : 1);
      return {
        svg: renderLinePlot({
          title: 'Throughput vs Concurrent Processes',
          xLabel: 'Concurrent processes',
          yLabel: 'Effective throughput',
          xMin: 1,
          xMax: 12,
          yMin: 0,
          yMax: Math.max(4, ...pts.map((p) => p[1])) * 1.2,
          series: [
            { name: ordered ? 'Ordered locks (safe)' : 'Unordered (deadlock stall)', color: ordered ? G : O, pts },
            { name: 'Zero-contention ideal', color: S, dash: '5 4', pts: lin },
          ],
          dots: [{ x: pNow, y: cur, color: ordered ? G : O, label: `${cur.toFixed(2)}×` }],
        }),
        out: `throughput_at_${pNow} = ${cur.toFixed(2)}x\ndeadlock_possible? ${ordered ? 'NO (circular wait broken!)' : 'YES (opposite lock orders!)'}\ncontention_loss = ${Math.round(100 * (1 - cur / pNow))}% below ideal`,
      };
    },
  },

  'thermostat-pid': {
    defaults: { setpoint: 20.0, outside_c: 8.0, cold_drop: 6.0, hysteresis: 0.5, closed_loop: true },
    code: `# 120-min thermal simulation (drop at min 60)
setpoint = 20.0
outside_c = 8.0
cold_drop = 6.0        # outdoor plunge at min 60
hysteresis = 0.5       # dead-zone half-width (°C)
closed_loop = True     # False = blind timer`,
    presets: [
      { label: 'Closed + 0.5°C Gap', code: 'setpoint = 20.0\noutside_c = 8.0\ncold_drop = 6.0\nhysteresis = 0.5\nclosed_loop = True' },
      { label: 'Relay Chatter (0.0°C)', code: 'setpoint = 20.0\noutside_c = 8.0\ncold_drop = 6.0\nhysteresis = 0.0\nclosed_loop = True' },
      { label: 'Blind Open-Loop', code: 'setpoint = 20.0\noutside_c = 8.0\ncold_drop = 6.0\nhysteresis = 0.5\nclosed_loop = False' },
    ],
    run(v) {
      const sp = clamp(num(v.setpoint, 20), 10, 30);
      const outBase = num(v.outside_c, 8);
      const drop = clamp(num(v.cold_drop, 6), 0, 20);
      const hyst = clamp(num(v.hysteresis, 0.5), 0, 3);
      const closed = bool(v.closed_loop, true);
      let temp = sp;
      let heater: boolean = false;
      let clicks = 0;
      const pts: [number, number][] = [];
      for (let t = 0; t <= 120; t++) {
        const outT = t >= 60 ? outBase - drop : outBase;
        const prev: boolean = heater;
        if (closed) {
          if (temp < sp - hyst) heater = true;
          else if (temp > sp + hyst) heater = false;
        } else {
          heater = t % 10 < 4;
        }
        if (heater !== prev) clicks++;
        temp += (outT - temp) * 0.045 + (heater ? 1.35 : 0);
        pts.push([t, temp]);
      }
      const finalT = pts[pts.length - 1][1];
      return {
        svg: renderLinePlot({
          title: `Room Temp (${clicks} relay clicks)`,
          xLabel: 'Time (minutes)',
          yLabel: 'Temp (°C)',
          xMin: 0,
          xMax: 120,
          yMin: Math.min(sp - 8, ...pts.map((p) => p[1])) - 1,
          yMax: Math.max(sp + 5.5, ...pts.map((p) => p[1])) + 1,
          series: [{ name: closed ? 'Closed-loop room °C' : 'Open-loop timer °C', color: closed ? G : O, pts }],
          refs: [
            { axis: 'y', val: sp, label: `Target ${sp}°C`, color: B },
            { axis: 'x', val: 60, label: 'Cold front', color: S },
          ],
        }),
        out: `mode          = ${closed ? 'Closed-loop feedback' : 'Open-loop fixed timer'}\nrelay_clicks  = ${clicks} switches in 2 hours ${clicks > 60 ? '(CHATTER!)' : ''}\nfinal_temp    = ${finalT.toFixed(1)} °C (error ${(finalT - sp).toFixed(1)} °C)`,
      };
    },
  },

  'sensor-fusion': {
    defaults: { speed_kmh: 72, obstacle_m: 60, sensors: [58, 60, 150], median_vote: true },
    code: `# Obstacle braking with 1 faulty sensor
speed_kmh = 72
obstacle_m = 60         # true distance (m)
sensors = [58, 60, 150] # cam=150m lied!
median_vote = True      # False trusts faulty #3`,
    presets: [
      { label: 'Median Fusion (Safe)', code: 'speed_kmh = 72\nobstacle_m = 60\nsensors = [58, 60, 150]\nmedian_vote = True' },
      { label: 'Trust Lying Camera', code: 'speed_kmh = 72\nobstacle_m = 60\nsensors = [58, 60, 150]\nmedian_vote = False' },
      { label: 'Speeding 108 km/h', code: 'speed_kmh = 108\nobstacle_m = 60\nsensors = [58, 60, 150]\nmedian_vote = True' },
    ],
    run(v) {
      const spd = clamp(num(v.speed_kmh, 72), 20, 160) / 3.6;
      const obs = clamp(num(v.obstacle_m, 60), 10, 150);
      const sArr = arr(v.sensors, [58, 60, 150]);
      const medVote = bool(v.median_vote, true);
      const est = medVote ? [...sArr].sort((a, b) => a - b)[Math.floor(sArr.length / 2)] : sArr[sArr.length - 1];
      const stopDist = (spd * spd) / (2 * 6.5) + spd * 0.4;
      const brakeStart = est - stopDist;
      const pts: [number, number][] = [];
      for (let x = 0; x <= obs + 10; x += 2) {
        if (x < Math.max(0, brakeStart)) pts.push([x, spd * 3.6]);
        else {
          const d = x - Math.max(0, brakeStart);
          const vRem = Math.sqrt(Math.max(0, spd * spd - 2 * 6.5 * Math.max(0, d - spd * 0.4)));
          pts.push([x, vRem * 3.6]);
        }
      }
      const impact = pts.find(([x, y]) => x >= obs && y > 1)?.[1] ?? 0;
      return {
        svg: renderLinePlot({
          title: impact > 1 ? `IMPACT at ${Math.round(impact)} km/h!` : 'Safe Stop Before Obstacle',
          xLabel: 'Distance travelled (m)',
          yLabel: 'Speed (km/h)',
          xMin: 0,
          xMax: obs + 10,
          yMin: 0,
          yMax: spd * 3.6 * 1.15,
          series: [{ name: medVote ? 'Median-voted brake' : 'Single faulty sensor', color: impact > 1 ? O : G, pts }],
          refs: [{ axis: 'x', val: obs, label: `Obstacle ${obs}m`, color: B }],
        }),
        out: `sensor_readings = [${sArr.join(', ')}] m\nbelieved_dist   = ${est} m (true=${obs} m)\nstopping_dist   = ${stopDist.toFixed(1)} m\noutcome         = ${impact > 1 ? `CRASH at ${Math.round(impact)} km/h` : 'Stopped safely before obstacle!'}`,
      };
    },
  },

  // ---------------- A1.4 ----------------
  'jit-crossover': {
    defaults: { compile_ms: 380, aot_step_ms: 0.08, interp_step_ms: 1.45, jit_warmup_n: 150, jit_compile_ms: 110, jit_step_ms: 0.11, N: 500 },
    code: `# Edit translator costs & inspect crossovers
compile_ms = 380
aot_step_ms = 0.08
interp_step_ms = 1.45
jit_warmup_n = 150
jit_compile_ms = 110
jit_step_ms = 0.11
N = 500`,
    presets: [
      { label: 'Medium Loop (N=500)', code: 'compile_ms = 380\naot_step_ms = 0.08\ninterp_step_ms = 1.45\njit_warmup_n = 150\njit_compile_ms = 110\njit_step_ms = 0.11\nN = 500' },
      { label: 'Quick Script (N=60)', code: 'compile_ms = 380\naot_step_ms = 0.08\ninterp_step_ms = 1.45\njit_warmup_n = 150\njit_compile_ms = 110\njit_step_ms = 0.11\nN = 60' },
      { label: 'Massive Scale (N=2500)', code: 'compile_ms = 380\naot_step_ms = 0.08\ninterp_step_ms = 1.45\njit_warmup_n = 150\njit_compile_ms = 110\njit_step_ms = 0.11\nN = 2500' },
    ],
    run(v) {
      const cMs = Math.max(0, num(v.compile_ms, 380));
      const aStep = Math.max(0.01, num(v.aot_step_ms, 0.08));
      const iStep = Math.max(0.01, num(v.interp_step_ms, 1.45));
      const jN = Math.max(10, num(v.jit_warmup_n, 150));
      const jC = Math.max(0, num(v.jit_compile_ms, 110));
      const jStep = Math.max(0.01, num(v.jit_step_ms, 0.11));
      const curN = clamp(num(v.N, 500), 10, 3000);
      const maxX = Math.max(1000, curN * 1.15);
      const tAot = (n: number) => cMs + n * aStep;
      const tInt = (n: number) => 5 + n * iStep;
      const tJit = (n: number) => 95 + Math.min(n, jN) * 0.65 + (n > jN ? jC + (n - jN) * jStep : 0);
      const aPts: [number, number][] = [];
      const iPts: [number, number][] = [];
      const jPts: [number, number][] = [];
      for (let x = 0; x <= maxX; x += maxX / 40) {
        aPts.push([x, tAot(x)]);
        iPts.push([x, tInt(x)]);
        jPts.push([x, tJit(x)]);
      }
      const winner = [
        ['AOT Compiler', tAot(curN)],
        ['Interpreter', tInt(curN)],
        ['Bytecode + JIT', tJit(curN)],
      ].sort((a, b) => Number(a[1]) - Number(b[1]))[0][0];
      return {
        svg: renderLinePlot({
          title: 'Total Time (Build + Run) vs Iterations N',
          xLabel: 'Loop iterations N',
          yLabel: 'Total time (ms)',
          xMin: 0,
          xMax: maxX,
          yMin: 0,
          yMax: Math.max(tAot(maxX), tInt(maxX), tJit(maxX)) * 1.05,
          series: [
            { name: 'AOT Compiler', color: G, pts: aPts },
            { name: 'Bytecode + JIT', color: B, pts: jPts },
            { name: 'Pure Interpreter', color: O, pts: iPts },
          ],
          refs: [{ axis: 'x', val: curN, label: `N=${Math.round(curN)}`, color: S }],
        }),
        out: `at N = ${Math.round(curN)}:\n  AOT Compiler   = ${tAot(curN).toFixed(1)} ms\n  Bytecode + JIT = ${tJit(curN).toFixed(1)} ms\n  Interpreter    = ${tInt(curN).toFixed(1)} ms\nfastest_here     = ${winner}`,
      };
    },
  },
};

export function mountLab(host: HTMLElement, id: string): void {
  const spec = A1_LABS[id] ?? B1_LABS[id];
  if (!spec) {
    host.innerHTML = `<p class="lab-note">Unknown lab: ${id}</p>`;
    return;
  }

  host.replaceChildren();

  const presetsEl = document.createElement('div');
  presetsEl.className = 'wb-presets';

  const grid = document.createElement('div');
  grid.className = 'wb-grid-2';

  const editorWrap = document.createElement('div');
  editorWrap.className = 'wb-editor-wrap';

  const editor = document.createElement('textarea');
  editor.className = 'wb-code';
  editor.spellcheck = false;
  editor.value = spec.code;
  editor.setAttribute('aria-label', `Editable Python experiment code for ${id}`);

  const actions = document.createElement('div');
  actions.className = 'wb-actions';
  const runBtn = document.createElement('button');
  runBtn.type = 'button';
  runBtn.className = 'wb-run';
  runBtn.textContent = '▶ Run & Plot';
  const resetBtn = document.createElement('button');
  resetBtn.type = 'button';
  resetBtn.className = 'wb-reset';
  resetBtn.textContent = '↺ Reset';
  actions.append(runBtn, resetBtn);

  const outEl = document.createElement('pre');
  outEl.className = 'wb-out';

  const plotWrap = document.createElement('div');
  plotWrap.className = 'wb-plot-wrap';

  editor.setAttribute('wrap', 'off');

  const statusEl = document.createElement('span');
  statusEl.className = 'wb-status';
  statusEl.setAttribute('aria-live', 'polite');
  actions.append(statusEl);

  const logEl = document.createElement('ol');
  logEl.className = 'wb-log';
  const logWrap = document.createElement('div');
  logWrap.className = 'wb-log-wrap';
  const logHead = document.createElement('p');
  logHead.className = 'wb-log-head';
  logHead.textContent = 'Trial log — what you changed';
  logWrap.append(logHead, logEl);
  logWrap.hidden = true;

  const plotCol = document.createElement('div');
  plotCol.className = 'wb-plot-col';
  const ghostNote = document.createElement('p');
  ghostNote.className = 'wb-ghost-note';
  ghostNote.hidden = true;
  ghostNote.textContent = 'Faded purple dashes = your previous trial';
  plotCol.append(plotWrap, ghostNote);

  let prevVals: Record<string, PyVal> | null = null;
  let prevSvg = '';
  let trial = 0;

  const fmtVal = (v: PyVal) => (Array.isArray(v) ? `[${v.join(', ')}]` : typeof v === 'boolean' ? (v ? 'True' : 'False') : String(v));

  /** Overlay last trial's lines/bars as a faded ghost, only if the axes are unchanged. */
  const addGhost = (oldSvg: string): boolean => {
    if (!oldSvg) return false;
    const tmp = document.createElement('div');
    tmp.innerHTML = oldSvg;
    const oldEl = tmp.querySelector('svg');
    const newEl = plotWrap.querySelector('svg');
    if (!oldEl || !newEl) return false;
    const ticks = (el: Element) => [...el.querySelectorAll('.wb-tick')].map((t) => t.textContent).join('|');
    if (ticks(oldEl) !== ticks(newEl)) return false;
    const shapes = [...oldEl.querySelectorAll('polyline, rect:not(.wb-bg)')];
    if (!shapes.length) return false;
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('class', 'wb-ghost');
    for (const s of shapes) {
      const c = s.cloneNode(true) as SVGElement;
      if (c.tagName === 'polyline') c.setAttribute('stroke', '#a78bfa');
      else {
        c.setAttribute('fill', 'none');
        c.setAttribute('stroke', '#a78bfa');
        c.setAttribute('stroke-dasharray', '3 3');
      }
      g.append(c);
    }
    const bg = newEl.querySelector('.wb-bg');
    if (bg?.nextSibling) newEl.insertBefore(g, bg.nextSibling);
    else newEl.prepend(g);
    return true;
  };

  const execute = (source: 'live' | 'run' | 'preset' | 'reset' | 'init' = 'run') => {
    const { vals, warnings } = parsePyBindings(editor.value, spec.defaults);
    const changes: string[] = [];
    if (prevVals) {
      for (const k of Object.keys(spec.defaults)) {
        if (fmtVal(prevVals[k]) !== fmtVal(vals[k])) changes.push(`${k}: ${fmtVal(prevVals[k])} → ${fmtVal(vals[k])}`);
      }
    }
    const res = spec.run(vals);
    const oldSvg = prevSvg;
    plotWrap.innerHTML = res.svg;
    const ghosted = changes.length > 0 && addGhost(oldSvg);
    ghostNote.hidden = !ghosted;

    trial += 1;
    outEl.textContent =
      `>>> run #${trial}${changes.length ? `   (changed ${changes.length} value${changes.length > 1 ? 's' : ''})` : ''}\n` +
      (warnings.length ? `Warnings:\n- ${warnings.join('\n- ')}\n\n` : '') +
      res.out;

    // flash feedback so every run is visibly acknowledged
    for (const el of [plotWrap, outEl]) {
      el.classList.remove('wb-flash');
      void (el as HTMLElement).offsetWidth;
      el.classList.add('wb-flash');
    }

    if (source === 'init') statusEl.textContent = 'Edit any number — the graph redraws as you type.';
    else if (changes.length) statusEl.textContent = `Updated: ${changes.join(', ')}`;
    else statusEl.textContent = source === 'run' ? 'Same values as last run — change a number to see the graph move.' : 'Re-ran the model.';

    if (changes.length && source !== 'init') {
      const firstLine = res.out.split('\n').slice(-1)[0] ?? '';
      const li = document.createElement('li');
      li.innerHTML = '';
      const a = document.createElement('strong');
      a.textContent = `Trial ${trial}: `;
      const b = document.createElement('span');
      b.textContent = `${changes.join(' · ')}  ⇒  ${firstLine.trim()}`;
      li.append(a, b);
      logEl.prepend(li);
      while (logEl.children.length > 6) logEl.lastElementChild?.remove();
      logWrap.hidden = false;
    }

    prevVals = vals;
    prevSvg = res.svg;
  };

  let liveTimer = 0;
  editor.addEventListener('input', () => {
    window.clearTimeout(liveTimer);
    statusEl.textContent = 'Typing…';
    liveTimer = window.setTimeout(() => execute('live'), 450);
  });
  editor.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      window.clearTimeout(liveTimer);
      execute('run');
    }
  });

  for (const p of spec.presets) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'wb-preset';
    b.textContent = p.label;
    b.addEventListener('click', () => {
      editor.value = p.code;
      for (const other of presetsEl.querySelectorAll('.wb-preset')) other.classList.toggle('is-on', other === b);
      execute('preset');
    });
    presetsEl.append(b);
  }

  runBtn.addEventListener('click', () => {
    window.clearTimeout(liveTimer);
    execute('run');
  });
  resetBtn.addEventListener('click', () => {
    editor.value = spec.code;
    for (const other of presetsEl.querySelectorAll('.wb-preset')) other.classList.remove('is-on');
    execute('reset');
  });

  editorWrap.append(editor, actions, outEl);
  grid.append(editorWrap, plotCol);
  host.append(presetsEl, grid, logWrap);
  execute('init');
}
