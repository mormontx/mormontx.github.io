import { btn, buttons, note, range, readouts, row, seg, slot, svg } from '../kit';

type MissionId = 'concert' | 'esports' | 'drone';
type Lens = 'abstract' | 'raw';

interface StageDef {
  shortName: string;
  sliderLabel: string;
  capPerNode: number;
  rawNoise: string;
}

interface MissionDef {
  id: MissionId;
  label: string;
  subtitle: string;
  unitLabel: string;
  rateUnit: string;
  nodeWord: string;
  tickWord: string;
  waitUnit: string;
  demandMin: number;
  demandMax: number;
  demandStep: number;
  demandDefault: number;
  budget: number;
  specWait: number;
  baseWait: number;
  rateScaleToWait: number; // converts per-step rate units to wait time denominator scaling
  stages: StageDef[];
}

const MISSIONS: Record<MissionId, MissionDef> = {
  concert: {
    id: 'concert',
    label: 'Concert Drop',
    subtitle: '50k stadium drop',
    unitLabel: 'fans/s',
    rateUnit: '/s',
    nodeWord: 'node',
    tickWord: 's',
    waitUnit: 's',
    demandMin: 6,
    demandMax: 26,
    demandStep: 2,
    demandDefault: 16,
    budget: 3,
    specWait: 4.0,
    baseWait: 1.4,
    rateScaleToWait: 1, // q in fans, cap in fans/s -> q/cap is in seconds
    stages: [
      { shortName: '1. CDN Gate', sliderLabel: '1. CDN nodes', capPerNode: 24, rawNoise: 'tour poster art' },
      { shortName: '2. Bot Check', sliderLabel: '2. Bot nodes', capPerNode: 18, rawNoise: 'dark-mode CSS' },
      { shortName: '3. Pay & Lock', sliderLabel: '3. Pay nodes', capPerNode: 7, rawNoise: 'card icon hue' },
      { shortName: '4. QR Mint', sliderLabel: '4. QR nodes', capPerNode: 20, rawNoise: 'confetti chime' },
    ],
  },
  esports: {
    id: 'esports',
    label: '60 Hz Server',
    subtitle: 'final-circle teamfight',
    unitLabel: 'pkt/ms',
    rateUnit: '/ms',
    nodeWord: 'thread',
    tickWord: 'tick',
    waitUnit: 'ms',
    demandMin: 20,
    demandMax: 76,
    demandStep: 4,
    demandDefault: 48,
    budget: 3,
    specWait: 16.0,
    baseWait: 5.8,
    rateScaleToWait: 1, // q in pkt, cap in pkt/ms -> q/cap is in ms
    stages: [
      { shortName: '1. UDP Ingest', sliderLabel: '1. UDP threads', capPerNode: 80, rawNoise: 'dragon skin ID' },
      { shortName: '2. Hit & Phys', sliderLabel: '2. Phys threads', capPerNode: 26, rawNoise: 'spray decal RGB' },
      { shortName: '3. Anti-Cheat', sliderLabel: '3. AC threads', capPerNode: 52, rawNoise: 'player clan tag' },
      { shortName: '4. World Sync', sliderLabel: '4. Sync threads', capPerNode: 70, rawNoise: 'victory emote' },
    ],
  },
  drone: {
    id: 'drone',
    label: 'Drone Dispatch',
    subtitle: 'storm-island blood hub',
    unitLabel: 'orders/hr',
    rateUnit: '/hr',
    nodeWord: 'bay',
    tickWord: 'min',
    waitUnit: 'min',
    demandMin: 4,
    demandMax: 18,
    demandStep: 1,
    demandDefault: 11,
    budget: 3,
    specWait: 12.0,
    baseWait: 4.5,
    rateScaleToWait: 60, // cap is orders/hr; 1 tick = 1 min, so cap/min = cap/60
    stages: [
      { shortName: '1. Cold Pack', sliderLabel: '1. Pack bays', capPerNode: 15, rawNoise: 'crate paint logo' },
      { shortName: '2. LiPo Swap', sliderLabel: '2. Swap bays', capPerNode: 6, rawNoise: 'pilot jacket zip' },
      { shortName: '3. Wind Route', sliderLabel: '3. Route bays', capPerNode: 12, rawNoise: 'clinic wall tint' },
      { shortName: '4. Pad Winch', sliderLabel: '4. Winch bays', capPerNode: 18, rawNoise: 'beacon chime' },
    ],
  },
};

