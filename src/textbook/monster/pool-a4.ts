import { codeBlock, mcq, pick, q, randInt, type MonsterTemplate } from './types';

const ML_DOMAINS = [
  'Hospital radiology',
  'Wildlife camera-trap',
  'E-commerce fraud',
  'Airline predictive maintenance',
  'School learning analytics',
  'Library book recommendation',
  'Smart-farm crop monitoring',
  'Warehouse robotics',
] as const;

const round2 = (n: number): number => Math.round(n * 100) / 100;
const round1 = (n: number): number => Math.round(n * 10) / 10;

export const POOL_A4: MonsterTemplate[] = [
  // ===========================================================================
  // SECTION A4.1 — Machine Learning Types & Hardware (20, all SL)
  // Topics: A4.1.1–A4.1.2 | Diffs: 4 easy, 4 medium, 4 hard, 4 brutal, 4 nightmare
  // Kinds: 10 mcq, 5 short, 5 structured
  // ===========================================================================
  q('a4-1-01', 'A4.1', 'A4.1.1', 'SL', 'easy', 1, ['ml-types', 'supervised-unsupervised-rl'], (rng) => {
    const task = pick(rng, [
      { desc: 'training a model on 20,000 emails labelled "spam" or "ham" to classify future mail', ans: 'Supervised learning' },
      { desc: 'grouping 50,000 unlabelled supermarket shoppers by similar purchasing habits', ans: 'Unsupervised learning' },
      { desc: 'training a delivery drone to navigate obstacles by earning +10 for reaching the target and −5 for collisions', ans: 'Reinforcement learning' },
      { desc: 'predicting house prices from past sales that include square metres and final sale price', ans: 'Supervised learning' },
    ]);
    const dist = ['Supervised learning', 'Unsupervised learning', 'Reinforcement learning', 'Rule-based sorting'].filter((x) => x !== task.ans) as [string, string, string];
    return mcq(rng, `Which machine learning paradigm BEST describes <em>${task.desc}</em>?`, task.ans, dist, [`<strong>${task.ans}</strong>: matches the presence of labels, no labels, or reward signals.`]);
  }),

  q('a4-1-02', 'A4.1', 'A4.1.1', 'SL', 'easy', 1, ['deep-learning', 'transfer-learning'], (rng) => {
    const dom = pick(rng, ML_DOMAINS);
    const isTL = randInt(rng, 0, 1) === 1;
    if (isTL) {
      return mcq(
        rng,
        `A <strong>${dom}</strong> team starts from a model pretrained on millions of general photos and fine-tunes only the last layers on 500 domain images. What technique is this?`,
        'Transfer learning.',
        ['Reinforcement learning.', 'Unsupervised clustering.', 'Feature imputation.'],
        ['Transfer learning reuses representations learned on a large source task to accelerate learning on a smaller target task.'],
      );
    }
    return mcq(
      rng,
      `A <strong>${dom}</strong> system learns features automatically through many stacked layers of artificial neurons from a massive dataset. What is this called?`,
      'Deep learning.',
      ['Linear regression.', 'Transfer learning.', 'Decision-tree pruning.'],
      ['Deep learning uses multi-layer (deep) neural networks, typically trained on large datasets such as images, audio, or text.'],
    );
  }),

  q('a4-1-03', 'A4.1', 'A4.1.2', 'SL', 'easy', 1, ['hardware', 'ml-silicon'], (rng) => {
    const item = pick(rng, [
      { desc: 'running facial-unlock inference instantly on a smartphone with poor connectivity and strict privacy', ans: 'Edge device' },
      { desc: 'a custom chip manufactured exclusively for one neural-network matrix workload at maximum efficiency, never reprogrammed', ans: 'ASIC (or TPU)' },
      { desc: 'a chip whose hardware circuits can be rewired after manufacture for ultra-low-latency changing designs', ans: 'FPGA' },
      { desc: 'a student training a 1,000-row house-price regression table locally', ans: 'Standard laptop (CPU)' },
    ]);
    const dist = ['Edge device', 'ASIC (or TPU)', 'FPGA', 'Standard laptop (CPU)'].filter((x) => x !== item.ans) as [string, string, string];
    return mcq(rng, `Which hardware platform BEST suits <em>${item.desc}</em>?`, item.ans, dist, [`<strong>${item.ans}</strong> matches those compute, latency, flexibility, and privacy requirements.`]);
  }),

  q('a4-1-04', 'A4.1', 'A4.1.2', 'SL', 'easy', 2, ['storage', 'dataset-size'], (rng) => {
    const dom = pick(rng, ML_DOMAINS);
    const numFiles = randInt(rng, 4, 12) * 1000;
    const kbPerFile = pick(rng, [250, 500, 750]);
    const totalGb = round2((numFiles * kbPerFile) / 1_000_000);
    return {
      kind: 'short',
      prompt: `A <strong>${dom}</strong> dataset contains <strong>${numFiles.toLocaleString('en-US')}</strong> images, each averaging <strong>${kbPerFile} KB</strong>. How many <strong>gigabytes (GB, using 1 GB = 1,000,000 KB)</strong> of storage are required?`,
      placeholder: 'e.g. 2.5',
      unitLabel: 'GB',
      accepted: [String(totalGb), totalGb.toFixed(1), totalGb.toFixed(2)],
      numeric: { value: totalGb, tolerance: 0.05 },
      markscheme: [`${numFiles.toLocaleString('en-US')} × ${kbPerFile} KB = ${(numFiles * kbPerFile).toLocaleString('en-US')} KB = <strong>${totalGb} GB</strong>.`],
    };
  }),

  q('a4-1-05', 'A4.1', 'A4.1.1', 'SL', 'medium', 2, ['inductive-vs-deductive'], (rng) => {
    const dom = pick(rng, ML_DOMAINS);
    return mcq(
      rng,
      `How does machine learning for a <strong>${dom}</strong> problem differ fundamentally from traditional rule-based programming?`,
      'Traditional programming is deductive (humans write explicit rules to produce outputs), whereas ML is inductive (algorithms infer patterns/rules from data examples).',
      [
        'Machine learning cannot run on digital binary processors.',
        'Traditional programming requires labelled training data before compiling.',
        'Machine learning always guarantees 100% accuracy on unseen inputs.',
      ],
      ['Deductive programming encodes rules manually; inductive ML fits parameters from empirical data and checks generalization on unseen data.'],
    );
  }),

  q('a4-1-06', 'A4.1', 'A4.1.1', 'SL', 'medium', 2, ['transfer-learning', 'features'], (rng) => {
    const dom = pick(rng, ML_DOMAINS);
    return mcq(
      rng,
      `Why do the early layers of a pretrained image classifier transfer effectively to a new <strong>${dom}</strong> task with very few labelled samples?`,
      'Early layers learn general visual primitives (edges, gradients, textures, simple shapes) that appear across almost all photographic tasks.',
      [
        'Early layers memorize the exact filenames of the target dataset.',
        'Transfer learning replaces every image with a single average pixel.',
        'Pretrained models remove the need for any validation or test set.',
      ],
      ['Low-level visual features (edges/textures) are shared across domains, so only task-specific final layers need retraining.'],
    );
  }),

  q('a4-1-07', 'A4.1', 'A4.1.2', 'SL', 'medium', 2, ['model-memory', 'parameters'], (rng) => {
    const billions = pick(rng, [7, 8, 12, 16, 20]);
    const precision = pick(rng, [
      { label: 'FP32 (4 bytes per parameter)', bytes: 4 },
      { label: 'FP16 (2 bytes per parameter)', bytes: 2 },
      { label: 'INT8 (1 byte per parameter)', bytes: 1 },
    ]);
    const gb = billions * precision.bytes;
    return {
      kind: 'short',
      prompt: `A neural network has <strong>${billions} billion</strong> parameters stored in <strong>${precision.label}</strong>. Ignoring runtime overhead, how many <strong>GB</strong> (using 1 GB = 1 billion bytes) of memory are required just to hold the weights?`,
      placeholder: 'Enter GB',
      unitLabel: 'GB',
      accepted: [String(gb)],
      numeric: { value: gb, tolerance: 0 },
      markscheme: [`${billions}B × ${precision.bytes} B/param = <strong>${gb} GB</strong>.`],
    };
  }),

  q('a4-1-08', 'A4.1', 'A4.1.1', 'SL', 'medium', 4, ['supervised-vs-unsupervised', 'distinguish'], (rng) => {
    const dom = pick(rng, ML_DOMAINS);
    return {
      kind: 'structured',
      prompt: `In the context of <strong>${dom}</strong>, distinguish between <strong>supervised learning</strong> and <strong>unsupervised learning</strong>, giving one concrete application of each.`,
      rubric: [
        {
          point: 'Supervised learning trains on labelled data (input-output pairs with known right answers).',
          keywords: ['label', 'right answer', 'target', 'known outcome', 'tagged'],
        },
        {
          point: 'Unsupervised learning discovers hidden structure/groups in unlabelled data.',
          keywords: ['unlabel', 'no label', 'without label', 'structure', 'pattern', 'group'],
        },
        {
          point: 'Gives a valid supervised application (classification or regression).',
          keywords: ['classif', 'regress', 'predict', 'spam', 'diagnos', 'detect', 'tumour', 'price'],
        },
        {
          point: 'Gives a valid unsupervised application (clustering or association rules).',
          keywords: ['cluster', 'segment', 'association', 'basket', 'anomal', 'group'],
        },
      ],
    };
  }),

  q('a4-1-09', 'A4.1', 'A4.1.2', 'SL', 'hard', 2, ['training-vs-inference'], (rng) => {
    const dom = pick(rng, ML_DOMAINS);
    return mcq(
      rng,
      `A <strong>${dom}</strong> model takes 3 weeks to train on a cloud GPU cluster, yet runs predictions in 15 milliseconds on a handheld device. Why is <strong>training</strong> far more computationally demanding than <strong>inference</strong>?`,
      'Training iterates repeatedly over large datasets performing both forward passes and gradient/weight updates (backpropagation), while inference executes a single forward pass per input.',
      [
        'Inference deletes half of the neural network layers automatically.',
        'Training must run strictly on a single CPU core with no parallelism.',
        'Inference never uses multiplication or addition.',
      ],
      ['Training runs millions/billions of forward + backward parameter-update passes; inference runs one lightweight forward pass per sample.'],
    );
  }),

  q('a4-1-10', 'A4.1', 'A4.1.2', 'SL', 'hard', 2, ['fpga-vs-asic-vs-gpu'], (rng) => {
    const dom = pick(rng, ML_DOMAINS);
    return mcq(
      rng,
      `For a <strong>${dom}</strong> project, which statement accurately compares <strong>GPU</strong>, <strong>FPGA</strong>, and <strong>ASIC</strong> hardware?`,
      'GPUs offer flexible high-throughput parallel compute; FPGAs offer reconfigurable low-latency circuits; ASICs offer peak speed/efficiency for one fixed workload but cannot be reprogrammed.',
      [
        'ASICs can be freely rewired every week for completely unrelated algorithms.',
        'FPGAs are designed solely for disk storage and have zero logic gates.',
        'GPUs run strictly sequentially on one arithmetic core at a time.',
      ],
      ['Efficiency peaks on ASICs (fixed purpose), flexibility peaks on CPUs/GPUs, and FPGAs sit in between with post-fabrication reconfigurability.'],
    );
  }),

  q('a4-1-11', 'A4.1', 'A4.1.1', 'SL', 'hard', 3, ['transfer-learning', 'math'], (rng) => {
    const baseM = pick(rng, [20, 40, 50, 80, 100]);
    const headM = pick(rng, [2, 4, 5, 10]);
    const totalM = baseM + headM;
    const pctSaved = round1((baseM / totalM) * 100);
    return {
      kind: 'short',
      prompt: `A pretrained vision backbone contains <strong>${baseM} million</strong> frozen parameters, and a new classification head adds <strong>${headM} million</strong> trainable parameters. What <strong>percentage (%)</strong> of total model parameters do NOT need gradient updates during transfer learning? (1 decimal place)`,
      placeholder: 'e.g. 90.9',
      unitLabel: '%',
      accepted: [String(pctSaved), pctSaved.toFixed(1), `${pctSaved}%`],
      numeric: { value: pctSaved, tolerance: 0.2 },
      markscheme: [
        `Total parameters = ${baseM} + ${headM} = ${totalM} million.`,
        `Frozen share = ${baseM} ÷ ${totalM} × 100 = <strong>${pctSaved}%</strong>.`,
      ],
    };
  }),

  q('a4-1-12', 'A4.1', 'A4.1.2', 'SL', 'hard', 4, ['hardware', 'train-and-deploy'], (rng) => {
    const sc = pick(rng, [
      'remote solar-powered cameras detecting crop pests across rural fields',
      'a battery-powered hospital wearable detecting irregular heartbeats locally',
      'autonomous buoy sensors classifying whale calls far from cellular coverage',
    ]);
    return {
      kind: 'structured',
      prompt: `An organization wants to build and deploy <strong>${sc}</strong>. Suggest and justify suitable hardware for <strong>(a) training</strong> the model and <strong>(b) running inference</strong>.`,
      rubric: [
        {
          point: 'Training: cloud platform with GPUs or TPUs (or HPC).',
          keywords: ['gpu', 'tpu', 'cloud', 'hpc'],
        },
        {
          point: 'Training justification: massive parallel arithmetic needed occasionally, so renting avoids buying idle hardware.',
          keywords: ['parallel', 'rent', 'occasion', 'cost', 'scale', 'fast'],
        },
        {
          point: 'Inference: low-power edge device (embedded chip/camera/wearable).',
          keywords: ['edge', 'local', 'on-device', 'embedded', 'sensor', 'low power'],
        },
        {
          point: 'Inference justification: poor connectivity, low latency/real-time alerts, battery efficiency, and/or privacy.',
          keywords: ['connect', 'offline', 'latency', 'real-time', 'battery', 'power', 'privacy', 'bandwidth'],
        },
      ],
    };
  }),

  q('a4-1-13', 'A4.1', 'A4.1.1', 'SL', 'brutal', 2, ['ml-taxonomy', 'deep-rl'], (rng) => {
    const dom = pick(rng, ML_DOMAINS);
    return mcq(
      rng,
      `Which statement correctly explains the relationship between <strong>supervised/unsupervised/reinforcement learning</strong> and <strong>deep learning</strong> in a <strong>${dom}</strong> system?`,
      'Deep learning describes the model architecture (many neural layers) and can be combined with supervised, unsupervised, or reinforcement learning.',
      [
        'Deep learning is mutually exclusive with supervised learning because neural networks never accept labels.',
        'Reinforcement learning can only use linear regression, never neural networks.',
        'Transfer learning replaces both data and hardware entirely.',
      ],
      ['SL/UL/RL define what signal the model learns from; DL defines how the model is constructed (deep neural network); TL reuses pretrained weights.'],
    );
  }),

  q('a4-1-14', 'A4.1', 'A4.1.2', 'SL', 'brutal', 2, ['memory-wall', 'edge-limits'], (rng) => {
    const gb = pick(rng, [28, 40, 80]);
    return mcq(
      rng,
      `A quantized language model requires <strong>${gb} GB</strong> of RAM just to store its weights, and is deployed to an edge microcontroller with <strong>4 GB</strong> RAM. What happens first?`,
      'It fails to load (Out of Memory) before executing even a single arithmetic operation.',
      [
        'It runs normally at 10% of the usual frame rate.',
        'It automatically compresses itself losslessly to 2 MB inside the ALU.',
        'The CPU executes matrix multiplication directly from the cooling fan.',
      ],
      ['Model footprint must fit within device memory; memory capacity is a hard ceiling independent of compute speed.'],
    );
  }),

  q('a4-1-15', 'A4.1', 'A4.1.2', 'SL', 'brutal', 3, ['edge-bandwidth', 'math'], (rng) => {
    const cams = randInt(rng, 10, 30);
    const imgsPerCam = randInt(rng, 2, 5) * 1000;
    const kbPerImg = pick(rng, [200, 400, 500]);
    const totalGb = round2((cams * imgsPerCam * kbPerImg) / 1_000_000);
    return {
      kind: 'short',
      prompt: `A farm installs <strong>${cams}</strong> cameras capturing <strong>${imgsPerCam.toLocaleString('en-US')}</strong> images/day each (average size <strong>${kbPerImg} KB</strong>). By running pest detection on edge devices and sending only tiny text alerts instead of raw photos, roughly how many <strong>GB/day</strong> of image upload bandwidth are saved? (1 GB = 1,000,000 KB)`,
      placeholder: 'e.g. 12',
      unitLabel: 'GB',
      accepted: [String(totalGb), totalGb.toFixed(1), totalGb.toFixed(2)],
      numeric: { value: totalGb, tolerance: 0.1 },
      markscheme: [`${cams} × ${imgsPerCam.toLocaleString('en-US')} × ${kbPerImg} KB = ${(cams * imgsPerCam * kbPerImg).toLocaleString('en-US')} KB = <strong>${totalGb} GB/day</strong>.`],
    };
  }),

  q('a4-1-16', 'A4.1', 'A4.1.1', 'SL', 'brutal', 4, ['transfer-learning', 'explain'], (rng) => {
    const dom = pick(rng, ['rare retinal scans (350 labelled images)', 'endangered orchid species (400 photos)', 'welding micro-crack X-rays (280 samples)']);
    return {
      kind: 'structured',
      prompt: `A team has only <strong>${dom}</strong>. Explain why training a deep CNN from scratch will likely fail, and how <strong>transfer learning</strong> solves the problem.`,
      rubric: [
        {
          point: 'Too few samples causes overfitting / inability to learn millions of weights reliably from scratch.',
          keywords: ['too few', 'small', 'overfit', 'memoriz', 'scratch', 'millions'],
        },
        {
          point: 'Starts from a pretrained model trained on a huge general dataset (e.g., ImageNet).',
          keywords: ['pretrain', 'already trained', 'general', 'existing', 'reuse'],
        },
        {
          point: 'Retains/freezes early layers (edges, textures, shapes) and retrains/fine-tunes final classification layer(s).',
          keywords: ['edge', 'texture', 'shape', 'freeze', 'last layer', 'final layer', 'fine-tun'],
        },
        {
          point: 'Benefits: drastically less labelled data, shorter training time, and lower energy/cost.',
          keywords: ['less data', 'faster', 'time', 'energy', 'cost', 'compute'],
        },
      ],
    };
  }),

  q('a4-1-17', 'A4.1', 'A4.1.2', 'SL', 'nightmare', 2, ['quantization', 'cloud-scaling'], (rng) => {
    const count = pick(rng, ['50,000', '100,000', '250,000']);
    const device = pick(rng, ['edge cameras', 'smart doorbells', 'field sensors']);
    return mcq(
      rng,
      `A company converts its trained model weights from 32-bit floats (FP32) to 8-bit integers (INT8) before deploying to ${count} ${device}. Which combination of effects is MOST expected?`,
      '~4× smaller memory footprint, faster/lower-energy inference on edge silicon, and a small potential drop in accuracy.',
      [
        '4× larger memory footprint and guaranteed higher accuracy.',
        'Exact bitwise equivalence to FP32 with zero rounding anywhere.',
        'Elimination of the need for any training data.',
      ],
      ['Quantization shrinks each weight from 4 bytes to 1 byte (4× reduction), trading tiny precision loss for huge edge efficiency gains.'],
    );
  }),

  q('a4-1-18', 'A4.1', 'A4.1.1', 'SL', 'nightmare', 2, ['hybrid-paradigms'], (rng) => {
    const dom = pick(rng, ['autonomous warehouse robot', 'disaster-search drone', 'surgical simulator agent']);
    return mcq(
      rng,
      `A <strong>${dom}</strong> initializes its camera backbone from a pretrained ImageNet CNN, then learns steering policies by trial-and-error using distance-to-goal rewards inside a deep neural network. Which combination of paradigms is being used?`,
      'Transfer learning + Deep learning + Reinforcement learning.',
      [
        'Only unsupervised clustering.',
        'Pure rule-based deductive programming.',
        'Only supervised linear regression.',
      ],
      ['Pretrained backbone = Transfer Learning; multi-layer CNN = Deep Learning; policy improved from reward signals = Reinforcement Learning.'],
    );
  }),

  q('a4-1-19', 'A4.1', 'A4.1.2', 'SL', 'nightmare', 4, ['flops', 'training-time'], (rng) => {
    const gpus = pick(rng, [8, 16, 32, 64]);
    const tflopsPerGpu = pick(rng, [100, 200, 250]);
    const totalTflops = gpus * tflopsPerGpu; // TFLOPs/s
    const hours = pick(rng, [5, 10, 20, 25]);
    const totalSeconds = hours * 3600;
    const totalPflops = totalTflops * totalSeconds / 1000; // in 10^15 FLOPs
    // Ask directly for hours given total 10^18 FLOPs (EFLOPs) = totalPflops / 1000
    const workFactor = totalTflops * 3.6; // in 10^15 FLOPs per hour
    const totalWorkEflops = round2((workFactor * hours) / 1000);
    return {
      kind: 'short',
      prompt: `A training job requires <strong>${totalWorkEflops} × 10<sup>18</sup></strong> floating-point operations (FLOPs). A cloud cluster provides <strong>${gpus}</strong> GPUs, each sustaining <strong>${tflopsPerGpu} × 10<sup>12</sup> FLOP/s</strong> (100% effective throughput). How many <strong>hours</strong> does training take?`,
      placeholder: 'Enter hours',
      unitLabel: 'hours',
      accepted: [String(hours)],
      numeric: { value: hours, tolerance: 0.2 },
      markscheme: [
        `Cluster speed = ${gpus} × ${tflopsPerGpu} × 10¹² = ${totalTflops} × 10¹² FLOP/s.`,
        `Time (s) = (${totalWorkEflops} × 10¹⁸) ÷ (${totalTflops} × 10¹²) = ${(totalWorkEflops * 1e6) / totalTflops} s.`,
        `Divide by 3,600 s/hr → <strong>${hours} hours</strong> (≈ ${round2(totalPflops)} × 10¹⁵ FLOPs total).`,
      ],
    };
  }),

  q('a4-1-20', 'A4.1', 'A4.1.2', 'SL', 'nightmare', 6, ['evaluate', 'hardware-choice'], (rng) => {
    const app = pick(rng, ['real-time autonomous braking vision module', 'airport security X-ray threat scanner', 'hospital bedside voice-transcription assistant']);
    return {
      kind: 'structured',
      prompt: `Evaluate choosing between a <strong>Cloud GPU/TPU service</strong>, an <strong>on-device Edge ASIC</strong>, and an <strong>FPGA</strong> for deploying a <strong>${app}</strong>. Justify a final recommendation.`,
      rubric: [
        {
          point: 'Cloud GPU/TPU: huge compute/easy scaling, but introduces network latency, dependency on connectivity, and data-privacy exposure.',
          keywords: ['cloud', 'gpu', 'tpu', 'latency', 'network', 'privacy', 'scal'],
        },
        {
          point: 'Edge ASIC: ultra-fast, low power, local privacy/offline operation, but fixed logic (cannot be redesigned if algorithms change).',
          keywords: ['asic', 'edge', 'power', 'offline', 'fixed', 'cannot change', 'efficien'],
        },
        {
          point: 'FPGA: very low latency and reconfigurable hardware circuits for evolving models, though harder to program and costlier at huge volume than ASICs.',
          keywords: ['fpga', 'reconfigur', 'rewir', 'low latency', 'evolving', 'harder', 'cost'],
        },
        {
          point: 'Clear, context-grounded recommendation referencing safety/privacy/latency/cost.',
          keywords: ['recommend', 'therefore', 'best', 'balance', 'combin', 'train in cloud'],
        },
      ],
    };
  }),

  // ===========================================================================
  // SECTION A4.2 — Data Preparation & Dimensionality (20, all HL)
  // Topics: A4.2.1–A4.2.3 | Diffs: 4 easy, 4 medium, 4 hard, 4 brutal, 4 nightmare
  // Kinds: 9 mcq, 6 short, 5 structured
  // ===========================================================================
  q('a4-2-01', 'A4.2', 'A4.2.1', 'HL', 'easy', 1, ['data-cleaning', 'errors'], (rng) => {
    const item = pick(rng, [
      { desc: 'one student height recorded as 17.5 metres in a class averaging 1.72 m', ans: 'Outlier / incorrect data' },
      { desc: 'the exact same customer order row appearing twice after merging two CSV exports', ans: 'Duplicate record' },
      { desc: 'dates stored as "03/04/26" in one region and "2026-04-03" in another', ans: 'Improper / inconsistent format' },
      { desc: 'a patient age field left blank on 5% of clinical forms', ans: 'Missing data' },
    ]);
    const dist = ['Outlier / incorrect data', 'Duplicate record', 'Improper / inconsistent format', 'Missing data'].filter((x) => x !== item.ans) as [string, string, string];
    return mcq(rng, `Which data-quality issue is illustrated below?<br><em>${item.desc}</em>`, item.ans, dist, [`<strong>${item.ans}</strong> must be resolved during data cleaning before training.`]);
  }),

  q('a4-2-02', 'A4.2', 'A4.2.1', 'HL', 'easy', 1, ['imputation', 'missing-data'], (rng) => {
    const dom = pick(rng, ML_DOMAINS);
    return mcq(
      rng,
      `In a <strong>${dom}</strong> dataset where a skewed numerical column has a few extreme outliers and 4% missing values, which imputation statistic is typically MORE robust than the mean?`,
      'Median.',
      ['Maximum.', 'Sum.', 'Range.'],
      ['Extreme outliers pull the mean sharply away from the typical value; the median is unaffected by extreme tails.'],
    );
  }),

  q('a4-2-03', 'A4.2', 'A4.2.1', 'HL', 'easy', 2, ['min-max', 'normalization'], (rng) => {
    const lo = randInt(rng, 10, 40) * 10;
    const span = pick(rng, [40, 50, 80, 100, 200]);
    const hi = lo + span;
    const frac = pick(rng, [0.2, 0.25, 0.4, 0.5, 0.6, 0.75, 0.8]);
    const x = Math.round(lo + frac * span);
    const ans = round2((x - lo) / (hi - lo));
    return {
      kind: 'short',
      prompt: `Using <strong>Min-Max normalization</strong> <code>(x − min) / (max − min)</code>, rescale <code>x = ${x}</code> from a feature whose minimum is <strong>${lo}</strong> and maximum is <strong>${hi}</strong>.`,
      placeholder: 'e.g. 0.75',
      accepted: [String(ans), ans.toFixed(2)],
      numeric: { value: ans, tolerance: 0.01 },
      markscheme: [`(${x} − ${lo}) ÷ (${hi} − ${lo}) = ${x - lo} ÷ ${span} = <strong>${ans}</strong>.`],
    };
  }),

  q('a4-2-04', 'A4.2', 'A4.2.2', 'HL', 'easy', 1, ['feature-selection'], (rng) => {
    const dom = pick(rng, ['exam pass/fail prediction', 'hospital readmission prediction', 'loan default prediction']);
    return mcq(
      rng,
      `For a <strong>${dom}</strong> model, which feature should MOST likely be dropped during feature selection as irrelevant noise?`,
      'A randomly assigned sequential row/record ID (or applicant shoe size).',
      ['Attendance / historical compliance rate.', 'Relevant domain measurement scores.', 'Prior verified incident count.'],
      ['Features with no causal or predictive relationship add noise, slow training, and raise overfitting risk.'],
    );
  }),

  q('a4-2-05', 'A4.2', 'A4.2.1', 'HL', 'medium', 2, ['z-score', 'standardization'], (rng) => {
    const mean = randInt(rng, 50, 180);
    const sd = pick(rng, [4, 5, 8, 10, 20]);
    const steps = pick(rng, [-2.5, -2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2, 2.5]);
    const x = mean + steps * sd;
    const z = round2((x - mean) / sd);
    return {
      kind: 'short',
      prompt: `A feature has mean <strong>μ = ${mean}</strong> and standard deviation <strong>σ = ${sd}</strong>. Calculate the <strong>standardized Z-score</strong> <code>(x − μ) / σ</code> for <code>x = ${x}</code>.`,
      placeholder: 'e.g. -1.5',
      accepted: [String(z), z.toFixed(1), z.toFixed(2)],
      numeric: { value: z, tolerance: 0.01 },
      markscheme: [`(${x} − ${mean}) ÷ ${sd} = ${x - mean} ÷ ${sd} = <strong>${z}</strong>.`],
    };
  }),

  q('a4-2-06', 'A4.2', 'A4.2.2', 'HL', 'medium', 2, ['filter-wrapper-embedded'], (rng) => {
    const m = pick(rng, [
      { name: 'Filter method', desc: 'ranks features independently using statistical scores (like correlation) BEFORE any model trains' },
      { name: 'Wrapper method', desc: 'repeatedly trains and evaluates the actual model on different feature subsets to find the best combo' },
      { name: 'Embedded method', desc: 'selects informative features automatically as part of training (e.g., splits inside a decision tree)' },
    ]);
    const dist = ['Filter method', 'Wrapper method', 'Embedded method', 'Imputation method'].filter((x) => x !== m.name) as [string, string, string];
    return mcq(rng, `Which feature selection category <em>${m.desc}</em>?`, m.name, dist, [`<strong>${m.name}</strong>: ${m.desc}.`]);
  }),

  q('a4-2-07', 'A4.2', 'A4.2.3', 'HL', 'medium', 2, ['curse-of-dimensionality'], (rng) => {
    const dims = pick(rng, [50, 80, 120, 200]);
    return mcq(
      rng,
      `A dataset grows from 3 features to <strong>${dims}</strong> features while keeping only 100 training rows. Which statement describes the <strong>curse of dimensionality</strong>?`,
      'Data becomes extremely sparse, distances between nearest and farthest points become nearly equal, and overfitting becomes much more likely.',
      [
        'Training automatically becomes faster and requires less memory.',
        'Every point becomes closer together, making K-NN strictly more accurate.',
        'Missing values automatically fill themselves in using nearby dimensions.',
      ],
      ['High dimensionality spreads points into vast empty space, breaking distance-based intuition and multiplying overfitting risk.'],
    );
  }),

  q('a4-2-08', 'A4.2', 'A4.2.1', 'HL', 'medium', 4, ['missing-data', 'explain'], (rng) => {
    const dom = pick(rng, ['patient clinical records', 'student survey responses', 'weather-station sensor logs']);
    const pct = randInt(rng, 4, 12);
    return {
      kind: 'structured',
      prompt: `A dataset of <strong>${dom}</strong> has <strong>${pct}%</strong> of its age/temperature values missing. Describe <strong>two</strong> methods for handling the missing data, stating <strong>one drawback</strong> of each.`,
      rubric: [
        {
          point: 'Method 1: Deletion (drop incomplete rows/records).',
          keywords: ['delet', 'drop', 'remov'],
        },
        {
          point: 'Drawback of deletion: loses useful data in other columns and may introduce bias if not missing at random.',
          keywords: ['los', 'bias', 'smaller', 'useful data', 'sample'],
        },
        {
          point: 'Method 2: Imputation (fill with mean, median, mode, or predictive model estimate).',
          keywords: ['imput', 'mean', 'median', 'mode', 'predict', 'fill'],
        },
        {
          point: 'Drawback of imputation: invents estimates that distort/reduce natural variance or inject error.',
          keywords: ['guess', 'estimat', 'varia', 'distort', 'artific', 'inaccur'],
        },
      ],
    };
  }),

  q('a4-2-09', 'A4.2', 'A4.2.1', 'HL', 'hard', 3, ['outlier', 'min-max-distortion'], (rng) => {
    const realMin = 150;
    const realMax = 190;
    const target = pick(rng, [160, 170, 180]);
    const typo = pick(rng, [1150, 1650, 1750, 1950]);
    const newNorm = round2((target - realMin) / (typo - realMin));
    return {
      kind: 'short',
      prompt: `Human heights range from <strong>${realMin} cm</strong> to <strong>${realMax} cm</strong>, so <code>${target} cm</code> normally scales to <strong>${round2((target - realMin) / (realMax - realMin))}</strong>. One careless typo enters <strong>${typo} cm</strong> before cleaning.<br>What does <code>${target} cm</code> compress to under Min-Max normalization (to 2 decimal places)?`,
      placeholder: 'e.g. 0.01',
      accepted: [String(newNorm), newNorm.toFixed(2)],
      numeric: { value: newNorm, tolerance: 0.006 },
      markscheme: [
        `New range = ${typo} − ${realMin} = ${typo - realMin}.`,
        `Normalized value = (${target} − ${realMin}) ÷ ${typo - realMin} = <strong>${newNorm}</strong> (crushed near 0!).`,
      ],
    };
  }),

  q('a4-2-10', 'A4.2', 'A4.2.2', 'HL', 'hard', 2, ['proxy-features', 'ethics'], (rng) => {
    const proxy = pick(rng, ['home postcode', 'secondary school name', 'zip code & commuting distance']);
    return mcq(
      rng,
      `A hiring model deletes the <code>ethnicity</code> and <code>income</code> columns to appear fair, yet retains <code>${proxy}</code>. Why can the model still discriminate?`,
      `${proxy} can act as a proxy feature strongly correlated with the deleted sensitive attributes, allowing the model to reconstruct them indirectly.`,
      [
        'Deleting a column automatically duplicates it into the label.',
        'Because text columns are always assigned higher weights in K-NN.',
        'Proxy features only exist in unsupervised clustering.',
      ],
      ['Removing protected attributes does not guarantee fairness when correlated proxy variables remain in the feature set.'],
    );
  }),

  q('a4-2-11', 'A4.2', 'A4.2.3', 'HL', 'hard', 3, ['curse-of-dimensionality', 'exponential'], (rng) => {
    const bins = pick(rng, [2, 3, 4]);
    const dims = bins === 2 ? randInt(rng, 5, 8) : bins === 3 ? randInt(rng, 3, 5) : randInt(rng, 3, 4);
    const cells = bins ** dims;
    return {
      kind: 'short',
      prompt: `To cover 1 feature evenly with <strong>${bins}</strong> histogram bins requires ${bins} samples. If you divide <strong>${dims}</strong> independent features into ${bins} bins each, how many <strong>total grid cells</strong> (minimum samples for 1 point per cell) exist in the ${dims}-dimensional space?`,
      placeholder: 'Enter an integer',
      accepted: [String(cells)],
      numeric: { value: cells, tolerance: 0 },
      markscheme: [`Grid cells grow exponentially: ${bins}<sup>${dims}</sup> = <strong>${cells}</strong> cells.`],
    };
  }),

  q('a4-2-12', 'A4.2', 'A4.2.1', 'HL', 'hard', 4, ['scaling', 'knn'], (rng) => {
    const pair = pick(rng, [
      { f1: 'age (18 to 80)', f2: 'annual income (10,000 to 250,000)' },
      { f1: 'bedroom count (1 to 6)', f2: 'house price (100,000 to 2,000,000)' },
      { f1: 'blood oxygen % (85 to 100)', f2: 'white cell count (4,000 to 20,000)' },
    ]);
    return {
      kind: 'structured',
      prompt: `A K-nearest neighbours (K-NN) classifier uses two features: <strong>${pair.f1}</strong> and <strong>${pair.f2}</strong>. Explain why scaling (normalization or standardization) is required before training.`,
      rubric: [
        {
          point: 'K-NN classifies using distance calculations (e.g., Euclidean distance) between data points.',
          keywords: ['distance', 'euclidean', 'near', 'similar', 'compar'],
        },
        {
          point: 'Without scaling, the large-magnitude feature dominates/drowns out the small-magnitude feature.',
          keywords: ['dominat', 'drown', 'larger', 'thousand', 'hardly count', 'ignore', 'outweigh'],
        },
        {
          point: 'Scaling puts both features onto a comparable range (e.g., [0, 1] or mean 0, SD 1) so each contributes fairly.',
          keywords: ['same scale', 'equal', 'comparable', '0 to 1', '[0,1]', 'mean 0', 'fair'],
        },
      ],
    };
  }),

  q('a4-2-13', 'A4.2', 'A4.2.2', 'HL', 'brutal', 2, ['feature-selection', 'trade-offs'], (rng) => {
    const dom = pick(rng, ML_DOMAINS);
    return mcq(
      rng,
      `While preparing features for a <strong>${dom}</strong> model, which drawback is specifically associated with <strong>filter</strong> feature selection compared to <strong>wrapper</strong> methods?`,
      'Filter methods score each feature one at a time, so they can miss two features that are weak alone but strongly predictive together.',
      [
        'Filter methods must retrain a deep neural network for every candidate subset.',
        'Wrapper methods never consider the target label.',
        'Filter methods only work on text columns.',
      ],
      ['Filter = fast but univariate (misses feature interactions). Wrapper = captures interactions for a specific model, but computationally expensive.'],
    );
  }),

  q('a4-2-14', 'A4.2', 'A4.2.1', 'HL', 'brutal', 3, ['median-imputation', 'math'], (rng) => {
    const base = randInt(rng, 10, 30);
    const known = [base, base + 2, base + 4, base + 6, base + 28]; // median = base+4
    const median = base + 4;
    const newArr = [...known, median];
    const newMean = round2(newArr.reduce((a, b) => a + b, 0) / newArr.length);
    const askMean = randInt(rng, 0, 1) === 1;
    return {
      kind: 'short',
      prompt: `A sensor log has 5 valid values plus 1 missing entry (<code>?</code>):<br><code>[${known.join(', ')}, ?]</code><br>You impute <code>?</code> using the <strong>median</strong> of the 5 valid values. What is the ${askMean ? '<strong>new mean</strong> of all 6 values (to 2 decimal places)' : '<strong>imputed value</strong>'}?`,
      placeholder: askMean ? 'e.g. 24.67' : 'Enter integer',
      accepted: askMean ? [String(newMean), newMean.toFixed(2)] : [String(median)],
      numeric: { value: askMean ? newMean : median, tolerance: askMean ? 0.02 : 0 },
      markscheme: [
        `Sorted valid values: [${known.join(', ')}] → median = <strong>${median}</strong>.`,
        askMean ? `Sum of all 6 = ${newArr.reduce((a, b) => a + b, 0)} → mean = ${newArr.reduce((a, b) => a + b, 0)} ÷ 6 = <strong>${newMean}</strong>.` : `Imputed median = <strong>${median}</strong>.`,
      ],
    };
  }),

  q('a4-2-15', 'A4.2', 'A4.2.3', 'HL', 'brutal', 2, ['dimensionality-reduction'], (rng) => {
    const combo = pick(rng, [
      'Combining separate height and weight columns into a single Body Mass Index (BMI) feature.',
      'Averaging 12 monthly utility bills into a single annual spend feature.',
      'Combining five stress-survey Likert responses into one composite stress score.',
    ]);
    return mcq(
      rng,
      'Which example represents <strong>dimensionality reduction by combining features</strong> (feature extraction/engineering) rather than dropping features?',
      combo,
      [
        'Deleting a student\'s shoe-size column completely.',
        'Removing duplicate rows with identical timestamps.',
        'Imputing a missing age with the column median.',
      ],
      ['Combining correlated variables (e.g., 12 monthly bills → 1 yearly average, or height+weight → BMI) reduces dimensions while retaining signal, though interpretability can drop.'],
    );
  }),

  q('a4-2-16', 'A4.2', 'A4.2.3', 'HL', 'brutal', 4, ['curse-of-dimensionality', 'explain'], (rng) => {
    const dom = pick(rng, ML_DOMAINS);
    return {
      kind: 'structured',
      prompt: `Explain <strong>two</strong> negative effects of the <strong>curse of dimensionality</strong> on a <strong>${dom}</strong> machine learning model, and identify one way to reduce dimensionality.`,
      rubric: [
        {
          point: 'Sparsity: points spread far apart in high-dimensional space, leaving too few nearby examples.',
          keywords: ['sparse', 'sparsity', 'empty', 'far apart', 'local'],
        },
        {
          point: 'Distance loss / overfitting: nearest & farthest distances converge (hurting K-NN), or spurious features fit noise.',
          keywords: ['distance', 'overfit', 'noise', 'alike', 'equal', 'chance'],
        },
        {
          point: 'Cost/memory/data requirement: exponentially more samples, compute, and memory required.',
          keywords: ['compute', 'memory', 'more data', 'more sample', 'exponential', 'visualiz'],
        },
        {
          point: 'Mitigation: feature selection (filter/wrapper/embedded) OR combining features into fewer summaries.',
          keywords: ['feature selection', 'select', 'combin', 'drop', 'reduc', 'filter', 'wrapper', 'embedded'],
        },
      ],
    };
  }),

  q('a4-2-17', 'A4.2', 'A4.2.1', 'HL', 'nightmare', 2, ['cleaning-order', 'scaling'], (rng) => {
    const dom = pick(rng, ML_DOMAINS);
    return mcq(
      rng,
      `In a <strong>${dom}</strong> preprocessing pipeline, why should <strong>outlier inspection and data cleaning</strong> happen BEFORE <strong>Min-Max normalization</strong>, and how does <strong>Z-score standardization</strong> behave differently?`,
      'A single extreme typo stretches (max − min) and compresses all valid points near 0 or 1; Z-score standardization has no fixed [0,1] bound and copes better with outliers.',
      [
        'Min-Max normalization automatically deletes typos greater than 3 standard deviations.',
        'Z-score standardization always clips every outlier to exactly 0.5.',
        'Outliers affect Z-score infinitely more because it divides by (max − min).',
      ],
      ['Min-Max anchors directly on the two extreme values (min and max), making it fragile to uncleaned typos.'],
    );
  }),

  q('a4-2-18', 'A4.2', 'A4.2.1', 'HL', 'nightmare', 4, ['z-score', 'exact-population-sd'], (rng) => {
    // Magic exact-integer population SD dataset: deviations [-6k, -2k, 0, 2k, 6k]
    // sum sq = (36 + 4 + 0 + 4 + 36) k^2 = 80 k^2; /5 = 16 k^2; sqrt = 4k EXACTLY!
    const m = randInt(rng, 20, 60);
    const k = pick(rng, [1, 2, 3]);
    const data = [m - 6 * k, m - 2 * k, m, m + 2 * k, m + 6 * k];
    const sd = 4 * k;
    const idx = pick(rng, [0, 1, 3, 4]);
    const xVal = data[idx];
    const exactZ = round2((xVal - m) / sd);
    return {
      kind: 'short',
      prompt: `Given the exact 5-value dataset:<br><code>[${data.join(', ')}]</code><br>Compute the <strong>mean</strong>, the <strong>population standard deviation</strong> <code>σ = √(Σ(x−μ)² / N)</code>, and enter the exact <strong>Z-score</strong> of <strong>${xVal}</strong>.`,
      placeholder: 'e.g. 1.5',
      accepted: [String(exactZ), exactZ.toFixed(1), exactZ.toFixed(2)],
      numeric: { value: exactZ, tolerance: 0.01 },
      markscheme: [
        `Mean μ = (${data.join(' + ')}) ÷ 5 = ${m}.`,
        `Squared deviations: ${data.map((v) => (v - m) ** 2).join(' + ')} = ${80 * k * k}.`,
        `Population σ = √(${80 * k * k} ÷ 5) = √${16 * k * k} = ${sd}.`,
        `Z-score of ${xVal} = (${xVal} − ${m}) ÷ ${sd} = <strong>${exactZ}</strong>.`,
      ],
    };
  }),

  q('a4-2-19', 'A4.2', 'A4.2.2', 'HL', 'nightmare', 5, ['evaluate', 'feature-selection'], (rng) => {
    const nCols = randInt(rng, 200, 1000);
    return {
      kind: 'structured',
      prompt: `A team has <strong>${nCols}</strong> features on a laptop and needs to select the best subset for a <strong>decision tree / neural network</strong> classifier. Compare <strong>filter</strong>, <strong>wrapper</strong>, and <strong>embedded</strong> methods across speed, interaction awareness, and model specificity, then recommend a practical workflow.`,
      rubric: [
        {
          point: 'Filter: very fast, model-agnostic, evaluates features individually (misses interactions).',
          keywords: ['filter', 'fast', 'one at a time', 'individual', 'interaction', 'correlation'],
        },
        {
          point: 'Wrapper: tests subsets with the actual model (captures interactions & tailored accuracy) but extremely slow on hundreds of features.',
          keywords: ['wrapper', 'subset', 'retrain', 'slow', 'expensive', 'actual model'],
        },
        {
          point: 'Embedded: selects during training (good balance of speed & performance), tied to the chosen algorithm.',
          keywords: ['embedded', 'during training', 'balance', 'decision tree', 'depend'],
        },
        {
          point: 'Practical workflow: e.g., fast filter pass to cut obviously useless features, then embedded/wrapper refinement.',
          keywords: ['first', 'then', 'combine', 'recommend', 'pipeline', 'prune'],
        },
      ],
    };
  }),

  q('a4-2-20', 'A4.2', 'A4.2.3', 'HL', 'nightmare', 2, ['occams-razor', 'spurious'], (rng) => {
    const vars = pick(rng, [200, 350, 500]);
    const pts = pick(rng, [30, 40, 50]);
    return mcq(
      rng,
      `Researchers measure <strong>${vars}</strong> random variables across just <strong>${pts}</strong> patients and celebrate finding 3 variables that match the outcome almost perfectly on the training set. What principle explains why this is dangerous?`,
      'Occam\'s razor / overfitting: with far more features than samples, some features correlate with noise purely by chance and will fail to generalize.',
      [
        'Higher dimensionality guarantees zero false positives on test data.',
        'More irrelevant variables always stabilize linear regression coefficients.',
        'Spurious correlations vanish automatically if you skip cross-validation.',
      ],
      ['Every extra uninformative feature gives a model another degree of freedom to memorize noise (analogous to p-hacking).'],
    );
  }),

  // ===========================================================================
  // SECTION A4.3 — Machine Learning Approaches (20, all HL)
  // Topics: A4.3.1–A4.3.10 | Diffs: 4 easy, 4 medium, 4 hard, 4 brutal, 4 nightmare
  // Kinds: 9 mcq, 6 short, 5 structured
  // ===========================================================================
  q('a4-3-01', 'A4.3', 'A4.3.1', 'HL', 'easy', 2, ['linear-regression', 'prediction'], (rng) => {
    const m = randInt(rng, 2, 12);
    const c = randInt(rng, 10, 50);
    const x = randInt(rng, 4, 15);
    const y = m * x + c;
    const ctx = pick(rng, ['score = m × hours + c', 'cost = m × units + c', 'weight = m × weeks + c']);
    return {
      kind: 'short',
      prompt: `A linear regression model fits <code>y = ${m}x + ${c}</code> (context: <em>${ctx}</em>). Predict <strong>y</strong> when <strong>x = ${x}</strong>.`,
      placeholder: 'Enter integer',
      accepted: [String(y)],
      numeric: { value: y, tolerance: 0 },
      markscheme: [`y = ${m} × ${x} + ${c} = ${m * x} + ${c} = <strong>${y}</strong>.`],
    };
  }),

  q('a4-3-02', 'A4.3', 'A4.3.2', 'HL', 'easy', 1, ['knn', 'decision-tree'], (rng) => {
    const isKnn = randInt(rng, 0, 1) === 1;
    if (isKnn) {
      return mcq(
        rng,
        'Why is <strong>K-nearest neighbours (K-NN)</strong> slow at prediction time on huge datasets?',
        'It has no compact learned model — every prediction must compute distances against the entire stored training set.',
        [
          'It runs thousands of convolutional kernels per pixel.',
          'It mutates a population of 500 chromosomes on every query.',
          'It refuses to execute unless k is greater than 10,000.',
        ],
        ['K-NN is a lazy learner: the training data IS the model, so inference scans stored points.'],
      );
    }
    return mcq(
      rng,
      'What is a major strength of a <strong>decision tree</strong> over a deep neural network in medical or banking decisions?',
      'Interpretability — every prediction can be traced as a clear sequence of human-readable yes/no questions.',
      [
        'Decision trees never overfit no matter how deep they grow.',
        'Decision trees require zero training examples.',
        'Decision trees automatically process raw 4K video better than CNNs.',
      ],
      ['Decision trees produce transparent branching rules; however, overly deep trees overfit training noise.'],
    );
  }),

  q('a4-3-03', 'A4.3', 'A4.3.3', 'HL', 'easy', 1, ['overfitting', 'underfitting'], (rng) => {
    const tr = randInt(rng, 96, 99);
    const val = randInt(rng, 52, 65);
    const isOverfit = randInt(rng, 0, 1) === 1;
    if (isOverfit) {
      return mcq(
        rng,
        `A classifier achieves <strong>${tr}% accuracy on training data</strong> but only <strong>${val}% on unseen validation data</strong>. Which condition is this?`,
        'Overfitting — the model memorized noise in the training set.',
        ['Underfitting — the model is too simple.', 'Optimal generalization.', 'Perfect recall.'],
        ['Large gap between high training score and low validation/test score = overfitting.'],
      );
    }
    const lowTr = randInt(rng, 48, 60);
    const lowVal = randInt(rng, 46, 58);
    return mcq(
      rng,
      `A classifier achieves only <strong>${lowTr}% accuracy on training data</strong> and <strong>${lowVal}% on unseen validation data</strong>. Which condition is this?`,
      'Underfitting — the model is too simple to capture the underlying pattern.',
      ['Overfitting — the model memorized the training set.', 'Data leakage.', 'Zero bias.'],
      ['Poor performance on BOTH training and unseen data = underfitting.'],
    );
  }),

  q('a4-3-04', 'A4.3', 'A4.3.4', 'HL', 'easy', 1, ['k-means', 'clustering'], (rng) => {
    const dom = pick(rng, ML_DOMAINS);
    return mcq(
      rng,
      `When segmenting unlabelled <strong>${dom}</strong> records, which sequence correctly describes the iterative <strong>k-means clustering</strong> algorithm?`,
      'Choose k random centres → assign each point to its nearest centre → move each centre to the mean of its assigned points → repeat until convergence.',
      [
        'Train on labels → split by entropy → prune leaves → output probabilities.',
        'Compute convolution → apply ReLU → max-pool → classify.',
        'Select parents → crossover → mutate → terminate.',
      ],
      ['K-means alternates assignment (nearest centroid) and update (recompute centroid mean) until assignments stop changing.'],
    );
  }),

  q('a4-3-05', 'A4.3', 'A4.3.3', 'HL', 'medium', 2, ['confusion-matrix', 'precision-recall'], (rng) => {
    const tp = randInt(rng, 3, 8) * 5;
    const fp = randInt(rng, 1, 5) * 5;
    const fn = randInt(rng, 1, 5) * 5;
    const tn = randInt(rng, 10, 20) * 5;
    const askPrec = randInt(rng, 0, 1) === 1;
    const ans = askPrec ? round2(tp / (tp + fp)) : round2(tp / (tp + fn));
    const cm = `                  Pred Positive  Pred Negative\nActual Positive        TP=${String(tp).padEnd(3)}        FN=${String(fn).padEnd(3)}\nActual Negative        FP=${String(fp).padEnd(3)}        TN=${String(tn).padEnd(3)}`;
    return {
      kind: 'short',
      prompt: `A classifier test produces this confusion matrix:${codeBlock(cm, 'text')}Calculate <strong>${askPrec ? 'Precision' : 'Recall'}</strong> as a decimal between 0 and 1 (to 2 decimal places).`,
      placeholder: 'e.g. 0.75',
      accepted: [String(ans), ans.toFixed(2), `${Math.round(ans * 100)}%`],
      numeric: { value: ans, tolerance: 0.02 },
      markscheme: askPrec
        ? [`Precision = TP ÷ (TP + FP) = ${tp} ÷ (${tp} + ${fp}) = ${tp} ÷ ${tp + fp} = <strong>${ans}</strong>.`]
        : [`Recall = TP ÷ (TP + FN) = ${tp} ÷ (${tp} + ${fn}) = ${tp} ÷ ${tp + fn} = <strong>${ans}</strong>.`],
    };
  }),

  q('a4-3-06', 'A4.3', 'A4.3.5', 'HL', 'medium', 2, ['association-rule', 'support-confidence'], (rng) => {
    const n = 50;
    const cA = randInt(rng, 2, 5) * 5; // 10..25
    const cAB = randInt(rng, 1, Math.floor(cA / 5)) * 5;
    const askConf = randInt(rng, 0, 1) === 1;
    const ans = askConf ? round2(cAB / cA) : round2(cAB / n);
    return {
      kind: 'short',
      prompt: `Out of <strong>${n}</strong> shopping baskets, <strong>${cA}</strong> contain bread and <strong>${cAB}</strong> contain <em>both</em> bread and butter. Calculate the <strong>${askConf ? 'Confidence' : 'Support'}</strong> of rule <code>bread → butter</code> as a decimal (0 to 1, to 2 decimal places).`,
      placeholder: 'e.g. 0.60',
      accepted: [String(ans), ans.toFixed(2), `${Math.round(ans * 100)}%`],
      numeric: { value: ans, tolerance: 0.02 },
      markscheme: askConf
        ? [`Confidence = P(A ∩ B) ÷ P(A) = ${cAB} ÷ ${cA} = <strong>${ans}</strong>.`]
        : [`Support = P(A ∩ B) = ${cAB} ÷ ${n} = <strong>${ans}</strong>.`],
    };
  }),

  q('a4-3-07', 'A4.3', 'A4.3.6', 'HL', 'medium', 2, ['reinforcement-learning', 'policy'], (rng) => {
    const agent = pick(rng, ['a warehouse robot', 'a chess-playing AI', 'an energy-grid controller', 'an autonomous drone']);
    return mcq(
      rng,
      `In reinforcement learning for <strong>${agent}</strong>, what is the goal of the agent's <strong>policy</strong>?`,
      'To choose actions in each state so as to maximize cumulative long-term reward.',
      [
        'To minimize the number of labelled rows in a CSV file.',
        'To always pick the single immediate action with zero exploration forever.',
        'To partition a relational database across three continents.',
      ],
      ['A policy maps states to actions; RL optimizes it for cumulative reward over time (not merely instant reward).'],
    );
  }),

  q('a4-3-08', 'A4.3', 'A4.3.1', 'HL', 'medium', 4, ['linear-regression', 'interpret'], (rng) => {
    const m = randInt(rng, 12, 24) * 100;
    const c = randInt(rng, 15, 45) * 1000;
    const r2 = pick(rng, [0.76, 0.81, 0.84, 0.88]);
    return {
      kind: 'structured',
      prompt: `A linear regression model predicts house price from floor area (in m²):<br><code>price = ${m.toLocaleString('en-US')} × area + ${c.toLocaleString('en-US')}</code>, with <code>r² = ${r2}</code>.<br>Interpret the <strong>slope</strong>, the <strong>intercept</strong>, <strong>r²</strong>, and state <strong>one caution</strong> when using this model.`,
      rubric: [
        {
          point: `Slope (${m}): each extra 1 m² is associated with an increase of about ${m} in predicted price.`,
          keywords: [String(m), 'extra', 'each', 'square metre', 'increase', 'slope', 'per m'],
        },
        {
          point: `Intercept (${c}): predicted price when area = 0 (mathematical starting point, not a meaningful real house).`,
          keywords: [String(c), 'zero', 'intercept', 'starting point', 'not real', 'not meaningful'],
        },
        {
          point: `r² (${r2}): explains ${Math.round(r2 * 100)}% of variation in price (remaining comes from other factors).`,
          keywords: [`${Math.round(r2 * 100)}%`, String(r2), 'variation', 'variance', 'explain', 'fit'],
        },
        {
          point: 'Caution: correlation ≠ causation, extrapolation outside data range, or outlier sensitivity.',
          keywords: ['caus', 'extrapolat', 'outside', 'outlier', 'guess'],
        },
      ],
    };
  }),

  q('a4-3-09', 'A4.3', 'A4.3.7', 'HL', 'hard', 2, ['genetic-algorithm', 'mutation'], (rng) => {
    const task = pick(rng, ['delivery routes', 'school timetables', 'spacecraft antenna designs']);
    return mcq(
      rng,
      `In a <strong>genetic algorithm</strong> optimizing <strong>${task}</strong>, what happens if the <strong>mutation rate is set to 0%</strong>?`,
      'Diversity collapses and the population can become prematurely trapped on a suboptimal local peak.',
      [
        'The algorithm guarantees finding the single global optimum faster.',
        'Crossover can no longer combine parts of two parent routes.',
        'The fitness function turns negative automatically.',
      ],
      ['Without mutation to inject random variation, selection/crossover converge on cloned traits and stop exploring new regions.'],
    );
  }),

  q('a4-3-10', 'A4.3', 'A4.3.8', 'HL', 'hard', 2, ['perceptron', 'xor', 'mlp'], (rng) => {
    const gate = pick(rng, ['AND', 'OR']);
    return mcq(
      rng,
      `Why can a <strong>single perceptron</strong> solve <code>${gate}</code>, yet fail completely on <code>XOR</code>?`,
      'A single perceptron produces only one linear decision boundary (straight line); XOR is not linearly separable and requires at least one hidden layer.',
      [
        'XOR contains floating-point numbers instead of 0 and 1.',
        'A single perceptron cannot hold more than one weight.',
        'AND and OR require reinforcement learning rewards.',
      ],
      ['Hidden layers combine multiple linear boundaries into non-linear regions (e.g., OR + NAND combined by AND yields XOR).'],
    );
  }),

  q('a4-3-11', 'A4.3', 'A4.3.9', 'HL', 'hard', 2, ['cnn', 'feature-map-size'], (rng) => {
    const k = pick(rng, [3, 5]);
    const s = pick(rng, [1, 2]);
    const outW = randInt(rng, 4, 14);
    const w = (outW - 1) * s + k;
    return {
      kind: 'short',
      prompt: `A CNN convolutional layer receives an input image of width <strong>W = ${w}</strong> pixels, applies a kernel of width <strong>K = ${k}</strong> with stride <strong>S = ${s}</strong> (and no padding). Calculate the width of the output <strong>feature map</strong> using <code>(W − K) / S + 1</code>.`,
      placeholder: 'Enter integer',
      accepted: [String(outW)],
      numeric: { value: outW, tolerance: 0 },
      markscheme: [`(${w} − ${k}) ÷ ${s} + 1 = ${w - k} ÷ ${s} + 1 = ${(w - k) / s} + 1 = <strong>${outW}</strong>.`],
    };
  }),

  q('a4-3-12', 'A4.3', 'A4.3.6', 'HL', 'hard', 4, ['exploration-exploitation', 'rl'], (rng) => {
    const ctx = pick(rng, ['deciding which advert to show a website visitor', 'choosing which restaurant queue to join', 'steering a robot searching a building for survivors']);
    return {
      kind: 'structured',
      prompt: `Describe the <strong>exploration versus exploitation</strong> trade-off for a reinforcement learning agent ${ctx}.`,
      rubric: [
        {
          point: 'Exploitation: picking the best action already known to yield high reward.',
          keywords: ['exploit', 'best known', 'already know', 'highest reward', 'so far', 'stick'],
        },
        {
          point: 'Exploration: trying less-tested actions to gather information about potentially better rewards.',
          keywords: ['explor', 'try new', 'different', 'uncertain', 'discover', 'learn whether'],
        },
        {
          point: 'Risk of extremes: pure exploitation gets stuck on suboptimal choice; pure exploration wastes known rewards.',
          keywords: ['suboptimal', 'stuck', 'miss out', 'waste', 'only exploit', 'only explor'],
        },
        {
          point: 'Typical strategy: balance both (e.g., ε-greedy — explore often early, exploit more as certainty grows).',
          keywords: ['balance', 'most of the time', 'sometimes', 'decay', 'early', 'epsilon', 'later'],
        },
      ],
    };
  }),

  q('a4-3-13', 'A4.3', 'A4.3.3', 'HL', 'brutal', 3, ['f1-score', 'confusion-matrix'], (rng) => {
    const tp = randInt(rng, 4, 10) * 5;
    const fp = randInt(rng, 1, 6) * 5;
    const fn = randInt(rng, 1, 6) * 5;
    const tn = randInt(rng, 12, 24) * 5;
    const prec = tp / (tp + fp);
    const rec = tp / (tp + fn);
    const f1 = round2((2 * prec * rec) / (prec + rec));
    const cm = `                  Pred Positive  Pred Negative\nActual Positive        TP=${String(tp).padEnd(3)}        FN=${String(fn).padEnd(3)}\nActual Negative        FP=${String(fp).padEnd(3)}        TN=${String(tn).padEnd(3)}`;
    return {
      kind: 'short',
      prompt: `A spam classifier on <strong>${tp + fp + fn + tn}</strong> messages produces:${codeBlock(cm, 'text')}Calculate the <strong>F1 score</strong> (as a decimal from 0 to 1, rounded to 2 decimal places).`,
      placeholder: 'e.g. 0.73',
      accepted: [String(f1), f1.toFixed(2)],
      numeric: { value: f1, tolerance: 0.02 },
      markscheme: [
        `Precision = ${tp} ÷ ${tp + fp} ≈ ${round2(prec)}; Recall = ${tp} ÷ ${tp + fn} ≈ ${round2(rec)}.`,
        `F1 = 2 × TP ÷ (2 × TP + FP + FN) = ${2 * tp} ÷ ${2 * tp + fp + fn} = <strong>${f1}</strong>.`,
      ],
    };
  }),

  q('a4-3-14', 'A4.3', 'A4.3.5', 'HL', 'brutal', 3, ['association-rule', 'lift'], (rng) => {
    const n = 100;
    const cA = randInt(rng, 3, 6) * 10; // 30..60
    const cB = randInt(rng, 4, 8) * 10; // 40..80
    const cAB = randInt(rng, 1, Math.min(cA, cB) / 10) * 10;
    const conf = cAB / cA;
    const pB = cB / n;
    const lift = round2(conf / pB);
    return {
      kind: 'short',
      prompt: `In a forest quadrat survey of <strong>${n}</strong> sites:<br>• Species A appears in <strong>${cA}</strong> sites<br>• Species B appears in <strong>${cB}</strong> sites<br>• Both A and B appear together in <strong>${cAB}</strong> sites<br>Compute the <strong>Lift</strong> of <code>A → B</code> (to 2 decimal places).`,
      placeholder: 'e.g. 1.25',
      accepted: [String(lift), lift.toFixed(2)],
      numeric: { value: lift, tolerance: 0.02 },
      markscheme: [
        `Confidence(A → B) = ${cAB} ÷ ${cA} = ${round2(conf)}.`,
        `P(B) = ${cB} ÷ ${n} = ${round2(pB)}.`,
        `Lift = ${round2(conf)} ÷ ${round2(pB)} = <strong>${lift}</strong> (${lift > 1 ? 'positive association' : lift < 1 ? 'negative association' : 'independent'}).`,
      ],
    };
  }),

  q('a4-3-15', 'A4.3', 'A4.3.9', 'HL', 'brutal', 2, ['cnn', 'relu', 'pooling'], (rng) => {
    const askRelu = randInt(rng, 0, 1) === 1;
    if (askRelu) {
      return mcq(
        rng,
        'Why MUST a deep CNN apply a non-linear activation function such as <strong>ReLU</strong> after convolutional layers?',
        'Without a non-linear activation, stacking multiple linear layers collapses mathematically into a single linear transformation, unable to learn complex features.',
        [
          'ReLU converts RGB colour photos into ZIP archives.',
          'Without ReLU, pooling layers multiply every pixel by −1.',
          'ReLU eliminates the need for a loss function.',
        ],
        ['ReLU (max(0, x)) introduces non-linearity cheaply while keeping positive feature detections active.'],
      );
    }
    return mcq(
      rng,
      'What are the two main purposes of a <strong>max-pooling</strong> layer (e.g., 2×2) in a CNN?',
      'Shrink feature maps (reducing parameters/computation) and provide small translation invariance (keeping the strongest response in each region).',
      [
        'Double the pixel resolution of the original photograph.',
        'Replace backpropagation with random mutation.',
        'Convert class probabilities into SQL tables.',
      ],
      ['Pooling downsamples spatial dimensions while retaining dominant detected features.'],
    );
  }),

  q('a4-3-16', 'A4.3', 'A4.3.8', 'HL', 'brutal', 4, ['mlp', 'structure'], (rng) => {
    const inputs = randInt(rng, 4, 12);
    const hidden = randInt(rng, 6, 16);
    const outputs = randInt(rng, 2, 4);
    return {
      kind: 'structured',
      prompt: `Outline the structure and forward-pass calculation of a <strong>multi-layer perceptron (MLP)</strong> with <strong>${inputs}</strong> inputs, one hidden layer of <strong>${hidden}</strong> nodes, and <strong>${outputs}</strong> output nodes.`,
      rubric: [
        {
          point: `Describes input layer (${inputs} nodes, one per feature), hidden layer(s) (${hidden} nodes), and output layer (${outputs} nodes).`,
          keywords: ['input layer', 'hidden layer', 'output layer', String(inputs), String(hidden), String(outputs)],
        },
        {
          point: 'Each connection has a trainable weight.',
          keywords: ['weight', 'connect', 'multiply'],
        },
        {
          point: 'Each node computes the weighted sum of inputs plus a bias term.',
          keywords: ['sum', 'bias', 'add', 'total'],
        },
        {
          point: 'Applies an activation function to produce the node\'s output.',
          keywords: ['activation', 'relu', 'sigmoid', 'non-linear', 'function'],
        },
      ],
    };
  }),

  q('a4-3-17', 'A4.3', 'A4.3.9', 'HL', 'nightmare', 3, ['cnn', 'conv-pool-size'], (rng) => {
    const pool = 2;
    const finalW = randInt(rng, 4, 10);
    const convW = finalW * pool;
    const k = pick(rng, [3, 5]);
    const s = pick(rng, [1, 2]);
    const w = (convW - 1) * s + k;
    return {
      kind: 'short',
      prompt: `An image of width <strong>${w}</strong> passes through:<br>1. Convolution: kernel <strong>K = ${k}</strong>, stride <strong>S = ${s}</strong>, no padding<br>2. Max-pooling: window <strong>${pool}×${pool}</strong>, stride <strong>${pool}</strong><br>What is the final <strong>width</strong> of the pooled feature map?`,
      placeholder: 'Enter integer',
      accepted: [String(finalW)],
      numeric: { value: finalW, tolerance: 0 },
      markscheme: [
        `After Conv: (${w} − ${k}) ÷ ${s} + 1 = ${convW}.`,
        `After ${pool}×${pool} Pool (stride ${pool}): ${convW} ÷ ${pool} = <strong>${finalW}</strong>.`,
      ],
    };
  }),

  q('a4-3-18', 'A4.3', 'A4.3.10', 'HL', 'nightmare', 2, ['model-comparison', 'class-imbalance'], (rng) => {
    const rarePct = pick(rng, [1, 2]);
    const acc = 100 - rarePct;
    return mcq(
      rng,
      `A disease affects only <strong>${rarePct}%</strong> of patients. A dummy baseline model always predicts "healthy" and scores <strong>${acc}% accuracy</strong>. Which evaluation choice is BEST for comparing candidate models fairly?`,
      'Evaluate every model on the same held-out test set using recall/F1 (prioritizing catching true cases) and compare against that simple baseline.',
      [
        'Choose whichever model has the highest overall accuracy on the training set.',
        'Hide the rare positive class from the test set so accuracy reaches 100%.',
        'Pick a deep neural network automatically even if it barely beats the baseline.',
      ],
      ['On imbalanced classes, accuracy misleads; compare Recall/Precision/F1 on the exact same test split against a baseline.'],
    );
  }),

  q('a4-3-19', 'A4.3', 'A4.3.9', 'HL', 'nightmare', 5, ['cnn', 'architecture'], (rng) => {
    const k = pick(rng, [3, 5]);
    const s = pick(rng, [1, 2]);
    const outW = randInt(rng, 6, 12);
    const w = (outW - 1) * s + k;
    return {
      kind: 'structured',
      prompt: `Describe the roles of the <strong>convolutional</strong>, <strong>activation (ReLU)</strong>, <strong>pooling</strong>, and <strong>fully connected</strong> layers in a CNN, and compute the feature-map width for an input of width <strong>${w}</strong> with kernel <strong>${k}</strong> and stride <strong>${s}</strong> (no padding).`,
      rubric: [
        {
          point: 'Convolution slides learnable kernels over the image to produce feature maps (detecting edges → shapes → objects).',
          keywords: ['kernel', 'filter', 'slide', 'feature map', 'edge', 'pattern'],
        },
        {
          point: 'Activation (ReLU) adds non-linearity, keeping positive activations and zeroing negatives.',
          keywords: ['relu', 'activation', 'non-linear', 'positive', 'zero'],
        },
        {
          point: 'Pooling shrinks feature maps (max/avg), lowering compute and adding small shift invariance.',
          keywords: ['pool', 'shrink', 'downsampl', 'strongest', 'max', 'shift', 'compute'],
        },
        {
          point: 'Fully connected layer combines extracted spatial features into final class scores/predictions.',
          keywords: ['fully connected', 'combine', 'class', 'output', 'decision', 'predict'],
        },
        {
          point: `Correct feature-map size: (${w} − ${k}) ÷ ${s} + 1 = ${outW}.`,
          keywords: [String(outW)],
        },
      ],
    };
  }),

  q('a4-3-20', 'A4.3', 'A4.3.10', 'HL', 'nightmare', 6, ['model-selection', 'evaluate'], (rng) => {
    const scenario = pick(rng, [
      { task: 'a bank that is legally required to explain every single loan refusal from 15 tabular columns', pick: 'Decision tree' },
      { task: 'a hospital detecting fractures from 50,000 labelled X-ray images', pick: 'CNN' },
    ]);
    return {
      kind: 'structured',
      prompt: `An organization faces this problem: <em>"${scenario.task}"</em>.<br>Recommend the MOST suitable ML approach, justify it using <strong>data type, data size, interpretability, and error cost</strong>, and explain why an alternative model is less suitable.`,
      rubric: [
        {
          point: `Recommends ${scenario.pick}.`,
          keywords: scenario.pick === 'CNN' ? ['cnn', 'convolutional'] : ['decision tree', 'tree'],
        },
        {
          point: 'Matches model to data modality (tabular vs spatial images) and sample size.',
          keywords: ['tabular', 'table', 'image', 'spatial', 'pixel', 'data size', 'rows', '50,000'],
        },
        {
          point: 'Addresses interpretability / explainability requirement.',
          keywords: ['explain', 'interpretab', 'transparent', 'trace', 'black box', 'reason'],
        },
        {
          point: 'Discusses error cost / appropriate metric (precision vs recall/F1).',
          keywords: ['precision', 'recall', 'f1', 'false negative', 'false positive', 'cost', 'mistake'],
        },
        {
          point: 'Contrasts fairly with an alternative model (e.g., deep network vs tree, or K-NN latency).',
          keywords: ['alternative', 'whereas', 'deep network', 'neural', 'k-nn', 'knn', 'regression', 'compared'],
        },
      ],
    };
  }),

  // ===========================================================================
  // SECTION A4.4 — Ethics & Emerging Technologies (20, all SL)
  // Topics: A4.4.1–A4.4.2 | Diffs: 4 easy, 4 medium, 4 hard, 4 brutal, 4 nightmare
  // Kinds: 10 mcq, 5 short, 5 structured
  // ===========================================================================
  q('a4-4-01', 'A4.4', 'A4.4.1', 'SL', 'easy', 1, ['ethics', 'concepts'], (rng) => {
    const item = pick(rng, [
      { desc: 'determining who answers for harm caused by a faulty AI diagnosis: the hospital, vendor, or programmer', ans: 'Accountability' },
      { desc: 'ensuring applicants know an automated model is used and understand how it reached its decision', ans: 'Transparency' },
      { desc: 'asking users to agree to data collection only after clearly explaining its exact purpose', ans: 'Informed consent' },
      { desc: 'ensuring a facial-recognition system achieves comparable error rates across all skin tones and genders', ans: 'Algorithmic fairness' },
    ]);
    const dist = ['Accountability', 'Transparency', 'Informed consent', 'Algorithmic fairness'].filter((x) => x !== item.ans) as [string, string, string];
    return mcq(rng, `Which ethical principle BEST matches: <em>${item.desc}</em>?`, item.ans, dist, [`<strong>${item.ans}</strong> directly addresses this concern.`]);
  }),

  q('a4-4-02', 'A4.4', 'A4.4.1', 'SL', 'easy', 1, ['bias', 'training-data'], (rng) => {
    const cause = pick(rng, [
      'A voice assistant fails more often on regional accents because 90% of training audio came from one city.',
      'A loan model rejects qualified women because past human loan officers discriminated in historical records.',
      'Content-moderation labels reflect one small annotator group\'s political opinions.',
    ]);
    return mcq(
      rng,
      `<em>${cause}</em> Which root cause explains why the model behaves unfairly?`,
      'Bias embedded in the training data (representation, historical, or labelling bias) copied and scaled by the algorithm.',
      [
        'The silicon processor randomly flips bits for specific demographic groups.',
        'Computers hold conscious personal prejudices independently of data.',
        'The loss function deliberately deletes half the dataset.',
      ],
      ['Models copy statistical patterns in their training data, including under-representation, past unfairness, and annotator bias.'],
    );
  }),

  q('a4-4-03', 'A4.4', 'A4.4.2', 'SL', 'easy', 1, ['emerging-tech', 'ar-vr-quantum'], (rng) => {
    const tech = pick(rng, [
      { name: 'Augmented reality (AR)', desc: 'overlays digital directions or repair guides onto a user\'s live view of the physical world' },
      { name: 'Virtual reality (VR)', desc: 'replaces the user\'s entire visual field with a simulated digital environment' },
      { name: 'Quantum computing', desc: 'uses qubits to simulate molecules rapidly, yet could threaten RSA public-key encryption' },
    ]);
    const dist = ['Augmented reality (AR)', 'Virtual reality (VR)', 'Quantum computing', 'Relational database'].filter((x) => x !== tech.name) as [string, string, string];
    return mcq(rng, `Which emerging technology <em>${tech.desc}</em>?`, tech.name, dist, [`<strong>${tech.name}</strong>: ${tech.desc}.`]);
  }),

  q('a4-4-04', 'A4.4', 'A4.4.1', 'SL', 'easy', 2, ['fairness', 'recall-gap'], (rng) => {
    const recA = randInt(rng, 82, 95);
    const recB = randInt(rng, 52, 72);
    const gap = recA - recB;
    return {
      kind: 'short',
      prompt: `A disaggregated fairness audit of a hiring classifier finds:<br>• Group A recall = <strong>${recA}%</strong><br>• Group B recall = <strong>${recB}%</strong><br>What is the <strong>recall gap</strong> in percentage points between Group A and Group B?`,
      placeholder: 'Enter integer',
      unitLabel: 'pp',
      accepted: [String(gap), `${gap}%`],
      numeric: { value: gap, tolerance: 0 },
      markscheme: [`Recall gap = ${recA}% − ${recB}% = <strong>${gap} percentage points</strong>.`],
    };
  }),

  q('a4-4-05', 'A4.4', 'A4.4.1', 'SL', 'medium', 2, ['recommendation-systems', 'misinformation'], (rng) => {
    const platform = pick(rng, ['video-sharing', 'social-media', 'short-clip news']);
    return mcq(
      rng,
      `Why do <strong>${platform}</strong> recommendation algorithms often amplify <strong>misinformation</strong> and polarizing content?`,
      'They are typically optimized for engagement/watch-time, and outrage-provoking or sensational posts retain attention longer.',
      [
        'They verify every factual claim before promoting it.',
        'They optimize exclusively for academic citation counts.',
        'They operate completely offline without user interaction signals.',
      ],
      ['Engagement-maximizing objectives inadvertently reward emotionally charged, divisive, or false material that spreads rapidly.'],
    );
  }),

  q('a4-4-06', 'A4.4', 'A4.4.2', 'SL', 'medium', 2, ['ethical-guidelines', 'review'], (rng) => {
    const ex = pick(rng, ['voice cloning and continuous street cameras', 'synthetic images and wearable AR glasses', 'automated hiring and deepfake video']);
    return mcq(
      rng,
      `Why must ethical guidelines and laws for computing technologies be <strong>reassessed regularly</strong> rather than written once?`,
      `Technological capabilities evolve faster than legislation, creating unforeseen risks (e.g., ${ex}) as social norms shift.`,
      [
        'Laws automatically expire every six months in every country.',
        'Newer hardware always obeys older copyright rules automatically.',
        'Once written, technology stops advancing.',
      ],
      ['Rapid innovation outpaces static rules; ongoing review prevents accountability gaps and unaddressed harm.'],
    );
  }),

  q('a4-4-07', 'A4.4', 'A4.4.1', 'SL', 'medium', 2, ['disparate-impact', 'math'], (rng) => {
    const nA = 100;
    const nB = 100;
    const passA = randInt(rng, 50, 80);
    const passB = randInt(rng, 25, Math.min(passA - 10, 50));
    const ratio = round2((passB / nB) / (passA / nA));
    return {
      kind: 'short',
      prompt: `An automated credit screener approves <strong>${passA} of ${nA}</strong> applicants in Group A and <strong>${passB} of ${nB}</strong> applicants in Group B. Compute the <strong>disparate-impact selection ratio</strong> (<code>rate_B ÷ rate_A</code>, rounded to 2 decimal places).`,
      placeholder: 'e.g. 0.65',
      accepted: [String(ratio), ratio.toFixed(2)],
      numeric: { value: ratio, tolerance: 0.02 },
      markscheme: [
        `rate_A = ${passA / nA}, rate_B = ${passB / nB}.`,
        `Selection ratio = ${passB / nB} ÷ ${passA / nA} = <strong>${ratio}</strong> (${ratio < 0.8 ? 'below the common 0.80 four-fifths fairness flag' : 'meets the 0.80 rule of thumb'}).`,
      ],
    };
  }),

  q('a4-4-08', 'A4.4', 'A4.4.2', 'SL', 'medium', 4, ['guidelines-review', 'explain'], (rng) => {
    const tech = pick(rng, ['AI voice cloning', 'smart-doorbell cameras filming public streets', 'wearable AR recording glasses', 'deepfake video synthesis']);
    return {
      kind: 'structured',
      prompt: `Explain why ethical guidelines designed ten years ago are inadequate for <strong>${tech}</strong> and must be reviewed regularly.`,
      rubric: [
        {
          point: 'Technology evolves faster than laws and static guidelines.',
          keywords: ['faster', 'outpace', 'lag', 'rapid', 'change', 'evolve'],
        },
        {
          point: `Gives a concrete unforeseen capability/risk posed by ${tech}.`,
          keywords: ['unforeseen', 'impersonat', 'consent', 'bystander', 'record', 'fake', 'misinform', 'fraud', 'privacy'],
        },
        {
          point: 'Societal norms and expectations of acceptable use change over time.',
          keywords: ['norm', 'society', 'acceptable', 'expect', 'public'],
        },
        {
          point: 'Without regular updates, people suffer harm with unclear accountability/remedy.',
          keywords: ['harm', 'accountab', 'responsib', 'unprotect', 'gap'],
        },
      ],
    };
  }),

  q('a4-4-09', 'A4.4', 'A4.4.1', 'SL', 'hard', 2, ['proxy-bias', 'fairness'], (rng) => {
    const domain = pick(rng, ['insurance pricing', 'automated hiring', 'university admissions']);
    return mcq(
      rng,
      `In an <strong>${domain}</strong> model, engineers drop the sensitive demographic column but leave correlated variables such as postcode and club membership. Which statement is TRUE?`,
      'The model can still reproduce discriminatory outcomes by inferring the removed attribute through correlated proxy features.',
      [
        'Dropping one column guarantees 100% mathematical fairness.',
        'The model refuses to train without a demographic column.',
        'Removing labels eliminates all historical bias permanently.',
      ],
      ['Fairness requires disaggregated outcome auditing and checking proxy correlations, not merely "blindness" to one column.'],
    );
  }),

  q('a4-4-10', 'A4.4', 'A4.4.2', 'SL', 'hard', 2, ['quantum', 'rsa', 'digital-divide'], (rng) => {
    const app = pick(rng, ['new medicines and catalysts', 'battery materials and drug molecules', 'molecular orbitals and fertilizer chemistry']);
    return mcq(
      rng,
      'Which combination of opportunity and risk is MOST accurately linked to <strong>large-scale fault-tolerant quantum computing</strong>?',
      `Simulating ${app}, while breaking RSA public-key encryption (motivating post-quantum cryptography) and concentrating power among wealthy nations/firms.`,
      [
        'Eliminating electricity consumption worldwide while making every laptop 100× cheaper instantly.',
        'Replacing relational databases with paper ledgers.',
        'Preventing all cybersecurity vulnerabilities forever.',
      ],
      ['Shor\'s algorithm factors large integers efficiently, threatening RSA; high cost also deepens the global digital divide.'],
    );
  }),

  q('a4-4-11', 'A4.4', 'A4.4.1', 'SL', 'hard', 3, ['environmental-impact', 'energy'], (rng) => {
    const gpus = pick(rng, [8, 16, 32]);
    const kwEach = 0.4; // 400 W
    const hours = pick(rng, [25, 50, 100]);
    const pue = pick(rng, [1.2, 1.5]);
    const totalKwh = round2(gpus * kwEach * hours * pue);
    return {
      kind: 'short',
      prompt: `Training a model uses <strong>${gpus}</strong> GPUs drawing <strong>${kwEach} kW</strong> each for <strong>${hours} hours</strong> in a datacentre with Power Usage Effectiveness (cooling/overhead factor) <strong>PUE = ${pue}</strong>. Calculate total energy consumed in <strong>kWh</strong>.`,
      placeholder: 'Enter kWh',
      unitLabel: 'kWh',
      accepted: [String(totalKwh), totalKwh.toFixed(1), totalKwh.toFixed(2)],
      numeric: { value: totalKwh, tolerance: 0.5 },
      markscheme: [`${gpus} × ${kwEach} kW × ${hours} h × ${pue} = <strong>${totalKwh} kWh</strong>.`],
    };
  }),

  q('a4-4-12', 'A4.4', 'A4.4.1', 'SL', 'hard', 4, ['bias', 'accountability'], (rng) => {
    const sys = pick(rng, ['automated emergency-room triage scoring', 'predictive policing patrol allocation', 'algorithmic mortgage approval']);
    return {
      kind: 'structured',
      prompt: `An organization deploys an AI system for <strong>${sys}</strong> trained on 8 years of historical human decisions. Explain <strong>two</strong> ethical concerns (including bias and accountability) and <strong>one</strong> safeguard.`,
      rubric: [
        {
          point: 'Bias: historical discrimination or under-representation is learned and scaled automatically.',
          keywords: ['bias', 'historic', 'past', 'discriminat', 'scale', 'under-represent', 'unfair'],
        },
        {
          point: 'Accountability/transparency: unclear who is responsible (vendor vs org vs developer) and affected people cannot appeal/understand.',
          keywords: ['accountab', 'responsib', 'transparen', 'explain', 'appeal', 'vendor', 'unclear'],
        },
        {
          point: 'Safeguard: disaggregated fairness audits, human-in-the-loop final decision, consent/disclosure, or independent review.',
          keywords: ['audit', 'human', 'final decision', 'oversight', 'disaggregat', 'rebalanc', 'disclos'],
        },
      ],
    };
  }),

  q('a4-4-13', 'A4.4', 'A4.4.1', 'SL', 'brutal', 2, ['accuracy-masking', 'fairness'], (rng) => {
    const majAcc = randInt(rng, 92, 97);
    const minAcc = randInt(rng, 55, 68);
    return mcq(
      rng,
      `A facial-analysis tool reports <strong>${majAcc}% accuracy</strong> on the majority group (90% of test images) but only <strong>${minAcc}% accuracy</strong> on a minority group (10% of test images). What is the core ethical flaw in publishing only the headline overall score?`,
      'Overall accuracy hides severe, systematic failure for the underrepresented subgroup.',
      [
        'Overall accuracy is mathematically impossible to calculate when groups differ in size.',
        'Minority error rates do not matter if total accuracy exceeds 90%.',
        'Testing subgroups separately violates data privacy law.',
      ],
      ['Headline averages are dominated by majority-group volume; always report disaggregated metrics per group.'],
    );
  }),

  q('a4-4-14', 'A4.4', 'A4.4.2', 'SL', 'brutal', 2, ['ar-vr', 'privacy', 'consent'], (rng) => {
    const venue = pick(rng, ['public streets', 'crowded transit stations', 'university campuses']);
    return mcq(
      rng,
      `Which privacy concern is UNIQUE or sharply heightened when deploying always-on <strong>AR smart glasses</strong> in ${venue}?`,
      'Continuous passive recording captures bystanders who never gave informed consent and cannot easily opt out while participating in public life.',
      [
        'AR glasses cannot store any digital sensor data.',
        'VR headsets eliminate the need for physical electricity.',
        'Public-space cameras automatically anonymize every face before light reaches the lens.',
      ],
      ['Pervasive wearable recording erodes practical anonymity and informed consent for non-users nearby.'],
    );
  }),

  q('a4-4-15', 'A4.4', 'A4.4.1', 'SL', 'brutal', 3, ['weighted-accuracy', 'fairness-math'], (rng) => {
    const n1 = 900;
    const n2 = 100;
    const acc1 = randInt(rng, 90, 96); // %
    const acc2 = randInt(rng, 50, 70); // %
    const correct1 = (n1 * acc1) / 100;
    const correct2 = (n2 * acc2) / 100;
    const overall = round2(((correct1 + correct2) / (n1 + n2)) * 100);
    return {
      kind: 'short',
      prompt: `A medical triage AI achieves:<br>• Group 1 (<strong>${n1}</strong> patients): <strong>${acc1}%</strong> accuracy<br>• Group 2 (<strong>${n2}</strong> patients): <strong>${acc2}%</strong> accuracy<br>Calculate the <strong>overall headline accuracy (%)</strong> across all 1,000 patients.`,
      placeholder: 'e.g. 90.2',
      unitLabel: '%',
      accepted: [String(overall), overall.toFixed(1), `${overall}%`],
      numeric: { value: overall, tolerance: 0.2 },
      markscheme: [
        `Correct predictions: Group 1 = ${correct1}, Group 2 = ${correct2} (total = ${correct1 + correct2}).`,
        `Overall = ${correct1 + correct2} ÷ 1000 × 100 = <strong>${overall}%</strong> — masking the ${acc2}% minority rate!`,
      ],
    };
  }),

  q('a4-4-16', 'A4.4', 'A4.4.2', 'SL', 'brutal', 4, ['emerging-tech', 'four-lenses'], (rng) => {
    const tech = pick(rng, ['Quantum computing', 'Augmented reality (AR)', 'Virtual reality (VR)', 'Pervasive AI']);
    return {
      kind: 'structured',
      prompt: `Evaluate <strong>${tech}</strong> through the four ethical lenses: <strong>society</strong>, <strong>individual rights</strong>, <strong>privacy</strong>, and <strong>equity (digital divide)</strong>.`,
      rubric: [
        {
          point: 'Society: discusses collective benefit or social trust/contact impact.',
          keywords: ['society', 'social', 'trust', 'contact', 'isolat', 'community', 'job', 'medicine'],
        },
        {
          point: 'Individual rights: ability to opt out / consent / participate freely.',
          keywords: ['right', 'consent', 'opt out', 'say no', 'autonom', 'freedom', 'explain'],
        },
        {
          point: 'Privacy: data collected, retention, bystander surveillance, or cryptographic exposure.',
          keywords: ['privacy', 'surveill', 'record', 'biometric', 'encrypt', 'rsa', 'data'],
        },
        {
          point: 'Equity / digital divide: who can afford access vs who bears costs/e-waste.',
          keywords: ['equity', 'digital divide', 'afford', 'access', 'rich', 'poor', 'e-waste', 'mining'],
        },
      ],
    };
  }),

  q('a4-4-17', 'A4.4', 'A4.4.1', 'SL', 'nightmare', 2, ['anonymity', 'moderation'], (rng) => {
    const ctx = pick(rng, ['global messaging forums', 'teen social networks', 'civic discussion platforms']);
    return mcq(
      rng,
      `On <strong>${ctx}</strong>, which statement BEST captures the ethical tension of <strong>online anonymity</strong> combined with automated content moderation?`,
      'Anonymity protects whistleblowers and vulnerable speakers yet shields abusers; automated moderation scales enforcement yet misses context and can wrongly silence victims.',
      [
        'Automated moderation understands sarcasm and local cultural context with 100% accuracy.',
        'Removing anonymity completely eliminates all harassment and creates zero risk to dissidents.',
        'Privacy risks apply only when users post with their legal passport name.',
      ],
      ['Balanced platform governance weighs free expression/safety against false-positive censorship and abuse.'],
    );
  }),

  q('a4-4-18', 'A4.4', 'A4.4.1', 'SL', 'nightmare', 4, ['inference-energy', 'sustainability'], (rng) => {
    const trainMwh = pick(rng, [400, 600, 800, 1000]);
    const queriesPerDayM = pick(rng, [50, 100, 200]); // million queries/day
    const whPerQuery = pick(rng, [0.05, 0.1, 0.2]); // Wh per query (Wait: 100M * 0.1 Wh = 10,000 kWh = 10 MWh/day)
    const days = 365;
    const infMwhPerYear = round1((queriesPerDayM * 1_000_000 * whPerQuery * days) / 1_000_000);
    const ratio = round2(infMwhPerYear / trainMwh);
    return {
      kind: 'short',
      prompt: `Training a foundation model once consumes <strong>${trainMwh} MWh</strong>. Serving it uses <strong>${whPerQuery} Wh per query</strong> for <strong>${queriesPerDayM} million queries/day</strong> across <strong>${days} days/year</strong>.<br>Calculate the ratio of <strong>annual inference energy ÷ one-time training energy</strong> (to 2 decimal places).`,
      placeholder: 'e.g. 4.56',
      accepted: [String(ratio), ratio.toFixed(2), ratio.toFixed(1)],
      numeric: { value: ratio, tolerance: 0.1 },
      markscheme: [
        `Annual inference = (${queriesPerDayM} × 10⁶ × ${whPerQuery} Wh × 365) ÷ 10⁶ = <strong>${infMwhPerYear} MWh</strong>.`,
        `Ratio = ${infMwhPerYear} ÷ ${trainMwh} = <strong>${ratio}×</strong> training energy.`,
      ],
    };
  }),

  q('a4-4-19', 'A4.4', 'A4.4.1', 'SL', 'nightmare', 6, ['discuss', 'stakeholders'], (rng) => {
    const sys = pick(rng, [
      'an AI video-interview grader filtering job applicants before humans read their CVs',
      'a school-wide predictive AI flagging students as "at risk of dropping out"',
      'a national insurer setting health-policy prices from wearable fitness telemetry',
    ]);
    return {
      kind: 'structured',
      prompt: `<strong>Discuss</strong> the ethical implications of deploying <strong>${sys}</strong>. Address the technical mechanism, competing stakeholder impacts, limitations of purely technical fixes, and reach a defensible judgement.`,
      rubric: [
        {
          point: 'Technical mechanism: explains how bias/error arises (historical training patterns, proxies, engagement/cost targets, or opacity).',
          keywords: ['proxy', 'histor', 'training data', 'bias', 'correlat', 'black box', 'opacity', 'label'],
        },
        {
          point: 'Stakeholder 1 benefit (e.g., organization/institution saves time, cost, or gains consistency).',
          keywords: ['company', 'school', 'insurer', 'hospital', 'fast', 'cost', 'efficien', 'consistent', 'early'],
        },
        {
          point: 'Stakeholder 2 harm (e.g., applicants/students/patients lose privacy, agency, fairness, or face wrongful rejection).',
          keywords: ['applicant', 'student', 'patient', 'customer', 'privacy', 'unfair', 'reject', 'stigma', 'consent'],
        },
        {
          point: 'Mitigation limits: technical fixes (audits, dropping proxies) help but cannot replace law, transparency, and human oversight.',
          keywords: ['audit', 'law', 'regulat', 'human', 'alone', 'not enough', 'limit', 'oversight'],
        },
        {
          point: 'Balanced conclusion stating conditions for acceptable or unacceptable deployment.',
          keywords: ['conclusion', 'therefore', 'accept', 'only if', 'aid', 'decision-aid', 'ban', 'should not'],
        },
      ],
    };
  }),

  q('a4-4-20', 'A4.4', 'A4.4.2', 'SL', 'nightmare', 6, ['discuss', 'emerging-tech-governance'], (rng) => {
    const topic = pick(rng, [
      'the transition toward post-quantum cryptography in an era of emerging quantum computers',
      'widespread generative AI capable of photorealistic video and voice synthesis',
    ]);
    return {
      kind: 'structured',
      prompt: `<strong>Discuss</strong> the societal, security, and equity challenges raised by <strong>${topic}</strong>, identifying who should act (governments, companies, schools, or individuals) and how.`,
      rubric: [
        {
          point: 'Concrete benefit/opportunity offered by the technology.',
          keywords: ['benefit', 'medicin', 'simulat', 'accessib', 'translat', 'creativ', 'productiv', 'faster'],
        },
        {
          point: 'Major security/trust risk (breaking RSA / "harvest now, decrypt later", or deepfakes / misinformation).',
          keywords: ['rsa', 'encrypt', 'cryptograph', 'post-quantum', 'deepfake', 'misinform', 'fraud', 'trust', 'impersonat'],
        },
        {
          point: 'Equity / digital divide impact (only wealthy actors afford defence/compute or bear environmental cost).',
          keywords: ['equity', 'digital divide', 'afford', 'wealth', 'inequal', 'energy', 'environment', 'water'],
        },
        {
          point: 'Specifies concrete actors and actions (standards bodies/governments legislate, firms migrate/audit, schools teach literacy).',
          keywords: ['government', 'compan', 'school', 'regulat', 'standard', 'educat', 'literacy', 'migrat', 'watermark'],
        },
      ],
    };
  }),
];
