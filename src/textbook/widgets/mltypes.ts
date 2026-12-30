import { box, C, note, readouts, row, seg, svg, text } from '../kit';

/** ML paradigms & compute/energy budget estimator across Laptop, Edge NPU, Cloud GPU and HPC/TPU Pod. */
export default function (host: HTMLElement) {
  type TaskKey = 'tabular' | 'vision' | 'rover' | 'llm';
  let task: TaskKey = 'vision';
  let phase: 'train' | 'infer' = 'train';
  let transfer = false;

  const TASKS: Record<TaskKey, { name: string; paradigm: string; trainGflops: number; inferGflops: number; vramGb: number; why: string }> = {
    tabular: {
      name: '1,200 hospital blood panels',
      paradigm: 'Supervised (Decision tree / Regression)',
      trainGflops: 0.4,
      inferGflops: 0.0001,
      vramGb: 0.05,
      why: 'Small structured table with labelled outcomes: trains in milliseconds on a laptop CPU and stays human-interpretable.',
    },
    vision: {
      name: '40,000 field crop-pest photos',
      paradigm: 'Supervised Deep Learning (CNN)',
      trainGflops: 450000,
      inferGflops: 0.8,
      vramGb: 12,
      why: 'High-dimensional pixel grids: training needs GPU matrix throughput, while field inference fits on a solar-powered edge camera!',
    },
    rover: {
      name: 'Warehouse robot navigation',
      paradigm: 'Reinforcement Learning',
      trainGflops: 180000,
      inferGflops: 0.05,
      vramGb: 4,
      why: 'No labelled “right move” exists: the agent simulates millions of trial-and-error episodes in the cloud, then runs the learned policy on an onboard chip.',
    },
    llm: {
      name: '20-billion-weight scientific LM',
      paradigm: 'Self-supervised Deep Learning',
      trainGflops: 1.8e9,
      inferGflops: 40,
      vramGb: 48,
      why: '48 GB just to hold the weights in 16-bit precision! Neither a laptop nor a single consumer card has enough memory: requires an HPC / TPU cluster.',
    },
  };

  // Hardware: [label, GFLOP/s, RAM/VRAM GB, Watts]
  const HW: [string, number, number, number][] = [
    ['Standard laptop CPU', 80, 16, 28],
    ['Edge device NPU', 120, 4, 5],
    ['Cloud GPU server', 35000, 80, 400],
    ['TPU / HPC cluster (64×)', 2200000, 4096, 18000],
  ];

  const pic = svg(680, 195, 'Logarithmic comparison of execution time across four hardware platforms', 480);
  const r = readouts('ML paradigm', 'Compute work', 'Memory needed', 'Recommended platform');
  const n = note();

  const fmtTime = (sec: number) =>
    sec < 0.001 ? '< 1 ms' : sec < 1 ? `${(sec * 1000).toFixed(0)} ms` : sec < 90 ? `${sec.toFixed(1)} s` : sec < 5400 ? `${(sec / 60).toFixed(1)} min` : sec < 172800 ? `${(sec / 3600).toFixed(1)} h` : `${(sec / 86400).toFixed(0)} days`;

  const fmtEnergy = (wh: number) => (wh < 1 ? `${(wh * 1000).toFixed(1)} mWh` : wh < 1000 ? `${wh.toFixed(1)} Wh` : `${(wh / 1000).toFixed(1)} kWh`);

  const draw = () => {
    const t = TASKS[task];
    const factor = phase === 'train' && transfer && (task === 'vision' || task === 'llm') ? 0.02 : 1;
    const gflops = (phase === 'train' ? t.trainGflops : t.inferGflops) * factor;
    const mem = phase === 'infer' ? Math.max(0.02, t.vramGb * 0.5) : t.vramGb * (transfer ? 0.6 : 1);

    let o = text(14, 20, `${phase === 'train' ? 'Training' : 'Single prediction (inference)'} time & energy across hardware (log scale):`, 'small', 'start');

    HW.forEach(([label, speed, capGb, watts], idx) => {
      const y = 34 + idx * 38;
      const fits = capGb >= mem;
      const sec = gflops / speed;
      const wh = (watts * sec) / 3600;
      o += text(14, y + 20, `${label} (${capGb} GB)`, 'small', 'start');
      if (!fits) {
        o += box(210, y + 2, 340, 26, '#f3e8ff', C.purple, 1.5, 6);
        o += text(380, y + 19, `OUT OF MEMORY (needs ${mem.toFixed(1)} GB)`, 'mono small');
      } else {
        // Log bar mapping 1e-4 s .. 1e7 s onto 18..330 px
        const logV = Math.max(-4, Math.min(7, Math.log10(Math.max(1e-4, sec))));
        const bw = 20 + ((logV + 4) / 11) * 315;
        const good = sec < 300;
        o += box(210, y + 2, bw, 26, good ? C.neon : C.sun, good ? C.green : C.amber, 1.5, 6);
        o += text(218 + bw, y + 19, `${fmtTime(sec)} · ${fmtEnergy(wh)}`, 'mono small', 'start');
      }
    });

    pic.draw(o);

    let rec = 'Laptop CPU';
    if (phase === 'infer' && (task === 'vision' || task === 'rover')) rec = 'Edge device NPU (low latency & privacy)';
    else if (task === 'llm') rec = phase === 'train' && !transfer ? 'TPU / HPC cluster' : 'Cloud GPU server';
    else if (phase === 'train' && (task === 'vision' || task === 'rover')) rec = 'Cloud GPU (rent while training)';

    r.set({
      'ML paradigm': t.paradigm.split(' (')[0],
      'Compute work': gflops >= 1e6 ? `${(gflops / 1e6).toFixed(1)} PFLOP` : gflops >= 1000 ? `${(gflops / 1000).toFixed(1)} TFLOP` : `${gflops.toFixed(2)} GFLOP`,
      'Memory needed': `${mem < 0.1 ? '< 0.1' : mem.toFixed(1)} GB`,
      'Recommended platform': rec,
    });

    const tlNote =
      phase === 'train' && transfer && (task === 'vision' || task === 'llm')
        ? ' <strong>Transfer learning</strong> froze the early layers and fine-tuned only the final layers, cutting training compute and energy by ~98%!'
        : '';
    n.set(`<strong>${t.paradigm}.</strong> ${t.why}${tlNote}`);
  };

  host.append(
    row(
      seg('Scenario', [['tabular', 'Blood tests'], ['vision', 'Pest camera'], ['rover', 'Robot rover'], ['llm', '20B foundation']], task, (v) => { task = v; draw(); }),
      seg('Stage', [['train', 'Training'], ['infer', 'Inference (1 input)']], phase, (v) => { phase = v; draw(); }),
      seg('Transfer learning', [['no', 'From scratch'], ['yes', 'Fine-tune pretrained']], 'no', (v) => { transfer = v === 'yes'; draw(); }),
    ),
    pic.wrap,
    r.el,
    n.el,
  );
  draw();
}
