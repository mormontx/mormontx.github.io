import { box, C, cols, line, note, range, readouts, row, seg, svg, text } from '../kit';

/** Single perceptron decision boundary vs 2-node hidden layer solving XOR. */
export default function (host: HTMLElement) {
  type Gate = 'AND' | 'OR' | 'XOR';
  let gate: Gate = 'AND';
  let hidden = false;
  let w1 = 1.0;
  let w2 = 1.0;
  let b = -1.5;

  const TARGETS: Record<Gate, [number, number, number, number]> = {
    AND: [0, 0, 0, 1],
    OR: [0, 1, 1, 1],
    XOR: [0, 1, 1, 0],
  };
  const PTS: [number, number][] = [
    [0, 0],
    [0, 1],
    [1, 0],
    [1, 1],
  ];

  const pic = svg(320, 260, 'Decision regions on the 2D input square (0,0) to (1,1)', 260);
  const archPic = svg(320, 260, 'Diagram of the active neural network weights', 260);
  const r = readouts('Equation', 'Outputs (00,01,10,11)', 'Score', 'Geometry');
  const n = note();
  const sliders = row();

  const evalNet = (x1: number, x2: number) => {
    if (!hidden) return w1 * x1 + w2 * x2 + b >= 0 ? 1 : 0;
    // Two hidden perceptrons: h1 = OR (x1 + x2 - 0.5 >= 0), h2 = NAND (-x1 - x2 + 1.5 >= 0); out = h1 AND h2
    const h1 = x1 + x2 - 0.5 >= 0 ? 1 : 0;
    const h2 = -x1 - x2 + 1.5 >= 0 ? 1 : 0;
    return h1 + h2 - 1.5 >= 0 ? 1 : 0;
  };

  const rebuildSliders = () => {
    if (hidden) {
      sliders.replaceChildren();
      return;
    }
    sliders.replaceChildren(
      range('Weight w₁', -2, 2, 0.25, w1, (v) => { w1 = v; draw(); }),
      range('Weight w₂', -2, 2, 0.25, w2, (v) => { w2 = v; draw(); }),
      range('Bias b', -2.5, 2.5, 0.25, b, (v) => { b = v; draw(); }),
    );
  };

  const draw = () => {
    const X = (u: number) => 55 + u * 190;
    const Y = (v: number) => 210 - v * 165;

    let o = '';
    // Shade decision region on coarse grid
    const G = 26;
    for (let gx = 0; gx < G; gx++) {
      for (let gy = 0; gy < G; gy++) {
        const u = -0.2 + (gx / (G - 1)) * 1.4;
        const v = -0.2 + (gy / (G - 1)) * 1.4;
        if (evalNet(u, v) === 1) {
          o += `<rect x="${(X(u) - 4).toFixed(1)}" y="${(Y(v) - 4).toFixed(1)}" width="9" height="9" fill="#dcfce7"/>`;
        }
      }
    }

    // Axes
    o += line(X(-0.2), Y(0), X(1.2), Y(0), C.line, 1.5) + line(X(0), Y(-0.2), X(0), Y(1.2), C.line, 1.5);
    o += text(X(1.18), Y(0) + 16, 'x₁', 'mono small') + text(X(0) - 14, Y(1.15), 'x₂', 'mono small');

    // Draw boundary line(s)
    const drawLine = (a1: number, a2: number, bias: number, col: string) => {
      const segPts: [number, number][] = [];
      for (const u of [-0.2, 1.2]) {
        if (Math.abs(a2) > 1e-4) {
          const v = (-bias - a1 * u) / a2;
          if (v >= -0.25 && v <= 1.25) segPts.push([u, v]);
        }
      }
      for (const v of [-0.2, 1.2]) {
        if (Math.abs(a1) > 1e-4) {
          const u = (-bias - a2 * v) / a1;
          if (u > -0.2 && u < 1.2) segPts.push([u, v]);
        }
      }
      if (segPts.length >= 2) {
        o += line(X(segPts[0][0]), Y(segPts[0][1]), X(segPts[1][0]), Y(segPts[1][1]), col, 2.6, '5 3');
      }
    };

    if (!hidden) drawLine(w1, w2, b, C.purple);
    else {
      drawLine(1, 1, -0.5, C.purple);
      drawLine(-1, -1, 1.5, C.green);
    }

    const targ = TARGETS[gate];
    let right = 0;
    PTS.forEach(([x1, x2], idx) => {
      const pred = evalNet(x1, x2);
      const want = targ[idx];
      if (pred === want) right += 1;
      o += `<circle cx="${X(x1)}" cy="${Y(x2)}" r="13" fill="${want ? C.night : '#fff'}" stroke="${pred === want ? C.green : C.amber}" stroke-width="3"/>`;
      o += text(X(x1), Y(x2) + 4, String(want), want ? 'mono neon' : 'mono');
      o += text(X(x1), Y(x2) + 27, `(${x1},${x2})`, 'mono small');
    });
    pic.draw(o);

    // Network architecture diagram on right
    let a = '';
    if (!hidden) {
      a += box(18, 48, 56, 36, C.paper, C.purple, 1.5, 18) + text(46, 71, 'x₁', 'mono');
      a += box(18, 152, 56, 36, C.paper, C.purple, 1.5, 18) + text(46, 175, 'x₂', 'mono');
      a += line(74, 66, 154, 114, C.purple, 2) + text(112, 78, `w₁=${w1}`, 'mono small');
      a += line(74, 170, 154, 126, C.purple, 2) + text(112, 166, `w₂=${w2}`, 'mono small');
      a += box(154, 92, 92, 56, C.night, C.neon, 2, 10) + text(200, 116, 'Σ + b ≥ 0', 'mono small neon') + text(200, 136, `b=${b}`, 'mono small pale');
      a += line(246, 120, 294, 120, C.green, 2) + text(280, 108, 'y', 'mono');
    } else {
      a += box(14, 52, 48, 34, C.paper, C.purple, 1.5, 17) + text(38, 74, 'x₁', 'mono');
      a += box(14, 156, 48, 34, C.paper, C.purple, 1.5, 17) + text(38, 178, 'x₂', 'mono');
      a += box(116, 44, 84, 46, C.night, C.purple, 2, 9) + text(158, 65, 'h₁ (OR)', 'mono small neon') + text(158, 81, 'x₁+x₂−0.5', 'mono small pale');
      a += box(116, 152, 84, 46, C.night, C.green, 2, 9) + text(158, 173, 'h₂ (NAND)', 'mono small neon') + text(158, 189, '−x₁−x₂+1.5', 'mono small pale');
      a += line(62, 69, 116, 67, C.line, 1.6) + line(62, 69, 116, 170, C.line, 1.6);
      a += line(62, 173, 116, 67, C.line, 1.6) + line(62, 173, 116, 175, C.line, 1.6);
      a += box(232, 98, 78, 48, C.night, C.neon, 2, 9) + text(271, 120, 'AND', 'mono small neon') + text(271, 136, 'h₁+h₂−1.5', 'mono small pale');
      a += line(200, 67, 232, 114, C.purple, 2) + line(200, 175, 232, 130, C.green, 2);
    }
    archPic.draw(a);

    const outs = PTS.map(([x1, x2]) => evalNet(x1, x2)).join(', ');
    r.set({
      Equation: hidden ? '2 hidden + 1 output' : `${w1}x₁ + ${w2}x₂ + (${b}) ≥ 0`,
      'Outputs (00,01,10,11)': outs,
      Score: `${right} / 4 correct`,
      Geometry: hidden ? 'Band between 2 lines' : '1 straight half-plane',
    });

    if (gate === 'XOR' && !hidden) {
      n.set('<strong>Linearly inseparable!</strong> Try every slider setting you like: one straight line cannot put <code>(0,1)</code> and <code>(1,0)</code> on one side while leaving <code>(0,0)</code> and <code>(1,1)</code> on the other. Switch to <strong>MLP (1 hidden layer)</strong> to combine two lines.');
    } else if (hidden) {
      n.set('<strong>Why hidden layers unlock deep learning:</strong> hidden neuron <code>h₁</code> draws an OR line, <code>h₂</code> draws a NAND line, and the output neuron intersects them to carve out the green diagonal band!');
    } else {
      n.set(right === 4 ? `<strong>Solved ${gate}!</strong> The dashed line <code>w₁x₁ + w₂x₂ + b = 0</code> cleanly separates the 1s from the 0s. Now switch the target to <strong>XOR</strong>.` : `Adjust the weights (slope of the boundary) and bias (shift) until all four corners have green rings.`);
    }
  };

  host.append(
    row(
      seg('Target logic', [['AND', 'AND'], ['OR', 'OR'], ['XOR', 'XOR']], gate, (v) => {
        gate = v;
        if (v === 'AND' && !hidden) { w1 = 1; w2 = 1; b = -1.5; }
        if (v === 'OR' && !hidden) { w1 = 1; w2 = 1; b = -0.5; }
        rebuildSliders();
        draw();
      }),
      seg('Network', [['single', 'Single perceptron'], ['mlp', 'MLP (1 hidden layer)']], 'single', (v) => {
        hidden = v === 'mlp';
        if (hidden) gate = 'XOR';
        rebuildSliders();
        draw();
      }),
    ),
    sliders,
    cols(pic.wrap, archPic.wrap),
    r.el,
    n.el,
  );
  rebuildSliders();
  draw();
}
