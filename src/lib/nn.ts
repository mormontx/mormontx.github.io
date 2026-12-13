/**
 * A tiny, dependency-free neural network engine for the A4 lab page.
 *
 * Everything is deterministic: every random choice draws from a seeded
 * generator, so a run can be repeated exactly — the property that turns a
 * training run into an experiment someone else can check.
 */

/* ------------------------------------------------------------------ */
/* Random numbers                                                      */
/* ------------------------------------------------------------------ */

export type Rng = () => number;

/** mulberry32: a small, fast, seedable generator returning [0, 1). */
export function makeRng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Standard normal sample (Box–Muller). */
export function gauss(rng: Rng): number {
  const u = Math.max(rng(), 1e-12);
  const v = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

/* ------------------------------------------------------------------ */
/* Activation functions                                                */
/* ------------------------------------------------------------------ */

export type ActName = 'step' | 'sigmoid' | 'tanh' | 'relu';

export interface Activation {
  label: string;
  /** Plain-text formula, for the readout. */
  formula: string;
  f: (z: number) => number;
  /** Derivative, written in terms of z and the output a = f(z). */
  df: (z: number, a: number) => number;
  /** Output range, for plotting. */
  range: [number, number];
}

export const ACTIVATIONS: Record<ActName, Activation> = {
  step: {
    label: 'Step',
    formula: 'a = 1 if z ≥ 0, else 0',
    f: (z) => (z >= 0 ? 1 : 0),
    df: () => 0,
    range: [0, 1],
  },
  sigmoid: {
    label: 'Sigmoid',
    formula: 'a = 1 / (1 + e^−z)',
    f: (z) => 1 / (1 + Math.exp(-z)),
    df: (_z, a) => a * (1 - a),
    range: [0, 1],
  },
  tanh: {
    label: 'Tanh',
    formula: 'a = tanh(z)',
    f: (z) => Math.tanh(z),
    df: (_z, a) => 1 - a * a,
    range: [-1, 1],
  },
  relu: {
    label: 'ReLU',
    formula: 'a = max(0, z)',
    f: (z) => (z > 0 ? z : 0),
    df: (z) => (z > 0 ? 1 : 0),
    range: [0, 3],
  },
};

/* ------------------------------------------------------------------ */
/* One computational node                                              */
/* ------------------------------------------------------------------ */

export interface NodeParams {
  w1: number;
  w2: number;
  b: number;
  act: ActName;
}

/** The whole of a node: a weighted sum, then a decision. */
export function nodeOutput(x1: number, x2: number, p: NodeParams): { z: number; a: number } {
  const z = p.w1 * x1 + p.w2 * x2 + p.b;
  return { z, a: ACTIVATIONS[p.act].f(z) };
}

/* ------------------------------------------------------------------ */
/* Data                                                                */
/* ------------------------------------------------------------------ */

export interface Point {
  x: number;
  y: number;
  label: 0 | 1;
}

export type GateName = 'AND' | 'OR' | 'NAND' | 'XOR';

const GATE_TABLE: Record<GateName, (a: number, b: number) => 0 | 1> = {
  AND: (a, b) => (a && b ? 1 : 0),
  OR: (a, b) => (a || b ? 1 : 0),
  NAND: (a, b) => (a && b ? 0 : 1),
  XOR: (a, b) => (a !== b ? 1 : 0),
};

/** The four rows of a two-input truth table, in reading order. */
export function gate(name: GateName): Point[] {
  return [
    [0, 0],
    [0, 1],
    [1, 0],
    [1, 1],
  ].map(([x, y]) => ({ x, y, label: GATE_TABLE[name](x, y) }));
}

export type DatasetName = 'blobs' | 'xor' | 'circle' | 'moons';

export const DATASETS: Record<DatasetName, string> = {
  blobs: 'Two clusters',
  xor: 'Four quadrants (XOR)',
  circle: 'Ring and core',
  moons: 'Two moons',
};

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/**
 * `n` labelled points in the square [−1, 1]², with Gaussian `noise` added to
 * each coordinate. Same name, size, noise and seed: the same points.
 */
export function makeDataset(name: DatasetName, n: number, noise: number, seed: number): Point[] {
  const rng = makeRng(seed * 7919 + 17);
  const pts: Point[] = [];
  for (let i = 0; i < n; i += 1) {
    const label = (i % 2) as 0 | 1;
    let x = 0;
    let y = 0;
    if (name === 'blobs') {
      const c = label ? 0.45 : -0.45;
      x = c + gauss(rng) * 0.2;
      y = c + gauss(rng) * 0.2;
    } else if (name === 'xor') {
      // Pick a quadrant whose XOR matches the label, keep clear of the axes.
      const sx = rng() < 0.5 ? -1 : 1;
      const sy = label ? -sx : sx;
      x = sx * (0.12 + rng() * 0.8);
      y = sy * (0.12 + rng() * 0.8);
    } else if (name === 'circle') {
      const r = label ? rng() * 0.42 : 0.62 + rng() * 0.33;
      const t = rng() * Math.PI * 2;
      x = r * Math.cos(t);
      y = r * Math.sin(t);
    } else {
      // Two interleaving half-circles.
      const t = rng() * Math.PI;
      if (label) {
        x = 0.9 * Math.cos(t) - 0.35;
        y = 0.9 * Math.sin(t) - 0.2;
      } else {
        x = 0.9 * -Math.cos(t) + 0.35;
        y = 0.9 * -Math.sin(t) + 0.2;
      }
      x *= 0.85;
      y *= 0.85;
    }
    pts.push({
      x: clamp(x + gauss(rng) * noise, -1, 1),
      y: clamp(y + gauss(rng) * noise, -1, 1),
      label,
    });
  }
  return pts;
}

/** Shuffle with a seed, then hold back `testFraction` of the points. */
export function split(points: Point[], testFraction: number, seed: number) {
  const rng = makeRng(seed * 104729 + 3);
  const order = points.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const nTest = Math.round(points.length * testFraction);
  return {
    test: order.slice(0, nTest).map((i) => points[i]),
    train: order.slice(nTest).map((i) => points[i]),
  };
}

/* ------------------------------------------------------------------ */
/* The perceptron learning rule (Rosenblatt, 1958)                      */
/* ------------------------------------------------------------------ */

export interface PerceptronUpdate {
  point: Point;
  z: number;
  predicted: 0 | 1;
  error: number;
  before: { w1: number; w2: number; b: number };
  after: { w1: number; w2: number; b: number };
}

/** A single step-activated node that learns from its mistakes. */
export class Perceptron {
  w1: number;
  w2: number;
  b: number;

  constructor(seed: number) {
    const rng = makeRng(seed);
    this.w1 = Math.round((rng() - 0.5) * 20) / 10;
    this.w2 = Math.round((rng() - 0.5) * 20) / 10;
    this.b = Math.round((rng() - 0.5) * 20) / 10;
  }

  predict(x1: number, x2: number): 0 | 1 {
    return this.w1 * x1 + this.w2 * x2 + this.b >= 0 ? 1 : 0;
  }

  /** w ← w + η(t − y)x and b ← b + η(t − y): nudge only when wrong. */
  learn(p: Point, rate: number): PerceptronUpdate {
    const before = { w1: this.w1, w2: this.w2, b: this.b };
    const z = this.w1 * p.x + this.w2 * p.y + this.b;
    const predicted: 0 | 1 = z >= 0 ? 1 : 0;
    const error = p.label - predicted;
    const r = (v: number) => Math.round(v * 1000) / 1000;
    this.w1 = r(this.w1 + rate * error * p.x);
    this.w2 = r(this.w2 + rate * error * p.y);
    this.b = r(this.b + rate * error);
    return { point: p, z, predicted, error, before, after: { w1: this.w1, w2: this.w2, b: this.b } };
  }
}

/* ------------------------------------------------------------------ */
/* A network: 2 inputs → H hidden nodes → 1 output node                 */
/* ------------------------------------------------------------------ */

export interface Forward {
  /** Hidden pre-activations and activations. */
  zh: number[];
  h: number[];
  /** Output probability that the point is class 1. */
  out: number;
}

export interface Metrics {
  loss: number;
  accuracy: number;
}

/**
 * The smallest network that can draw more than one line. Hidden nodes use the
 * chosen activation; the output node is a sigmoid, read as a probability.
 * Trained by backpropagation with mini-batch gradient descent on the
 * cross-entropy loss.
 */
export class Network {
  readonly hidden: number;
  readonly act: ActName;
  /** W1[j] = [weight from x1, weight from x2] into hidden node j. */
  W1: number[][];
  b1: number[];
  /** W2[j] = weight from hidden node j into the output. */
  W2: number[];
  b2: number;
  epochs = 0;
  private rng: Rng;

  constructor(hidden: number, act: ActName, seed: number) {
    this.hidden = hidden;
    this.act = act;
    this.rng = makeRng(seed);
    // Xavier-style scale keeps the first forward pass in a useful range.
    const s1 = Math.sqrt(1 / 2) * 1.6;
    const s2 = Math.sqrt(1 / hidden) * 1.6;
    this.W1 = Array.from({ length: hidden }, () => [gauss(this.rng) * s1, gauss(this.rng) * s1]);
    this.b1 = Array.from({ length: hidden }, () => gauss(this.rng) * 0.1);
    this.W2 = Array.from({ length: hidden }, () => gauss(this.rng) * s2);
    this.b2 = 0;
  }

  forward(x1: number, x2: number): Forward {
    const f = ACTIVATIONS[this.act].f;
    const zh = new Array<number>(this.hidden);
    const h = new Array<number>(this.hidden);
    let zo = this.b2;
    for (let j = 0; j < this.hidden; j += 1) {
      zh[j] = this.W1[j][0] * x1 + this.W1[j][1] * x2 + this.b1[j];
      h[j] = f(zh[j]);
      zo += this.W2[j] * h[j];
    }
    return { zh, h, out: 1 / (1 + Math.exp(-zo)) };
  }

  predict(x1: number, x2: number): number {
    return this.forward(x1, x2).out;
  }

  metrics(data: Point[]): Metrics {
    if (data.length === 0) return { loss: 0, accuracy: 0 };
    let loss = 0;
    let correct = 0;
    for (const p of data) {
      const o = Math.min(1 - 1e-7, Math.max(1e-7, this.predict(p.x, p.y)));
      loss += p.label ? -Math.log(o) : -Math.log(1 - o);
      if ((o >= 0.5 ? 1 : 0) === p.label) correct += 1;
    }
    return { loss: loss / data.length, accuracy: correct / data.length };
  }

  /** One pass over the data in shuffled mini-batches. */
  epoch(data: Point[], rate: number, batch = 10): void {
    const df = ACTIVATIONS[this.act].df;
    const order = data.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i -= 1) {
      const j = Math.floor(this.rng() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    const H = this.hidden;
    for (let start = 0; start < order.length; start += batch) {
      const end = Math.min(order.length, start + batch);
      const gW1 = Array.from({ length: H }, () => [0, 0]);
      const gb1 = new Array<number>(H).fill(0);
      const gW2 = new Array<number>(H).fill(0);
      let gb2 = 0;
      for (let k = start; k < end; k += 1) {
        const p = data[order[k]];
        const { zh, h, out } = this.forward(p.x, p.y);
        // Sigmoid + cross-entropy: the output error is simply (out − target).
        const dOut = out - p.label;
        gb2 += dOut;
        for (let j = 0; j < H; j += 1) {
          gW2[j] += dOut * h[j];
          const dh = dOut * this.W2[j] * df(zh[j], h[j]);
          gW1[j][0] += dh * p.x;
          gW1[j][1] += dh * p.y;
          gb1[j] += dh;
        }
      }
      const m = end - start;
      for (let j = 0; j < H; j += 1) {
        this.W2[j] -= (rate * gW2[j]) / m;
        this.W1[j][0] -= (rate * gW1[j][0]) / m;
        this.W1[j][1] -= (rate * gW1[j][1]) / m;
        this.b1[j] -= (rate * gb1[j]) / m;
      }
      this.b2 -= (rate * gb2) / m;
    }
    this.epochs += 1;
  }
}

/* ------------------------------------------------------------------ */
/* A controlled experiment                                             */
/* ------------------------------------------------------------------ */

export interface TrialResult {
  value: number;
  seed: number;
  train: Metrics;
  test: Metrics;
}

export interface TrialSetup {
  dataset: DatasetName;
  noise: number;
  points: number;
  hidden: number;
  act: ActName;
  rate: number;
  epochs: number;
}

/**
 * Train one network to a fixed number of epochs and measure it. The data seed
 * stays fixed across a whole investigation (a controlled variable); only the
 * network's starting weights change from trial to trial.
 */
export function runTrial(setup: TrialSetup, seed: number, dataSeed = 1): TrialResult & { net: Network } {
  const data = makeDataset(setup.dataset, setup.points, setup.noise, dataSeed);
  const { train, test } = split(data, 0.3, dataSeed);
  const net = new Network(setup.hidden, setup.act, seed);
  for (let e = 0; e < setup.epochs; e += 1) net.epoch(train, setup.rate);
  return { value: 0, seed, train: net.metrics(train), test: net.metrics(test), net };
}
