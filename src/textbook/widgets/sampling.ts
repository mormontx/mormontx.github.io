import { C, line, note, range, readouts, row, seg, svg, text } from '../kit';

/** Continuous sound wave -> discrete time (sampling rate) and discrete amplitude (bit depth). */
export default function (host: HTMLElement) {
  let freq = 3; // cycles across window (think 300 Hz .. 1200 Hz)
  let rate = 16; // samples across window
  let bits = 4; // bit depth: 2, 3, 4, 8
  const W = 680;
  const H = 250;
  const pic = svg(W, H, 'A smooth sound wave alongside its digital staircase reconstruction', 480);
  const r = readouts('Wave frequency', 'Sampling rate', 'Quantization levels (2ᵇ)', 'Bit rate (mono)');
  const n = note();

  const X = (u: number) => 46 + u * (W - 66);
  const Y = (v: number) => 125 - v * 92; // v in [-1, 1]

  const wave = (u: number) => Math.sin(2 * Math.PI * freq * u);

  const quantize = (v: number) => {
    const levels = 2 ** bits;
    const step = 2 / (levels - 1);
    const idx = Math.round(((v + 1) / 2) * (levels - 1));
    return -1 + idx * step;
  };

  const draw = () => {
    const levels = 2 ** bits;
    let o = '';
    // Amplitude grid lines for low bit depth so quantization rungs are visible
    if (levels <= 16) {
      for (let i = 0; i < levels; i++) {
        const lv = -1 + (2 * i) / (levels - 1);
        o += line(46, Y(lv), W - 20, Y(lv), '#f1ecf9', 1);
      }
    }
    o += line(46, Y(0), W - 20, Y(0), C.line, 1.2, '4 3') + text(38, Y(1) + 4, '+1', 'small', 'end') + text(38, Y(0) + 4, '0', 'small', 'end') + text(38, Y(-1) + 4, '−1', 'small', 'end');

    // True continuous analog wave
    const analogPts: string[] = [];
    for (let i = 0; i <= 240; i++) {
      const u = i / 240;
      analogPts.push(`${X(u).toFixed(1)},${Y(wave(u)).toFixed(1)}`);
    }
    o += `<polyline points="${analogPts.join(' ')}" fill="none" stroke="#c4b5fd" stroke-width="2.5"/>`;

    // Sampled & quantized digital staircase + sample dots
    const samples: [number, number][] = [];
    let errSq = 0;
    for (let k = 0; k <= rate; k++) {
      const u = k / rate;
      const yTrue = wave(u);
      const yQ = quantize(yTrue);
      errSq += (yTrue - yQ) ** 2;
      samples.push([u, yQ]);
    }
    let stair = `M${X(samples[0][0]).toFixed(1)},${Y(samples[0][1]).toFixed(1)}`;
    for (let k = 0; k < samples.length - 1; k++) {
      const xNext = X(samples[k + 1][0]).toFixed(1);
      const yNext = Y(samples[k + 1][1]).toFixed(1);
      stair += ` H${xNext} V${yNext}`;
    }
    o += `<path d="${stair}" fill="none" stroke="${C.green}" stroke-width="2.4"/>`;
    for (const [u, yQ] of samples) {
      o += `<circle cx="${X(u).toFixed(1)}" cy="${Y(yQ).toFixed(1)}" r="4" fill="${C.neon}" stroke="${C.night}" stroke-width="1.5"/>`;
    }

    o += text(54, 18, 'Purple: continuous physical wave   Green: digital binary staircase', 'small', 'start');
    o += text(W - 20, H - 8, '10 ms window of sound →', 'small', 'end');
    pic.draw(o);

    const hz = freq * 100;
    const sps = rate * 100; // since window is 10 ms (0.01 s)
    const bytesPerSec = (sps * bits) / 8;
    const rmsErr = Math.sqrt(errSq / samples.length);

    r.set({
      'Wave frequency': `${hz} Hz`,
      'Sampling rate': `${sps.toLocaleString('en')} Hz`,
      'Quantization levels (2ᵇ)': `${levels} (${bits}-bit)`,
      'Bit rate (mono)': `${bytesPerSec.toLocaleString('en')} B/s`,
    });

    if (rate < 2 * freq) {
      n.set(`<strong>Aliasing!</strong> Sampling at ${sps} Hz is below twice the ${hz} Hz wave frequency (the <strong>Nyquist limit</strong>, ${2 * hz} Hz). Too few measurements per cycle fool the computer into reconstructing a slower phantom wave.`);
    } else if (bits <= 2) {
      n.set(`<strong>Coarse quantization.</strong> With only ${bits} bits (${levels} levels), each sample is rounded hard (RMS rounding error ${rmsErr.toFixed(2)}), heard as harsh background hiss.`);
    } else {
      n.set(`Sampling above ${2 * hz} Hz captures every cycle, and ${bits} bits give ${levels} amplitude steps (rounding error ${rmsErr.toFixed(3)}). Doubling either setting doubles the file size.`);
    }
  };

  host.append(
    row(
      range('Sound frequency', 1, 8, 1, freq, (v) => { freq = v; draw(); }, (v) => `${v * 100} Hz`),
      range('Sampling rate', 4, 40, 2, rate, (v) => { rate = v; draw(); }, (v) => `${v * 100} Hz`),
      seg('Bit depth', [[2, '2-bit'], [3, '3-bit'], [4, '4-bit'], [8, '8-bit']], bits, (v) => { bits = v; draw(); }),
    ),
    pic.wrap,
    r.el,
    n.el,
  );
  draw();
}
