import { box, C, line, note, range, readouts, row, seg, svg, text } from '../kit';

/** Latency vs throughput: 4 fast CPU cores vs 128 parallel GPU lanes + PCIe transfer cost. */
export default function (host: HTMLElement) {
  const SIZES = [16, 64, 256, 1024, 4096, 16384];
  let sIdx = 3;
  let branch = 0; // % of divergent branches (1 = no divergence, higher serializes GPU warps)
  let task: 'simd' | 'chain' = 'simd';
  const pic = svg(680, 230, 'Timeline comparing CPU execution against PCIe data transfer plus GPU kernel execution', 480);
  const r = readouts('Items (N)', 'CPU time', 'GPU transfer + compute', 'Faster choice');
  const n = note();

  const draw = () => {
    const N = SIZES[sIdx];
    // CPU: 4 cores if independent, 1 core if sequential dependency chain; 2.5 ns per item per active core + branch penalty
    const cpuCores = task === 'chain' ? 1 : 4;
    const cpuBranchFactor = 1 + (branch / 100) * 0.25; // branch predictor handles most
    const cpuNs = (N / cpuCores) * 4 * cpuBranchFactor;

    // GPU: PCIe copy latency (1200 ns fixed handshake + 0.35 ns/item) + kernel launch (600 ns)
    // Compute: if chain, only 1 lane works slowly (18 ns/item)! If SIMD, 128 lanes at 18 ns/batch, serialized by warp divergence
    const transferNs = 1200 + N * 0.35;
    const warpPenalty = 1 + (branch / 100) * 5.5;
    const gpuComputeNs = task === 'chain' ? N * 18 : Math.ceil(N / 128) * 18 * warpPenalty + 600;
    const gpuTotalNs = transferNs + gpuComputeNs;

    const maxNs = Math.max(cpuNs, gpuTotalNs, 1);
    const W = 425;
    const bar = (v: number) => Math.max(3, (v / maxNs) * W);

    let o = text(16, 32, 'CPU (4 fast cores)', '', 'start');
    o += box(165, 14, bar(cpuNs), 28, C.purple, C.night, 1.5, 5);
    o += text(165 + bar(cpuNs) + 8, 33, fmt(cpuNs), 'mono small', 'start');

    o += text(16, 92, 'GPU (128 SIMD lanes)', '', 'start');
    const tw = bar(transferNs);
    const cw = bar(gpuComputeNs);
    o += box(165, 74, tw, 28, C.sun, C.amber, 1.5, 5);
    o += box(165 + tw, 74, cw, 28, C.neon, C.green, 1.5, 5);
    o += text(165 + tw + cw + 8, 93, fmt(gpuTotalNs), 'mono small', 'start');

    // Core grid miniature at bottom
    o += box(16, 132, 305, 84, C.night, C.purple, 1.5, 10) + text(28, 152, 'CPU: big caches + branch predictors', 'small neon', 'start');
    for (let i = 0; i < 4; i++) {
      const active = task === 'simd' || i === 0;
      o += box(28 + i * 70, 162, 58, 42, active ? '#2d1b4e' : '#120a20', active ? C.neon : '#4c3a6e', 1.5, 6) + text(57 + i * 70, 188, `Core ${i + 1}`, 'mono small pale');
    }
    o += box(345, 132, 320, 84, C.night, C.green, 1.5, 10) + text(357, 152, 'GPU: 128 arithmetic lanes + PCIe bus', 'small neon', 'start');
    for (let rowIdx = 0; rowIdx < 3; rowIdx++) {
      for (let colIdx = 0; colIdx < 16; colIdx++) {
        const active = task === 'simd' ? (colIdx % 8 === 0 || branch < (16 - colIdx) * 7) : rowIdx === 0 && colIdx === 0;
        o += `<rect x="${357 + colIdx * 18.5}" y="${162 + rowIdx * 15}" width="14" height="11" rx="2" fill="${active ? C.neon : '#241738'}"/>`;
      }
    }
    o += line(165, 114, 165 + tw, 114, C.amber, 2) + text(165 + tw / 2, 125, 'bus copy', 'small');
    if (cw > 44) o += text(165 + tw + cw / 2, 125, 'parallel math', 'small');
    pic.draw(o);

    const speedup = cpuNs / gpuTotalNs;
    r.set({
      'Items (N)': N.toLocaleString('en'),
      'CPU time': fmt(cpuNs),
      'GPU transfer + compute': `${fmt(transferNs)} + ${fmt(gpuComputeNs)}`,
      'Faster choice': speedup >= 1.05 ? `GPU (${speedup.toFixed(1)}×)` : speedup <= 0.95 ? `CPU (${(1 / speedup).toFixed(1)}×)` : 'Tie',
    });

    if (task === 'chain') {
      n.set('<strong>Serial dependency chain.</strong> Each step needs the result of the step before it, so 127 of the GPU’s 128 lanes sit idle while one slow lane works—and you still paid to copy the data across the bus.');
    } else if (gpuTotalNs > cpuNs) {
      n.set(`<strong>CPU wins here.</strong> Copying ${N.toLocaleString('en')} values to GPU memory (${fmt(transferNs)}) and launching the kernel costs more time than 4 fast CPU cores need to finish the whole job.`);
    } else {
      n.set(`<strong>GPU wins by ${speedup.toFixed(1)}×.</strong> Once ${N.toLocaleString('en')} independent calculations fill all 128 lanes, high throughput dwarfs the initial ${fmt(transferNs)} bus transfer${branch > 30 ? ', even with if/else warp divergence slowing the lanes' : ''}.`);
    }
  };

  const fmt = (ns: number) => (ns < 1000 ? `${Math.round(ns)} ns` : `${(ns / 1000).toFixed(1)} µs`);

  host.append(
    row(
      seg('Workload structure', [['simd', 'Data-parallel (pixels / matrices)'], ['chain', 'Dependent chain (step needs previous)']], task, (v) => { task = v; draw(); }),
      range('Data size N', 0, SIZES.length - 1, 1, sIdx, (v) => { sIdx = v; draw(); }, (v) => SIZES[v].toLocaleString('en')),
      range('Branching (if/else divergence)', 0, 100, 10, branch, (v) => { branch = v; draw(); }, (v) => `${v}%`),
    ),
    pic.wrap,
    r.el,
    n.el,
  );
  draw();
}
