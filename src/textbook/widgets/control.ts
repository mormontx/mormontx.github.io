import { C, line, note, range, row, seg, svg, text } from '../kit';

/** Two hours in a heated room: open loop (a timer) against closed loop (a thermostat). */
export default function (host: HTMLElement) {
  let mode = 'closed';
  let outside = 5;
  const W = 680;
  const pic = svg(W, 270, 'Room temperature over two hours, with the heater shown below', 480);
  const n = note();
  const X = (t: number) => 44 + (t / 120) * (W - 60);
  const Y = (v: number) => 200 - ((v - 0) / 32) * 180;
  const draw = () => {
    let temp = 12;
    let on = true;
    const pts: number[] = [];
    const heat: boolean[] = [];
    for (let t = 0; t <= 120; t += 1) {
      if (mode === 'closed') { if (temp < 19.5) on = true; else if (temp > 20.5) on = false; } else on = t % 20 < 10;
      pts.push(temp);
      heat.push(on);
      temp += (on ? 1.05 : 0) - 0.035 * (temp - (t >= 60 ? outside - 6 : outside));
    }
    let o = '';
    for (const v of [0, 10, 20, 30]) o += line(44, Y(v), W - 16, Y(v), v === 20 ? C.green : '#ece6f5', 1.5, v === 20 ? '6 4' : '') + text(36, Y(v) + 4, `${v}°`, 'small', 'end');
    o += text(W - 18, Y(20) - 7, 'set point 20°', 'small', 'end') + line(X(60), 14, X(60), 206, C.line, 1.5, '3 4') + text(X(60) + 6, 24, 'colder outside from here', 'small', 'start');
    o += `<polyline points="${pts.map((v, t) => `${X(t).toFixed(1)},${Y(v).toFixed(1)}`).join(' ')}" fill="none" stroke="${C.purple}" stroke-width="3"/>`;
    o += heat.map((x, t) => (x && t < 120 ? `<rect x="${X(t).toFixed(1)}" y="216" width="${(X(1) - X(0) + 0.4).toFixed(1)}" height="16" fill="${C.neon}"/>` : '')).join('');
    o += text(36, 229, 'heater', 'small', 'end') + [0, 30, 60, 90, 120].map((t) => text(X(t), 254, `${t} min`, 'small', t === 120 ? 'end' : 'middle')).join('');
    pic.draw(o);
    const late = pts.slice(90);
    const [lo, hi] = [Math.min(...late), Math.max(...late)];
    n.set(mode === 'closed' ? `<strong>Closed loop.</strong> The sensor’s reading feeds back to the controller, which switches the heater when the room drifts from 20°. In the last half hour the room stays between ${lo.toFixed(1)}° and ${hi.toFixed(1)}°, even though it got colder outside.` : `<strong>Open loop.</strong> The heater follows a timer: 10 minutes on, 10 off. Nothing measures the room, so nothing corrects it. In the last half hour it is between ${lo.toFixed(1)}° and ${hi.toFixed(1)}°.`);
  };
  host.append(row(seg('Control', [['closed', 'Closed loop'], ['open', 'Open loop']] as [string, string][], mode, (v) => { mode = v; draw(); }), range('Outside', -5, 20, 1, outside, (v) => { outside = v; draw(); }, (v) => `${v}°`)), pic.wrap, n.el);
  draw();
}