const TICKS = 60;
const SPIKE_START = 18;
const SPIKE_END = 36;
const CARD_X = [16, 208, 400, 592];
const CARD_W = 152;
const CARD_Y = 36;
const CARD_H = 116;

const esc = (s: unknown) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

interface SimResult {
  caps: number[];
  waitSeries: number[];
  totalQueueSeries: number[];
  stageQueueAtTick: number[][]; // [tick][stage]
  peakStageQueue: number[];
  stageUtil: number[]; // peak inflow / cap
  peakWait: number;
  finalQueue: number;
  bottleIdx: number;
  minCap: number;
  added: number;
  withinBudget: boolean;
  withinSpec: boolean;
}

function simulate(m: MissionDef, demand: number, alloc: number[], spikeOn: boolean): SimResult {
  const caps = m.stages.map((st, i) => alloc[i] * st.capPerNode);
  const scale = m.rateScaleToWait;
  const q = [0, 0, 0, 0];
  const waitSeries: number[] = [m.baseWait];
  const totalQueueSeries: number[] = [0];
  const stageQueueAtTick: number[][] = [[0, 0, 0, 0]];
  const peakStageQueue = [0, 0, 0, 0];
  const peakInflow = [0, 0, 0, 0];

  let peakWait = m.baseWait;

  for (let t = 1; t <= TICKS; t++) {
    const spikeMul = spikeOn && t >= SPIKE_START && t <= SPIKE_END ? 1.5 : 1;
    let flow = (demand * spikeMul) / scale;
    let wait = m.baseWait;

    for (let i = 0; i < 4; i++) {
      const capPerTick = caps[i] / scale;
      if (flow * scale > peakInflow[i]) peakInflow[i] = flow * scale;
      const available = q[i] + flow;
      const served = Math.min(available, capPerTick);
      q[i] = Math.max(0, available - served);
      flow = served;

      if (q[i] > peakStageQueue[i]) peakStageQueue[i] = q[i];
      const utilNow = capPerTick > 0 ? Math.min(1.5, available / capPerTick) : 1.5;
      wait += q[i] / capPerTick + (m.baseWait * 0.22 * utilNow);
    }

    const totalQ = q[0] + q[1] + q[2] + q[3];
    waitSeries.push(wait);
    totalQueueSeries.push(totalQ);
    stageQueueAtTick.push([...q]);
    if (wait > peakWait) peakWait = wait;
  }

  let bottleIdx = 0;
  for (let i = 1; i < 4; i++) {
    if (caps[i] < caps[bottleIdx]) bottleIdx = i;
  }
  const minCap = caps[bottleIdx];
  const added = alloc.reduce((a, b) => a + b, 0) - 4;
  const stageUtil = caps.map((c, i) => (c > 0 ? peakInflow[i] / c : 1));
  const withinBudget = added <= m.budget;
  const withinSpec = peakWait <= m.specWait;

  return {
    caps,
    waitSeries,
    totalQueueSeries,
    stageQueueAtTick,
    peakStageQueue,
    stageUtil,
    peakWait,
    finalQueue: totalQueueSeries[TICKS],
    bottleIdx,
    minCap,
    added,
    withinBudget,
    withinSpec,
  };
}

