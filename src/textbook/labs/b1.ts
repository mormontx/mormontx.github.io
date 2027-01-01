import type { LabSpec } from './a1';
import { renderBarPlot, renderLinePlot, type PyVal } from './plot';

const num = (v: PyVal, fallback = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : fallback);
const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));

const G = '#39ff14';
const B = '#9dff00';
const O = '#c084fc';
const S = '#d8b4fe';
const R = '#e4ff1a';

export const B1_LABS: Record<string, LabSpec> = {
  'spec-sla-audit': {
    defaults: {
      normal_ms: 750,
      spike_share: 0.12,
      spike_ms: 16500,
      sla_p95_max_ms: 3000,
      max_budget_usd: 250,
      plan_cost_usd: 180,
    },
    code: `# Audit vague "fast average" vs measurable P95 SLA
normal_ms = 750        # 88% of checkouts
spike_share = 0.12     # fraction hit by lock storm
spike_ms = 16500       # stall latency (ms)
sla_p95_max_ms = 3000  # measurable P95 target
max_budget_usd = 250   # monthly constraint
plan_cost_usd = 180    # proposed server cost`,
    presets: [
      {
        label: 'Mean Looks Fine (P95 Fails)',
        code: 'normal_ms = 750\nspike_share = 0.12\nspike_ms = 16500\nsla_p95_max_ms = 3000\nmax_budget_usd = 250\nplan_cost_usd = 180',
      },
      {
        label: 'Edge Cache Fix (Passes SLA)',
        code: 'normal_ms = 680\nspike_share = 0.04\nspike_ms = 3200\nsla_p95_max_ms = 3000\nmax_budget_usd = 250\nplan_cost_usd = 230',
      },
      {
        label: 'Over-Budget Fix (Constraint Fail)',
        code: 'normal_ms = 520\nspike_share = 0.01\nspike_ms = 1800\nsla_p95_max_ms = 3000\nmax_budget_usd = 250\nplan_cost_usd = 640',
      },
    ],
    run(v) {
      const normalMs = clamp(num(v.normal_ms, 750), 50, 10000);
      const share = clamp(num(v.spike_share, 0.12), 0, 0.9);
      const spikeMs = clamp(num(v.spike_ms, 16500), 100, 40000);
      const sla = clamp(num(v.sla_p95_max_ms, 3000), 200, 30000);
      const maxBudget = clamp(num(v.max_budget_usd, 250), 10, 5000);
      const cost = clamp(num(v.plan_cost_usd, 180), 0, 5000);

      // Synthetic 100-request sample ordered by latency for crisp quantile demonstration
      const spikeCount = Math.round(share * 100);
      const normalCount = 100 - spikeCount;
      const samples: number[] = [];
      for (let i = 0; i < normalCount; i++) {
        const frac = normalCount > 1 ? i / (normalCount - 1) : 0.5;
        samples.push(normalMs * (0.72 + 0.56 * frac));
      }
      for (let i = 0; i < spikeCount; i++) {
        const frac = spikeCount > 1 ? i / (spikeCount - 1) : 0.5;
        samples.push(spikeMs * (0.78 + 0.44 * frac));
      }
      samples.sort((a, b) => a - b);

      const mean = samples.reduce((a, b) => a + b, 0) / samples.length;
      const p50 = samples[49];
      const p90 = samples[89];
      const p95 = samples[94];
      const p99 = samples[98];

      const passP95 = p95 <= sla;
      const passBudget = cost <= maxBudget;
      const verdict = passP95 && passBudget ? 'PASS (SLA & budget met)' : !passBudget ? 'FAIL (budget exceeded)' : 'FAIL (P95 tail too slow)';

      return {
        svg: renderBarPlot({
          title: 'Checkout Latency Distribution vs Measurable P95 SLA',
          yLabel: 'Latency (ms)',
          yMax: Math.max(sla * 1.4, p99 * 1.05, 4000),
          bars: [
            { label: 'Mean', value: mean, color: B },
            { label: 'P50', value: p50, color: G },
            { label: 'P90', value: p90, color: p90 <= sla ? G : O },
            { label: 'P95', value: p95, color: passP95 ? G : R },
            { label: 'P99', value: p99, color: p99 <= sla ? B : O },
          ],
          ref: { val: sla, label: `P95 SLA ≤ ${Math.round(sla)} ms`, color: R },
        }),
        out: `mean_latency   = ${Math.round(mean)} ms  (looks "fast on average"? ${mean <= sla ? 'YES' : 'NO'})\np50_median     = ${Math.round(p50)} ms\np95_tail       = ${Math.round(p95)} ms  (SLA ≤ ${Math.round(sla)} ms → ${passP95 ? 'PASS' : 'FAIL'})\ncost           = $${Math.round(cost)}/mo (budget ≤ $${Math.round(maxBudget)} → ${passBudget ? 'PASS' : 'FAIL'})\nspec_verdict   = ${verdict}`,
      };
    },
  },

  'bottleneck-queue': {
    defaults: {
      demand_per_s: 16,
      cdn_cap: 24,
      bot_cap: 18,
      pay_cap: 7,
      qr_cap: 20,
      extra_pay_nodes: 0,
      extra_cdn_nodes: 0,
      max_wait_s: 4.0,
    },
    code: `# Model decomposed ticket-drop wait W(t) over 60 s
demand_per_s = 16      # incoming fans/s
cdn_cap = 24           # stage 1 rate / node
bot_cap = 18           # stage 2 rate / node
pay_cap = 7            # stage 3 rate / node
qr_cap = 20            # stage 4 rate / node
extra_pay_nodes = 0    # add nodes to Pay & Lock
extra_cdn_nodes = 0    # add nodes to CDN Gate
max_wait_s = 4.0       # measurable criterion (s)`,
    presets: [
      {
        label: 'Baseline Crash (1 Pay Node)',
        code: 'demand_per_s = 16\ncdn_cap = 24\nbot_cap = 18\npay_cap = 7\nqr_cap = 20\nextra_pay_nodes = 0\nextra_cdn_nodes = 0\nmax_wait_s = 4.0',
      },
      {
        label: 'Wasted Budget (+2 CDN Nodes)',
        code: 'demand_per_s = 16\ncdn_cap = 24\nbot_cap = 18\npay_cap = 7\nqr_cap = 20\nextra_pay_nodes = 0\nextra_cdn_nodes = 2\nmax_wait_s = 4.0',
      },
      {
        label: 'Target Bottleneck (+2 Pay Nodes)',
        code: 'demand_per_s = 16\ncdn_cap = 24\nbot_cap = 18\npay_cap = 7\nqr_cap = 20\nextra_pay_nodes = 2\nextra_cdn_nodes = 0\nmax_wait_s = 4.0',
      },
    ],
    run(v) {
      const demand = clamp(num(v.demand_per_s, 16), 1, 60);
      const baseCaps = [
        clamp(num(v.cdn_cap, 24), 1, 100),
        clamp(num(v.bot_cap, 18), 1, 100),
        clamp(num(v.pay_cap, 7), 1, 100),
        clamp(num(v.qr_cap, 20), 1, 100),
      ];
      const addPay = Math.round(clamp(num(v.extra_pay_nodes, 0), 0, 10));
      const addCdn = Math.round(clamp(num(v.extra_cdn_nodes, 0), 0, 10));
      const maxWait = clamp(num(v.max_wait_s, 4), 1, 30);

      const newCaps = [
        baseCaps[0] * (1 + addCdn),
        baseCaps[1],
        baseCaps[2] * (1 + addPay),
        baseCaps[3],
      ];
      const names = ['CDN Gate', 'Bot Check', 'Pay & Lock', 'QR Mint'];

      const runPipe = (caps: number[]): [number, number][] => {
        const q = [0, 0, 0, 0];
        const pts: [number, number][] = [[0, 1.4]];
        for (let t = 1; t <= 60; t++) {
          let flow = demand;
          let wait = 1.4;
          for (let i = 0; i < 4; i++) {
            const avail = q[i] + flow;
            const served = Math.min(avail, caps[i]);
            q[i] = Math.max(0, avail - served);
            flow = served;
            const util = Math.min(1.5, avail / caps[i]);
            wait += q[i] / caps[i] + 0.3 * util;
          }
          pts.push([t, wait]);
        }
        return pts;
      };

      const basePts = runPipe(baseCaps);
      const yoursPts = runPipe(newCaps);
      const basePeak = Math.max(...basePts.map((p) => p[1]));
      const yourPeak = Math.max(...yoursPts.map((p) => p[1]));

      let bIdx = 0;
      for (let i = 1; i < 4; i++) if (newCaps[i] < newCaps[bIdx]) bIdx = i;
      const used = addPay + addCdn;
      const budgetOk = used <= 3;
      const specOk = yourPeak <= maxWait;

      return {
        svg: renderLinePlot({
          title: 'End-to-End Checkout Wait W(t) Over 60 Seconds',
          xLabel: 'Elapsed time t (s)',
          yLabel: 'Wait time (s)',
          xMin: 0,
          xMax: 60,
          yMin: 0,
          yMax: Math.max(maxWait * 1.6, basePeak * 1.05, yourPeak * 1.05, 8),
          series: [
            { name: '1-node baseline', color: O, dash: '6 4', pts: basePts },
            { name: 'Your allocation', color: specOk && budgetOk ? G : B, pts: yoursPts },
          ],
          refs: [{ axis: 'y', val: maxWait, label: `Spec ≤ ${maxWait.toFixed(1)} s`, color: R }],
        }),
        out: `stage_rates    = [${newCaps.map((c) => `${c}/s`).join(', ')}]\nbottleneck     = ${names[bIdx]} (μ_min = ${newCaps[bIdx]}/s)\nqueue_growth   = ${Math.max(0, demand - newCaps[bIdx]).toFixed(1)} fans/s\npeak_wait_60s  = ${yourPeak.toFixed(1)} s  (baseline ${basePeak.toFixed(1)} s)\nbudget_used    = +${used} / +3 nodes → ${budgetOk ? 'OK' : 'EXCEEDED'}\nspec_test      = ${budgetOk && specOk ? 'PASS' : 'FAIL'}`,
      };
    },
  },

  'flowchart-trace-cost': {
    defaults: {
      n: 5,
      start_i: 1,
      step_stride: 1,
      max_n_plot: 24,
    },
    code: `# Trace the even-sum flowchart & measure loop steps
n = 5            # upper bound input
start_i = 1      # starting value of i
step_stride = 1  # added to i each pass (try 2!)
max_n_plot = 24  # range for decision-count graph`,
    presets: [
      {
        label: 'Trace n = 5 (Step 1)',
        code: 'n = 5\nstart_i = 1\nstep_stride = 1\nmax_n_plot = 24',
      },
      {
        label: 'Boundary n = 0',
        code: 'n = 0\nstart_i = 1\nstep_stride = 1\nmax_n_plot = 24',
      },
      {
        label: 'Pattern Optimization (start=2, stride=2)',
        code: 'n = 12\nstart_i = 2\nstep_stride = 2\nmax_n_plot = 24',
      },
    ],
    run(v) {
      const nVal = Math.round(clamp(num(v.n, 5), 0, 40));
      const startI = Math.round(clamp(num(v.start_i, 1), 0, 10));
      const stride = Math.round(clamp(num(v.step_stride, 1), -2, 6));
      const maxPlot = Math.round(clamp(num(v.max_n_plot, 24), 6, 60));

      const countDecisions = (limit: number, sI: number, st: number): number => {
        if (st <= 0) return limit * 4 + 12; // capped visual marker for non-terminating loop
        let i = sI;
        let dec = 0;
        let guard = 0;
        while (guard < 200) {
          dec += 1; // i <= n?
          if (i > limit) break;
          if (st !== 2 || sI % 2 !== 0) dec += 1; // parity check needed unless guaranteed even
          i += st;
          guard += 1;
        }
        return dec;
      };

      const basePts: [number, number][] = [];
      const customPts: [number, number][] = [];
      for (let x = 0; x <= maxPlot; x += 2) {
        basePts.push([x, countDecisions(x, 1, 1)]);
        customPts.push([x, countDecisions(x, startI, stride)]);
      }

      // Build textual trace table for the chosen n
      const lines: string[] = [];
      if (stride <= 0) {
        lines.push('WARNING: step_stride <= 0 → INFINITE LOOP!');
        lines.push(`i stays at ${startI} (never advances past n = ${nVal}).`);
      } else {
        lines.push(`step | i  | i<=${nVal}? | total`);
        lines.push('-----+----+-------+------');
        let i = startI;
        let total = 0;
        let step = 0;
        while (step < 14) {
          step += 1;
          const ok = i <= nVal;
          if (ok && i % 2 === 0) total += i;
          lines.push(`${String(step).padStart(4)} | ${String(i).padStart(2)} |  ${ok ? 'Yes ' : 'No  '} | ${total}`);
          if (!ok) break;
          i += stride;
        }
        const expected = (() => {
          let s = 0;
          for (let k = 2; k <= nVal; k += 2) s += k;
          return s;
        })();
        lines.push(`output = ${total}  (exact even sum = ${expected}${total === expected ? ' ✓' : ' ✗'})`);
        lines.push(`decisions = ${countDecisions(nVal, startI, stride)} (baseline stride-1 = ${countDecisions(nVal, 1, 1)})`);
      }

      const yMax = Math.max(...basePts.map((p) => p[1]), ...customPts.map((p) => p[1]), 8);
      return {
        svg: renderLinePlot({
          title: 'Decision-Diamond Evaluations vs Input Size n',
          xLabel: 'Input upper bound n',
          yLabel: 'Decisions evaluated',
          xMin: 0,
          xMax: maxPlot,
          yMin: 0,
          yMax: yMax * 1.1,
          series: [
            { name: 'Stride-1 (check every i)', color: O, dash: '6 4', pts: basePts },
            { name: stride <= 0 ? 'Infinite loop (capped)' : `Your loop (i=${startI}, +${stride})`, color: stride <= 0 ? R : G, pts: customPts },
          ],
          refs: [{ axis: 'x', val: Math.min(maxPlot, nVal), label: `n=${nVal}`, color: S }],
        }),
        out: lines.join('\n'),
      };
    },
  },
};
