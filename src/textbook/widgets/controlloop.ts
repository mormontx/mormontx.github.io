import { box, C, line, note, readouts, row, seg, svg, text } from '../kit';

/** A1.3.7 — When Sensors Lie: Real-World Control Loops, Sensor Faults & Hardware Fail-Safes. */
export default function (host: HTMLElement) {
  type Sys = 'car' | 'lift' | 'irrigation' | 'traffic';
  type Arch = 'open' | 'closed' | 'failsafe';
  type Fault = 'normal' | 'blocked' | 'disturb' | 'power';

  const SYS: Record<Sys, { name: string; goal: string; actuator: string; sensor: string; safeState: string; blockNote: string; disturbNote: string }> = {
    car: {
      name: 'Autonomous Car',
      goal: 'Safe speed & gap',
      actuator: 'Brakes / Motor',
      sensor: 'Camera + Radar + Lidar',
      safeState: 'Hazard lights + controlled stop',
      blockNote: 'Mud blinds the front camera — single-sensor feedback misjudges a stopped truck ahead!',
      disturbNote: 'Black ice halves tyre grip; braking distance doubles unexpectedly.',
    },
    lift: {
      name: 'Passenger Lift',
      goal: 'Stop at Floor 5',
      actuator: 'Hoist & Brakes',
      sensor: 'Floor & Door Sensors',
      safeState: 'Spring brakes clamp shut!',
      blockNote: 'A stuck optical floor sensor tells the lift it is still moving past Floor 5.',
      disturbNote: 'Extra passengers step inside, doubling the load weight suddenly.',
    },
    irrigation: {
      name: 'Smart Irrigation',
      goal: 'Soil moisture 45%',
      actuator: 'Water Valve & Pump',
      sensor: 'Moisture + Rain Sensor',
      safeState: 'Valve springs closed',
      blockNote: 'Corroded soil probe falsely reads 0% dry — flooding the crop non-stop!',
      disturbNote: 'Sudden summer storm dumps 30 mm of rain on the field.',
    },
    traffic: {
      name: 'Traffic Signals',
      goal: 'Safe junction flow',
      actuator: 'Signal Lamps',
      sensor: 'Induction Loops',
      safeState: 'All-red / flashing amber',
      blockNote: 'A failed road detector never reports waiting cars on the side road.',
      disturbNote: 'Concert lets out: sudden 5× surge on the East–West avenue.',
    },
  };

  let sys: Sys = 'lift';
  let arch: Arch = 'closed';
  let fault: Fault = 'power';

  const pic = svg(740, 215, 'Control loop block diagram with optional feedback sensor and independent hardware fail-safe', 540);
  const r = readouts('System', 'Architecture', 'Outcome', 'Risk Level');
  const n = note();

  const draw = () => {
    const s = SYS[sys];
    const hasFb = arch !== 'open';
    const hasSafe = arch === 'failsafe';
    const danger =
      (fault === 'power' && !hasSafe) ||
      (fault === 'blocked' && hasFb && !hasSafe) ||
      (fault === 'disturb' && !hasFb);

    let o = '';
    o += box(14, 34, 130, 52, C.paper, C.purple, 1.5, 10) + text(79, 56, 'Set Point', 'small') + text(79, 75, s.goal, 'small');
    o += box(182, 34, 145, 52, C.night, C.neon, 2, 8) + text(254, 56, 'Controller', 'neon') + text(254, 75, arch === 'open' ? 'blind timer' : 'compares error', 'small pale');
    o += box(365, 34, 160, 52, fault === 'power' && !hasSafe ? '#fef3c7' : C.paper, fault === 'power' && !hasSafe ? C.amber : C.purple, 2, 8) + text(445, 56, 'Actuator', 'small') + text(445, 75, s.actuator, 'small');
    o += box(563, 34, 160, 52, C.mint, C.green, 2, 8) + text(643, 56, 'Physical World', 'small') + text(643, 75, s.name, 'small');

    o += line(144, 60, 182, 60, C.purple, 2);
    o += line(327, 60, 365, 60, fault === 'power' ? C.amber : C.green, 2.5);
    o += line(525, 60, 563, 60, C.green, 2.5);

    if (hasFb) {
      const badFb = fault === 'blocked' || fault === 'power';
      o += box(340, 132, 210, 52, badFb ? '#fef3c7' : C.lilac, badFb ? C.amber : C.purple, 2, 8);
      o += text(445, 154, badFb ? 'SENSOR FAULT!' : 'Sensor Feedback', 'mono');
      o += text(445, 173, s.sensor, 'small');
      o += line(643, 86, 643, 158, badFb ? C.amber : C.green, 2);
      o += line(643, 158, 550, 158, badFb ? C.amber : C.green, 2);
      o += line(340, 158, 254, 158, badFb ? C.amber : C.green, 2, badFb ? '5 4' : '');
      o += line(254, 158, 254, 86, badFb ? C.amber : C.green, 2, badFb ? '5 4' : '');
    } else {
      o += box(315, 132, 245, 52, '#faf8fe', C.line, 1.5, 8);
      o += text(437, 155, 'NO FEEDBACK PATH', 'small');
      o += text(437, 173, 'open loop never checks output', 'small');
    }

    if (hasSafe) {
      const tripped = fault === 'power' || fault === 'blocked';
      o += box(14, 132, 200, 52, tripped ? C.neon : C.mint, C.green, 2.5, 8);
      o += text(114, 154, 'Hardware Fail-Safe', 'mono');
      o += text(114, 173, tripped ? `ACTIVE: ${s.safeState}` : 'standby / watchdog', 'small');
    }

    pic.draw(o);

    let outcome = 'Safe & accurate';
    let risk = 'Low';
    let msg = '';

    if (fault === 'normal') {
      outcome = arch === 'open' ? 'Drifts if uncalibrated' : 'Holds target tightly';
      risk = arch === 'open' ? 'Medium' : 'Low';
      msg =
        arch === 'open'
          ? 'Under calm conditions an open-loop timer looks fine — until the first disturbance or weight change appears!'
          : `Closed-loop feedback measures the real output and trims the ${s.actuator.toLowerCase()} continuously.`;
    } else if (fault === 'disturb') {
      outcome = hasFb ? 'Self-corrects!' : 'Fails to adapt!';
      risk = hasFb ? 'Low' : 'High';
      msg = hasFb
        ? `<strong>✓ Closed-loop wins!</strong> ${s.disturbNote} Because the sensor measures the real effect, the controller adjusts automatically.`
        : `<strong>✗ Open-loop blindness!</strong> ${s.disturbNote} With no sensor feedback, the controller repeats its blind timer as if nothing happened.`;
    } else if (fault === 'blocked') {
      outcome = hasSafe ? 'Cross-check + safe halt' : hasFb ? 'Fooling feedback!' : 'Blind anyway';
      risk = hasSafe ? 'Low' : 'Critical!';
      msg = hasSafe
        ? `<strong>✓ Redundancy & watchdog save the day!</strong> Sensor fusion compares independent sensors, spots the disagreement, and triggers: <em>${s.safeState}</em>.`
        : hasFb
          ? `<strong>✗ “Garbage in, garbage out” feedback!</strong> ${s.blockNote} A closed loop blindly trusts a lying sensor unless redundant sensors or watchdogs intervene.`
          : 'An open loop never even reads a sensor, so it cannot react to either the fault or the environment.';
    } else {
      // power cut
      outcome = hasSafe ? s.safeState : 'UNCONTROLLED!';
      risk = hasSafe ? 'Low' : 'Catastrophic!';
      msg = hasSafe
        ? `<strong>✓ Fail-safe engineering!</strong> No software can run without electricity. Spring-loaded hardware automatically drops into: <strong>${s.safeState}</strong>.`
        : `<strong>✗ Software cannot catch a power cut!</strong> When electricity dies, controllers and sensors go dark. Real-world safety demands mechanical fail-safes that require <em>zero power</em> to hold safe.`;
    }

    r.set({
      System: s.name,
      Architecture: arch === 'open' ? 'Open-Loop' : arch === 'closed' ? 'Closed-Loop' : 'Closed + Fail-Safe',
      Outcome: outcome,
      'Risk Level': danger ? `${risk} ⚠` : risk,
    });
    n.set(msg);
  };

  host.append(
    row(
      seg('System', [['car', 'Car Braking'], ['lift', 'Lift'], ['irrigation', 'Irrigation'], ['traffic', 'Traffic']], sys, (v) => { sys = v; draw(); }),
      seg('Architecture', [['open', 'Open-Loop'], ['closed', 'Closed-Loop'], ['failsafe', 'Closed + Fail-Safe']], arch, (v) => { arch = v; draw(); }),
    ),
    row(
      seg('Inject fault', [['normal', 'Normal'], ['disturb', 'External Disturbance'], ['blocked', 'Sensor Blocked'], ['power', 'Power Cut']], fault, (v) => { fault = v; draw(); }),
    ),
    pic.wrap,
    r.el,
    n.el,
  );
  draw();
}
