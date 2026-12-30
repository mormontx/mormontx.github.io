import { C, line, note, range, readouts, row, seg, svg, text } from '../kit';

/** Physical transmission media: Fibre optic light pulses vs Twisted-pair copper vs Wireless radio waves. */
export default function (host: HTMLElement) {
  type Medium = 'fibre' | 'copper' | 'wifi';
  let med: Medium = 'fibre';
  let dist = 80; // metres (10..2000 on log-like slider steps)
  let emi = 20;  // external interference / walls 0..100

  const DISTS = [10, 30, 60, 100, 250, 500, 1500, 5000];
  let dIdx = 2;

  const pic = svg(680, 215, 'Received signal waveform after attenuation and noise across the chosen transmission medium', 480);
  const r = readouts('Signal left', 'Noise pickup', 'Signal-to-noise (SNR)', 'Reliable link speed');
  const n = note();

  // Deterministic pseudo-noise for visual reproducibility
  const noiseAt = (i: number) => Math.sin(i * 12.9898) * 0.5 + Math.cos(i * 78.233) * 0.5;

  const draw = () => {
    dist = DISTS[dIdx];
    // Physics-inspired attenuation (amplitude 0..1 remaining) & noise (0..0.8)
    let amp = 1;
    let noise = 0.02;
    if (med === 'fibre') {
      // ~0.2 dB/km -> negligible loss even at 5 km; immune to electromagnetic noise
      amp = Math.exp(-dist / 35000);
      noise = 0.015;
    } else if (med === 'copper') {
      // Cat6 rated to 100 m; rapid skin-effect & resistive roll-off past 100 m; twists reject most EMI but not all
      amp = Math.exp(-dist / 160);
      noise = 0.03 + (emi / 100) * 0.22;
    } else {
      // Wi-Fi: inverse-distance path loss + walls/EMI absorption
      amp = Math.exp(-dist / 55) * (1 - (emi / 100) * 0.55);
      noise = 0.05 + (emi / 100) * 0.42;
    }
    amp = Math.max(0.02, amp);

    const snrRatio = (amp * amp) / (noise * noise);
    const snrDb = Math.max(-5, Math.round(10 * Math.log10(snrRatio)));

    // Digital bit pattern [1, 0, 1, 1, 0, 0, 1, 0] modulated onto received signal
    const bits = [1, 0, 1, 1, 0, 0, 1, 0];
    const W = 680;
    const x0 = 48;
    const pw = W - 68;
    const midY = 112;

    let o = line(x0, midY, x0 + pw, midY, C.line, 1.2, '4 3');
    o += line(x0, midY - 40, x0 + pw, midY - 40, '#ece6f5', 1) + text(40, midY - 36, '1', 'mono small', 'end');
    o += line(x0, midY + 40, x0 + pw, midY + 40, '#ece6f5', 1) + text(40, midY + 44, '0', 'mono small', 'end');

    // Bit column dividers & sent bit labels
    const bw = pw / bits.length;
    let errors = 0;
    bits.forEach((b, k) => {
      const bx = x0 + k * bw;
      if (k > 0) o += line(bx, 24, bx, 186, '#f3eef9', 1);
      // Sample received value at bit centre
      const sample = (b ? 1 : -1) * amp + noiseAt(k * 17 + emi) * noise;
      const decoded = sample >= 0 ? 1 : 0;
      if (decoded !== b) errors += 1;
      o += text(bx + bw / 2, 22, `sent ${b}`, 'small');
      o += text(bx + bw / 2, 202, decoded === b ? `read ${decoded}` : `ERR ${decoded}!`, decoded === b ? 'mono small' : 'mono');
    });

    // Received analog waveform
    const pts: string[] = [];
    const N = 200;
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      const bIdx = Math.min(bits.length - 1, Math.floor(u * bits.length));
      const target = bits[bIdx] ? 1 : -1;
      const carrier = med === 'wifi' ? Math.sin(u * Math.PI * 32) * target : target;
      const val = carrier * amp + noiseAt(i + emi * 0.3) * noise;
      const y = Math.max(28, Math.min(186, midY - val * 58));
      pts.push(`${(x0 + u * pw).toFixed(1)},${y.toFixed(1)}`);
    }
    const stroke = snrDb < 6 ? C.amber : med === 'fibre' ? C.green : C.purple;
    o += `<polyline points="${pts.join(' ')}" fill="none" stroke="${stroke}" stroke-width="2.3"/>`;
    pic.draw(o);

    let speed = 'Link lost';
    if (med === 'fibre') speed = snrDb > 20 ? '100 Gbit/s' : '10 Gbit/s';
    else if (med === 'copper') speed = dist <= 100 && snrDb >= 14 ? '10 Gbit/s' : dist <= 250 && snrDb >= 7 ? '100 Mbit/s' : 'Unreliable / fails';
    else speed = snrDb >= 20 ? '1.2 Gbit/s (shared)' : snrDb >= 10 ? '150 Mbit/s (shared)' : snrDb >= 4 ? '12 Mbit/s' : 'Disconnected';

    r.set({
      'Signal left': `${Math.round(amp * 100)}%`,
      'Noise pickup': med === 'fibre' ? '0% (light in glass)' : `${Math.round(noise * 100)}%`,
      'Signal-to-noise (SNR)': `${snrDb} dB`,
      'Reliable link speed': speed,
    });

    if (med === 'fibre') {
      n.set(`<strong>Total internal reflection in glass.</strong> At ${dist} m, light pulses lose almost no energy and ignore ${emi}% electrical interference completely—which is why fibre carries data between buildings, cities and continents.`);
    } else if (med === 'copper') {
      n.set(
        dist > 100
          ? `<strong>Beyond the 100 m Ethernet specification (${dist} m).</strong> Electrical resistance weakens the voltage (attenuation) until noise overwhelms the receiver${errors ? ` (${errors} bit error${errors > 1 ? 's' : ''} above)` : ''}.`
          : `Inside 100 m (${dist} m), twisting the wire pairs cancels out most electromagnetic interference, giving cheap, dependable gigabit links to desks.`,
      );
    } else {
      n.set(
        snrDb < 6
          ? `<strong>Signal drowned in noise (${snrDb} dB SNR).</strong> Radio waves spread out in all directions and are absorbed by walls; at ${dist} m with ${emi}% interference, frames corrupt and must be retransmitted.`
          : `Radio waves need no cables to each phone or laptop, but bandwidth is shared by everyone in range and encryption (WPA3/TLS) is vital because anyone nearby receives the wave.`,
      );
    }
  };

  host.append(
    row(
      seg('Medium', [['fibre', 'Fibre optic'], ['copper', 'Twisted-pair copper'], ['wifi', 'Wireless (Wi-Fi)']], med, (v) => { med = v; draw(); }),
      range('Distance', 0, DISTS.length - 1, 1, dIdx, (v) => { dIdx = v; draw(); }, (v) => (DISTS[v] >= 1000 ? `${DISTS[v] / 1000} km` : `${DISTS[v]} m`)),
      range('Walls & electrical noise', 0, 100, 10, emi, (v) => { emi = v; draw(); }, (v) => `${v}%`),
    ),
    pic.wrap,
    r.el,
    n.el,
  );
  draw();
}