/** Mission Control: decompose a 4-stage real-world system, abstract noise to rates, test specs under load spikes. */
export default function (host: HTMLElement) {
  let missionId: MissionId = 'concert';
  let lens: Lens = 'abstract';
  let simOn = true;
  let spikeOn = false;
  let demand = MISSIONS.concert.demandDefault;
  let alloc = [1, 1, 1, 1];
  let simTick = 12;
  let phase = 0;
  let inView = true;
  let rafId = 0;
  let lastFrame = 0;

  const pic = svg(
    760,
    350,
    'Mission Control simulation showing four decomposed stages, animated flow packets, and wait time versus specification',
    620,
  );
  const controlsSlot = slot();
  const r = readouts('Bottleneck stage', 'Budget used', 'Peak wait / latency', 'Specification test');
  const n = note();

  const liveBtn = btn('⏸ Pause Flow', () => {
    simOn = !simOn;
    liveBtn.textContent = simOn ? '⏸ Pause Flow' : '▶ Live Flow';
    liveBtn.setAttribute('aria-pressed', String(simOn));
    if (simOn) startLoop();
  });
  liveBtn.setAttribute('aria-pressed', 'true');

  const spikeBtn = btn('⚡ Flash Spike (+50%): OFF', () => {
    spikeOn = !spikeOn;
    spikeBtn.textContent = `⚡ Flash Spike (+50%): ${spikeOn ? 'ON' : 'OFF'}`;
    spikeBtn.setAttribute('aria-pressed', String(spikeOn));
    render();
  });
  spikeBtn.setAttribute('aria-pressed', 'false');

  const resetBtn = btn('↺ Reset Allocation', () => {
    alloc = [1, 1, 1, 1];
    demand = MISSIONS[missionId].demandDefault;
    rebuildSliders();
    render();
  });

  const rebuildSliders = () => {
    const m = MISSIONS[missionId];
    controlsSlot.put(
      row(
        range(`Demand (${m.unitLabel})`, m.demandMin, m.demandMax, m.demandStep, demand, (v) => {
          demand = v;
          render();
        }),
        ...m.stages.map((st, idx) =>
          range(st.sliderLabel, 1, 4, 1, alloc[idx], (v) => {
            alloc[idx] = v;
            render();
          }),
        ),
      ),
    );
  };

  const fmtWait = (m: MissionDef, val: number) => `${val.toFixed(1)} ${m.waitUnit}`;
  const fmtQueue = (m: MissionDef, qVal: number) =>
    m.id === 'drone' ? `${qVal.toFixed(1)} ord` : `${Math.round(qVal)} queued`;

  let cachedSim = simulate(MISSIONS[missionId], demand, alloc, spikeOn);
  let lastKey = '';

  const render = (forceCalc = true) => {
    const m = MISSIONS[missionId];
    const key = `${missionId}|${demand}|${alloc.join(',')}|${spikeOn}`;
    if (forceCalc || key !== lastKey) {
      cachedSim = simulate(m, demand, alloc, spikeOn);
      lastKey = key;
    }
    const sim = cachedSim;
    const tIdx = Math.max(0, Math.min(TICKS, Math.floor(simTick)));
    const curQueues = sim.stageQueueAtTick[tIdx];

    let o = '<defs>';
    // Shared clip paths so flowing chevrons enter and exit each conduit smoothly
    for (let i = 0; i < 3; i++) {
      const gx = CARD_X[i] + CARD_W;
      const gw = CARD_X[i + 1] - gx;
      o += `<clipPath id="ct-pipe-${i}"><rect x="${gx}" y="${CARD_Y + CARD_H / 2 - 9}" width="${gw}" height="18" rx="4"/></clipPath>`;
    }
    o += `<linearGradient id="ct-flow-ok" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#39ff14"/><stop offset="55%" stop-color="#9dff00"/><stop offset="100%" stop-color="#e4ff1a"/></linearGradient>`;
    o += `<linearGradient id="ct-flow-hot" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#e4ff1a"/><stop offset="50%" stop-color="#a855f7"/><stop offset="100%" stop-color="#4c1d95"/></linearGradient>`;
    o += `<linearGradient id="ct-buf-fill" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stop-color="#7e22ce"/><stop offset="65%" stop-color="#a855f7"/><stop offset="100%" stop-color="#e4ff1a"/></linearGradient>`;
    o += '</defs>';

    // Header strip
    const peakDemand = spikeOn ? Math.round(demand * 1.5 * 10) / 10 : demand;
    const headerText = `Input: ${demand}${spikeOn ? ` → ${peakDemand}` : ''} ${m.unitLabel}   |   Budget: +${sim.added} / +${m.budget} ${m.nodeWord}s   |   Spec: wait ≤ ${fmtWait(m, m.specWait)}`;
    o += `<text x="16" y="21" font-size="11.5" font-weight="700" fill="#7e22ce">${esc(headerText)}</text>`;

    // Zone 1: Flared dark-purple data conduits with clipped animated chevron streams
    const py = CARD_Y + CARD_H / 2;
    for (let i = 0; i < 3; i++) {
      const x1 = CARD_X[i] + CARD_W;
      const x2 = CARD_X[i + 1];
      const gw = x2 - x1;
      const downstreamJam = sim.peakStageQueue[i + 1] > 0.35;
      const upstreamJam = sim.peakStageQueue[i] > 0.35;
      const congested = downstreamJam || upstreamJam;
      const rimCol = congested ? '#7e22ce' : '#4cbb17';
      const gradId = congested ? 'ct-flow-hot' : 'ct-flow-ok';
      const utilRatio = Math.min(1.4, demand / Math.max(1, sim.caps[i]));
      const speedMul = downstreamJam ? 0.55 : Math.max(0.55, Math.min(1.5, utilRatio));

      // Port flanges docked onto left & right card edges
      o += `<rect x="${x1 - 2}" y="${py - 12}" width="4" height="24" rx="2" fill="${rimCol}"/>`;
      o += `<rect x="${x2 - 2}" y="${py - 12}" width="4" height="24" rx="2" fill="${rimCol}"/>`;

      // Outer conduit casing + dark-purple inner channel
      o += `<rect x="${x1}" y="${py - 9}" width="${gw}" height="18" rx="4" fill="#1a0f2e" stroke="${rimCol}" stroke-width="1.5"/>`;

      // Subtle dashed energy rail down the centre
      const railOff = -((phase * speedMul * 28) % 14);
      o += `<line x1="${x1 + 2}" y1="${py}" x2="${x2 - 2}" y2="${py}" stroke="${congested ? '#a855f7' : '#39ff14'}" stroke-width="1.4" stroke-dasharray="5 5" stroke-dashoffset="${railOff.toFixed(1)}" opacity="0.45"/>`;

      // Clipped sweeping chevron stream (smoothly glides port-to-port)
      o += `<g clip-path="url(#ct-pipe-${i})">`;
      const spacing = 16;
      const count = 4;
      for (let c = 0; c < count; c++) {
        const rawX = x1 - 12 + (((phase * speedMul * spacing * count) + c * spacing) % (gw + 24));
        const norm = Math.max(0, Math.min(1, (rawX - x1) / gw));
        const op = Math.sin(norm * Math.PI);
        const alpha = (0.28 + 0.72 * op).toFixed(2);
        const sw = downstreamJam ? 2.6 : 2.3;
        o += `<path d="M${(rawX - 4).toFixed(1)},${py - 5.2} L${(rawX + 2.5).toFixed(1)},${py} L${(rawX - 4).toFixed(1)},${py + 5.2}" fill="none" stroke="url(#${gradId})" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" opacity="${alpha}"/>`;
      }
      // Subtle pulsing backpressure wave at the right port when congested
      if (downstreamJam) {
        const pulse = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(phase * Math.PI * 2));
        const rx = x2 - 4 - 6 * ((phase * 1.6) % 1);
        o += `<line x1="${rx.toFixed(1)}" y1="${py - 7}" x2="${rx.toFixed(1)}" y2="${py + 7}" stroke="#e4ff1a" stroke-width="2" stroke-linecap="round" opacity="${pulse.toFixed(2)}"/>`;
      }
      o += '</g>';

      // Small arrow cap pointing into the next stage above the port
      const midX = (x1 + x2) / 2;
      const rateBadge = `${Math.min(Math.round(demand * (spikeOn ? 1.5 : 1)), sim.caps[i])}${m.rateUnit}`;
      o += `<text x="${midX.toFixed(1)}" y="${py - 14}" text-anchor="middle" font-size="7.6" font-weight="700" fill="${congested ? '#7e22ce' : '#3d8f12'}">${esc(rateBadge)}</text>`;
    }

    // Zone 1: 4 Decomposed Stage Cards (strict 4-color palette)
    m.stages.forEach((st, i) => {
      const x = CARD_X[i];
      const qPeak = sim.peakStageQueue[i];
      const qNow = curQueues[i];
      const isCongested = qPeak > 0.35;
      const isBottle = i === sim.bottleIdx;
      const utilPct = Math.round(Math.min(199, sim.stageUtil[i] * 100));
      const fill = isCongested ? '#f3e8ff' : '#fbfff0';
      const stroke = isCongested ? '#7e22ce' : isBottle && spikeOn ? '#7e22ce' : '#4cbb17';
      const barCol = utilPct > 100 ? '#7e22ce' : utilPct >= 85 ? '#c6e000' : '#4cbb17';
      const barTrackW = CARD_W - 24;
      const barW = Math.round(Math.min(1, sim.stageUtil[i]) * barTrackW);
      const nodeStr = `${alloc[i]} ${m.nodeWord}${alloc[i] > 1 ? 's' : ''} → ${sim.caps[i]}${m.rateUnit}`;

      // Subtle animated outer halo on active bottleneck stage
      if (isCongested) {
        const haloOp = (0.18 + 0.22 * (0.5 + 0.5 * Math.sin(phase * Math.PI * 2))).toFixed(2);
        o += `<rect x="${x - 3}" y="${CARD_Y - 3}" width="${CARD_W + 6}" height="${CARD_H + 6}" rx="12" fill="none" stroke="#a855f7" stroke-width="2" opacity="${haloOp}"/>`;
      }

      o += `<rect x="${x}" y="${CARD_Y}" width="${CARD_W}" height="${CARD_H}" rx="10" fill="${fill}" stroke="${stroke}" stroke-width="${isCongested ? 2.4 : 1.8}"/>`;

      // Sleek vertical queue-buffer gauge along the inner-left edge (replaces dot stack)
      const qScale = m.id === 'esports' ? 600 : m.id === 'concert' ? 220 : 3.5;
      const qFrac = Math.min(1, qNow / qScale);
      if (qNow > 0.25) {
        const gx = x + 5;
        const gy = CARD_Y + 14;
        const gh = CARD_H - 28;
        const fh = Math.max(4, gh * qFrac);
        o += `<rect x="${gx}" y="${gy}" width="5" height="${gh}" rx="2.5" fill="#1a0f2e"/>`;
        o += `<rect x="${gx}" y="${(gy + gh - fh).toFixed(1)}" width="5" height="${fh.toFixed(1)}" rx="2.5" fill="url(#ct-buf-fill)"/>`;
      }

      // Stage title
      o += `<text x="${x + CARD_W / 2}" y="${CARD_Y + 21}" text-anchor="middle" font-size="11" font-weight="700" fill="${isCongested ? '#4c1d95' : '#1a0f2e'}">${esc(st.shortName)}</text>`;

      // Allocation & capacity
      o += `<text x="${x + CARD_W / 2}" y="${CARD_Y + 41}" text-anchor="middle" font-size="9.8" fill="#1a0f2e">${esc(nodeStr)}</text>`;

      // Utilization bar
      o += `<rect x="${x + 12}" y="${CARD_Y + 51}" width="${barTrackW}" height="8" rx="4" fill="#ece3f7"/>`;
      if (barW > 0) {
        o += `<rect x="${x + 12}" y="${CARD_Y + 51}" width="${barW}" height="8" rx="4" fill="${barCol}"/>`;
      }

      // Abstraction Lens line
      const lensText =
        lens === 'raw'
          ? `skip: ${st.rawNoise}`
          : isCongested
            ? `util ${utilPct}% · BOTTLENECK`
            : `util ${utilPct}% · clear`;
      const lensFill = lens === 'raw' ? '#6b5f7d' : isCongested ? '#7e22ce' : '#3d8f12';
      o += `<text x="${x + CARD_W / 2}" y="${CARD_Y + 76}" text-anchor="middle" font-size="${isCongested ? '8.6' : '9.2'}" font-weight="${lens === 'raw' ? '400' : '700'}" fill="${lensFill}">${esc(lensText)}</text>`;

      // Live queue line
      const qLine = qNow > 0.25 ? fmtQueue(m, qNow) : qPeak > 0.35 ? `peak ${fmtQueue(m, qPeak)}` : 'Queue: 0 (clear)';
      o += `<text x="${x + CARD_W / 2}" y="${CARD_Y + 97}" text-anchor="middle" font-size="9.5" font-weight="600" fill="${qNow > 0.25 ? '#7e22ce' : '#6b5f7d'}">${esc(qLine)}</text>`;
    });

    // Zone 2: Real-Time Wait-Time Trajectory vs Specification Plot
    const pxL = 62;
    const pxR = 736;
    const pyT = 186;
    const pyB = 282;
    const pw = pxR - pxL;
    const ph = pyB - pyT;

    const maxWaitPlot = Math.max(m.specWait * 1.45, sim.peakWait * 1.12);
    const X = (t: number) => pxL + (t / TICKS) * pw;
    const Y = (w: number) => pyB - (Math.min(maxWaitPlot, Math.max(0, w)) / maxWaitPlot) * ph;

    o += `<rect x="16" y="168" width="728" height="132" rx="10" fill="#1a0f2e" stroke="#7e22ce" stroke-width="1.6"/>`;
    o += `<text x="${pxL}" y="182" font-size="10.2" font-weight="700" fill="#e4ff1a">${esc(`Wait time over 60 ${m.tickWord} (${m.waitUnit})`)}</text>`;

    // Shaded Flash Spike window
    if (spikeOn) {
      const sx1 = X(SPIKE_START);
      const sx2 = X(SPIKE_END);
      o += `<rect x="${sx1.toFixed(1)}" y="${pyT}" width="${(sx2 - sx1).toFixed(1)}" height="${ph}" fill="#7e22ce" opacity="0.35"/>`;
      o += `<text x="${((sx1 + sx2) / 2).toFixed(1)}" y="${pyT + 12}" text-anchor="middle" font-size="9.2" font-weight="700" fill="#e4ff1a">⚡ +50% spike</text>`;
    }

    // Light gridlines & y labels
    for (let g = 0; g <= 2; g++) {
      const yv = (maxWaitPlot * g) / 2;
      const yp = Y(yv);
      o += `<line x1="${pxL}" y1="${yp.toFixed(1)}" x2="${pxR}" y2="${yp.toFixed(1)}" stroke="#3b2560" stroke-width="1"/>`;
      o += `<text x="${pxL - 7}" y="${(yp + 3.5).toFixed(1)}" text-anchor="end" font-size="9.2" fill="#c4b5fd">${yv.toFixed(0)}</text>`;
    }
    o += `<path d="M${pxL},${pyT} V${pyB} H${pxR}" fill="none" stroke="#a855f7" stroke-width="1.4"/>`;

    // X ticks
    for (let tx = 0; tx <= TICKS; tx += 15) {
      const xp = X(tx);
      const anchor = tx === 0 ? 'start' : tx === TICKS ? 'end' : 'middle';
      const xPos = tx === 0 ? xp + 3 : tx === TICKS ? xp - 2 : xp;
      o += `<text x="${xPos.toFixed(1)}" y="${pyB + 14}" text-anchor="${anchor}" font-size="9" fill="#c4b5fd">${tx}${m.id === 'esports' ? '' : m.tickWord}</text>`;
    }

    // Specification threshold line
    const specY = Y(m.specWait);
    o += `<line x1="${pxL}" y1="${specY.toFixed(1)}" x2="${pxR}" y2="${specY.toFixed(1)}" stroke="#e4ff1a" stroke-width="1.6" stroke-dasharray="6 4"/>`;
    o += `<text x="${pxR - 4}" y="${Math.max(pyT + 10, specY - 4).toFixed(1)}" text-anchor="end" font-size="9.3" font-weight="700" fill="#e4ff1a">${esc(`Spec ≤ ${fmtWait(m, m.specWait)}`)}</text>`;

    // Trajectory polyline
    const curveCol = sim.withinSpec ? '#39ff14' : '#c084fc';
    const pts = sim.waitSeries.map((w, t) => `${X(t).toFixed(1)},${Y(w).toFixed(1)}`).join(' ');
    o += `<polyline points="${pts}" fill="none" stroke="${curveCol}" stroke-width="2.6" stroke-linejoin="round"/>`;

    // Playhead marker
    const curX = X(tIdx);
    const curW = sim.waitSeries[tIdx];
    const curY = Y(curW);
    o += `<line x1="${curX.toFixed(1)}" y1="${pyT}" x2="${curX.toFixed(1)}" y2="${pyB}" stroke="${curveCol}" stroke-width="1" stroke-dasharray="2 3" opacity="0.7"/>`;
    o += `<circle cx="${curX.toFixed(1)}" cy="${curY.toFixed(1)}" r="4.8" fill="${curveCol}" stroke="#1a0f2e" stroke-width="1.6"/>`;

    // Verdict banner
    let bannerFill = '#efffc2';
    let bannerStroke = '#4cbb17';
    let bannerCol = '#1a0f2e';
    let bannerText = `SPEC PASS: peak ${fmtWait(m, sim.peakWait)} ≤ ${fmtWait(m, m.specWait)} with +${sim.added} / +${m.budget} ${m.nodeWord}s`;
    if (!sim.withinBudget) {
      bannerFill = '#d8b4fe';
      bannerStroke = '#4c1d95';
      bannerCol = '#1a0f2e';
      bannerText = `BUDGET BROKEN: +${sim.added} ${m.nodeWord}s exceeds +${m.budget} limit (reallocate!)`;
    } else if (!sim.withinSpec) {
      bannerFill = '#f3e8ff';
      bannerStroke = '#7e22ce';
      bannerCol = '#4c1d95';
      bannerText = `SPEC FAIL: peak ${fmtWait(m, sim.peakWait)} > ${fmtWait(m, m.specWait)} — reinforce ${m.stages[sim.bottleIdx].shortName}`;
    }
    o += `<rect x="16" y="310" width="728" height="30" rx="8" fill="${bannerFill}" stroke="${bannerStroke}" stroke-width="1.8"/>`;
    o += `<text x="380" y="329" text-anchor="middle" font-size="11" font-weight="700" fill="${bannerCol}">${esc(bannerText)}</text>`;

    pic.draw(o);

    if (forceCalc) {
      const bottleName = m.stages[sim.bottleIdx].shortName;
      r.set({
        'Bottleneck stage': `${bottleName} (${sim.caps[sim.bottleIdx]}${m.rateUnit})`,
        'Budget used': `+${sim.added} / +${m.budget} ${m.nodeWord}s`,
        'Peak wait / latency': fmtWait(m, sim.peakWait),
        'Specification test': sim.withinBudget && sim.withinSpec ? 'PASS' : 'FAIL',
      });

      if (!sim.withinBudget) {
        n.set(
          `<strong>Constraint broken (+${sim.added} used, max +${m.budget}).</strong> Throwing extra ${m.nodeWord}s at every stage ignores real engineering limits. Pull resources back from low-utilization stages and fund only the bottleneck (<strong>${esc(bottleName)}</strong>).`,
        );
      } else if (!sim.withinSpec) {
        n.set(
          `<strong>${esc(m.subtitle)}:</strong> <strong>${esc(bottleName)}</strong> caps total throughput at <strong>${sim.caps[sim.bottleIdx]}${m.rateUnit}</strong>. Upgrading any faster stage saves <strong>0 ${m.waitUnit}</strong> while demand piles up at the choke point.${spikeOn ? ' Notice how the <strong>+50% flash spike</strong> pushes a borderline setup over the cliff.' : ''}`,
        );
      } else {
        n.set(
          `<strong>Specification met!</strong> Decomposing into 4 stages and abstracting away ${lens === 'raw' ? 'irrelevant details (click <em>Abstracted Rates</em> to compare)' : 'surface details into rates'} kept the slowest remaining stage (<strong>${esc(bottleName)}</strong>) ahead of demand at <strong>${fmtWait(m, sim.peakWait)}</strong>.${spikeOn ? ' Your design even survived the +50% burst!' : ' Now toggle <strong>⚡ Flash Spike (+50%)</strong> to stress-test your margin.'}`,
        );
      }
    }
  };

  const stepLoop = (now: number) => {
    rafId = 0;
    if (!simOn || !inView) return;
    if (now - lastFrame >= 42) {
      const dt = lastFrame ? Math.min(0.1, (now - lastFrame) / 1000) : 0.042;
      lastFrame = now;
      phase = (phase + dt * 0.9) % 1;
      simTick = (simTick + dt * 8.5) % (TICKS + 1);
      render(false);
    }
    rafId = requestAnimationFrame(stepLoop);
  };

  const startLoop = () => {
    if (!rafId && simOn && inView) {
      lastFrame = 0;
      rafId = requestAnimationFrame(stepLoop);
    }
  };

  const io = new IntersectionObserver((entries) => {
    inView = entries.some((e) => e.isIntersecting);
    if (inView) startLoop();
  });
  io.observe(host);

  const topRow = row(
    seg<MissionId>(
      'Mission',
      [
        ['concert', 'Concert Drop'],
        ['esports', '60 Hz Server'],
        ['drone', 'Drone Dispatch'],
      ],
      missionId,
      (v) => {
        missionId = v;
        alloc = [1, 1, 1, 1];
        demand = MISSIONS[v].demandDefault;
        simTick = 12;
        rebuildSliders();
        render();
      },
    ),
    seg<Lens>(
      'Abstraction Lens',
      [
        ['abstract', 'Abstracted Rates'],
        ['raw', 'Raw World Noise'],
      ],
      lens,
      (v) => {
        lens = v;
        render(false);
      },
    ),
  );

  host.append(topRow, buttons(liveBtn, spikeBtn, resetBtn), controlsSlot.el, pic.wrap, r.el, n.el);
  rebuildSliders();
  render();
  startLoop();
}
