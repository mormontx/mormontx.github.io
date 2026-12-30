import { box, C, line, note, range, readouts, row, seg, svg, text } from '../kit';

/** Two-tab preprocessing lab: (1) Outlier impact on Min-Max Normalization vs Standardization, (2) Curse of Dimensionality. */
export default function (host: HTMLElement) {
  let tab: 'scale' | 'curse' = 'scale';
  let outlier = false;
  let dims = 2;

  const pic = svg(680, 220, 'Data preprocessing visualization', 480);
  const r = readouts('Metric 1', 'Metric 2', 'Metric 3', 'Takeaway');
  const n = note();
  const controls = row();

  // Seeded points for Curse of Dimensionality
  const PTS = 70;
  const MAXD = 50;
  const coords: number[][] = Array.from({ length: PTS }, (_, i) =>
    Array.from({ length: MAXD }, (__, d) => {
      const x = Math.sin((i + 1) * 12.9898 + (d + 1) * 78.233) * 43758.5453;
      return x - Math.floor(x);
    }),
  );

  const rebuildControls = () => {
    controls.replaceChildren(
      seg('Investigation', [['scale', 'Scaling & outliers (A4.2.1)'], ['curse', 'Curse of dimensionality (A4.2.3)']], tab, (v) => {
        tab = v;
        rebuildControls();
        draw();
      }),
      tab === 'scale'
        ? seg('Sensor error outlier', [['clean', 'Clean heights (152–188 cm)'], ['dirty', 'Add typo: 1700 cm!']], outlier ? 'dirty' : 'clean', (v) => {
            outlier = v === 'dirty';
            draw();
          })
        : range('Number of features (dimensions d)', 1, 50, 1, dims, (v) => {
            dims = v;
            draw();
          }),
    );
  };

  const draw = () => {
    if (tab === 'scale') {
      const raw = outlier ? [152, 160, 168, 172, 180, 188, 1700] : [152, 160, 168, 172, 180, 188];
      const mn = Math.min(...raw);
      const mx = Math.max(...raw);
      const norm = raw.map((x) => (x - mn) / (mx - mn || 1));
      const mean = raw.reduce((a, b) => a + b, 0) / raw.length;
      const sd = Math.sqrt(raw.reduce((a, x) => a + (x - mean) ** 2, 0) / raw.length) || 1;
      const std = raw.map((x) => (x - mean) / sd);

      let o = text(14, 24, 'Compare how the six real students (green) spread out under each rescaling method:', 'small', 'start');

      // Track 1: Min-Max [0, 1]
      const x0 = 175;
      const w = 470;
      o += text(14, 78, 'Normalized [0, 1]', '', 'start');
      o += line(x0, 74, x0 + w, 74, C.line, 3);
      [0, 0.25, 0.5, 0.75, 1].forEach((t) => {
        o += line(x0 + t * w, 67, x0 + t * w, 81, C.line, 1.4) + text(x0 + t * w, 98, String(t), 'mono small');
      });
      norm.forEach((v, idx) => {
        const isOut = outlier && idx === norm.length - 1;
        o += `<circle cx="${(x0 + v * w).toFixed(1)}" cy="74" r="7" fill="${isOut ? C.amber : C.neon}" stroke="${C.night}" stroke-width="1.8"/>`;
      });

      // Track 2: Standardized [-2.5, +2.5]
      o += text(14, 158, 'Standardized (z-score)', '', 'start');
      o += line(x0, 154, x0 + w, 154, C.line, 3);
      [-2, -1, 0, 1, 2].forEach((z) => {
        const zx = x0 + ((z + 2.6) / 5.2) * w;
        o += line(zx, 147, zx, 161, C.line, 1.4) + text(zx, 178, `${z > 0 ? '+' : ''}${z}σ`, 'mono small');
      });
      std.forEach((z, idx) => {
        const isOut = outlier && idx === std.length - 1;
        const clamped = Math.max(-2.5, Math.min(2.5, z));
        const zx = x0 + ((clamped + 2.6) / 5.2) * w;
        o += `<circle cx="${zx.toFixed(1)}" cy="154" r="7" fill="${isOut ? C.amber : C.purple}" stroke="#fff" stroke-width="1.8"/>`;
      });
      o += text(175, 206, outlier ? 'Amber dot = 1700 cm data-entry error (17 m tall student!). Clean it before scaling!' : 'All six values are genuine heights: both methods preserve clear spacing.', 'small', 'start');
      pic.draw(o);

      const realSpanNorm = norm[5] - norm[0];
      r.set({
        'Metric 1': `Min–Max span of real 6: ${realSpanNorm.toFixed(3)}`,
        'Metric 2': `Mean: ${mean.toFixed(0)} cm`,
        'Metric 3': `SD: ${sd.toFixed(1)} cm`,
        Takeaway: outlier ? 'Outlier crushed Min–Max!' : 'Healthy [0, 1] spread',
      });
      n.set(
        outlier
          ? `<strong>See the green cluster on the top line!</strong> One uncleaned typo (<code>1700 cm</code>) claimed <code>1.0</code> and squashed all six real students into <code>0.000–0.023</code>. Always inspect and clean impossible outliers <em>before</em> normalizing.`
          : 'When features have wildly different units (e.g. age <code>0–100</code> vs income <code>0–200,000</code>), rescaling stops the large-unit feature from dominating distance calculations in K-NN and k-means.',
      );
      return;
    }

    // Tab 2: Curse of Dimensionality
    const dists: number[] = [];
    for (let i = 0; i < PTS; i++) {
      for (let j = i + 1; j < PTS; j++) {
        let s = 0;
        for (let k = 0; k < dims; k++) s += (coords[i][k] - coords[j][k]) ** 2;
        dists.push(Math.sqrt(s));
      }
    }
    const dMin = Math.min(...dists);
    const dMax = Math.max(...dists);
    const contrast = (dMax - dMin) / (dMin || 1e-6);
    // Fraction of points within 0.05 of at least one boundary wall: 1 - 0.9^d
    const edgeShell = 1 - 0.9 ** dims;

    // Histogram of pairwise distances normalized by theoretical max sqrt(d)
    const maxPossible = Math.sqrt(dims);
    const BINS = 24;
    const bins = new Array(BINS).fill(0);
    for (const d of dists) {
      const b = Math.min(BINS - 1, Math.floor((d / maxPossible) * BINS));
      bins[b] += 1;
    }
    const peak = Math.max(...bins, 1);

    let o = text(14, 22, `Distribution of all ${dists.length.toLocaleString('en')} pairwise distances among 70 points in ${dims}D space (scaled to corner-to-corner diagonal):`, 'small', 'start');
    const x0 = 56;
    const bw = 24;
    bins.forEach((cnt, idx) => {
      const bh = (cnt / peak) * 140;
      o += box(x0 + idx * bw, 180 - bh, bw - 3, bh, C.purple, C.night, 1, 3);
    });
    o += line(x0, 180, x0 + BINS * bw, 180, C.line, 1.5);
    o += text(x0, 198, '0 (identical)', 'small', 'start') + text(x0 + (BINS * bw) / 2, 198, '0.5 × diagonal', 'small') + text(x0 + BINS * bw, 198, `√${dims} (opposite corners)`, 'small', 'end');
    pic.draw(o);

    r.set({
      'Metric 1': `Nearest pair: ${dMin.toFixed(2)}`,
      'Metric 2': `Farthest pair: ${dMax.toFixed(2)}`,
      'Metric 3': `Near boundary wall: ${Math.round(edgeShell * 100)}%`,
      Takeaway: contrast < 1 ? 'Distances look nearly equal!' : 'Clear near vs far',
    });
    n.set(
      dims <= 3
        ? `In <strong>${dims}D</strong>, some pairs are very close (${dMin.toFixed(2)}) and others are far (${dMax.toFixed(2)}): “nearest neighbour” means something clear. Now drag <em>d</em> up toward 50.`
        : `<strong>The curse of dimensionality (${dims}D).</strong> Look at the histogram pinch into a narrow spike! Almost ${Math.round(edgeShell * 100)}% of space lies near the outer shell, every point is lonely, and the farthest neighbour is barely farther than the nearest—so K-NN breaks down and models easily overfit chance correlations.`,
    );
  };

  rebuildControls();
  host.append(controls, pic.wrap, r.el, n.el);
  draw();
}
