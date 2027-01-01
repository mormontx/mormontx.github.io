import { box, C, h, line, note, readouts, row, seg, svg, text } from '../kit';

/** A1.1.7 — Storage Architect: test 7 storage technologies against 5 engineering missions and physical thresholds. */
export default function (host: HTMLElement) {
  type MissionId = 'drone' | 'hospital' | 'school' | 'tablet' | 'museum';
  type DevId = 'ssd' | 'hdd' | 'emmc' | 'optical' | 'usb' | 'sd' | 'nas';

  const METRICS = ['Random Speed', 'Low Cost / GB', 'Shock Survival', 'Write Endurance', 'Shared / Fault-Tol.'];

  const MISSIONS: Record<MissionId, { label: string; brief: string; req: number[]; best: DevId; whyBest: string }> = {
    drone: {
      label: '1. Rugged 4K Drone',
      brief: 'High-speed 4K video recording in vibration & hard landings. Needs tiny removable cards that survive bumps.',
      req: [65, 35, 85, 65, 0],
      best: 'sd',
      whyBest: 'SD memory cards are featherlight, shockproof, fast enough for 4K bursts, and swap out in seconds.',
    },
    hospital: {
      label: '2. 120 TB Archive ($900)',
      brief: 'Store 120 TB of cold scan archives safely on a tight budget, written once and rarely opened.',
      req: [15, 85, 20, 40, 20],
      best: 'hdd',
      whyBest: 'HDDs win on cost per GB by a huge margin for massive cold archives that sit still on a rack.',
    },
    school: {
      label: '3. 30-User School Studio',
      brief: '30 students edit video together and the studio must survive a single dead drive without losing projects.',
      req: [50, 50, 30, 60, 85],
      best: 'nas',
      whyBest: 'NAS pools several drives with redundancy (RAID) over the network so many students collaborate safely.',
    },
    tablet: {
      label: '4. $140 Sealed Tablet',
      brief: 'Ultra-thin budget device: soldered onto the board, silent, low power, survives drops in a backpack.',
      req: [40, 60, 85, 45, 0],
      best: 'emmc',
      whyBest: 'eMMC flash solders straight onto the motherboard: cheap, tiny, silent, shockproof, and low power.',
    },
    museum: {
      label: '5. Museum Handout (5,000×)',
      brief: '5,000 cheap, tamper-resistant, read-only exhibition copies mailed to visitors with zero write need.',
      req: [0, 80, 35, 0, 0],
      best: 'optical',
      whyBest: 'Optical discs stamp out thousands of permanent read-only copies cheaply that cannot be accidentally wiped.',
    },
  };

  const DEVICES: Record<DevId, { name: string; tech: string; scores: number[]; note: string }> = {
    ssd: {
      name: 'NVMe SSD',
      tech: 'Flash chips (PCIe)',
      scores: [96, 38, 92, 78, 15],
      note: 'Blazingly fast & drop-proof, but pricey per TB for huge cold archives and not natively shared.',
    },
    hdd: {
      name: '3.5" HDD',
      tech: 'Spinning magnetic platters',
      scores: [28, 96, 22, 82, 20],
      note: 'Unbeatable cost per GB and high endurance, yet fragile moving arms shatter under shock.',
    },
    emmc: {
      name: 'Soldered eMMC',
      tech: 'Embedded flash on PCB',
      scores: [48, 66, 90, 52, 0],
      note: 'Compact, silent, low power & cheap for entry phones/tablets — slower than SSD and not upgradeable.',
    },
    optical: {
      name: 'Optical Disc',
      tech: 'Laser pits (CD/DVD/Blu-ray)',
      scores: [12, 88, 45, 5, 0],
      note: 'Tiny cost per copy and resistant to accidental overwrites, but small, slow, and needs a drive.',
    },
    usb: {
      name: 'USB Flash',
      tech: 'Portable flash',
      scores: [42, 55, 86, 40, 0],
      note: 'Pocket-sized for moving files by hand, yet easy to lose and wears faster than full SSDs.',
    },
    sd: {
      name: 'SD Memory Card',
      tech: 'Removable flash card',
      scores: [70, 48, 90, 68, 0],
      note: 'Tiny, rugged, removable flash tuned for cameras, drones and field sensors.',
    },
    nas: {
      name: 'RAID NAS',
      tech: 'Multi-drive network box',
      scores: [62, 68, 42, 84, 96],
      note: 'Built for teams: multi-user sharing over Ethernet plus drive-failure redundancy (RAID).',
    },
  };

  let mission: MissionId = 'drone';
  let dev: DevId = 'hdd';

  const briefEl = h('p', { class: 'lab-note' });
  const pic = svg(720, 225, 'Bar chart comparing selected storage device scores against the mission thresholds', 540);
  const r = readouts('Mission Verdict', 'Technology', 'Constraints Passed', 'Best Fit');
  const n = note();

  const draw = () => {
    const m = MISSIONS[mission];
    const d = DEVICES[dev];
    const x0 = 195;
    const bw = 425;
    let passed = 0;

    briefEl.innerHTML = `<strong>Mission brief:</strong> ${m.brief}`;
    let o = text(14, 22, `Active Mission: ${m.label}`, 'small', 'start');
    METRICS.forEach((label, i) => {
      const y = 44 + i * 34;
      const val = d.scores[i];
      const req = m.req[i];
      const ok = val >= req;
      if (ok) passed += 1;

      o += text(14, y + 17, label, 'small', 'start');
      o += box(x0, y + 4, bw, 20, '#faf8fe', C.line, 1, 5);
      o += `<rect x="${x0}" y="${y + 4}" width="${Math.round((bw * val) / 100)}" height="20" rx="5" fill="${ok ? C.green : C.purple}"/>`;
      if (req > 0) {
        const tx = x0 + Math.round((bw * req) / 100);
        o += line(tx, y, tx, y + 28, C.neon, 2.5, '4 2');
        o += text(tx, y - 2, `min ${req}`, 'small');
      }
      o += text(x0 + bw + 12, y + 18, ok ? 'PASS' : 'FAIL', 'mono', 'start');
    });

    o += text(x0, 214, 'Dashed green line = minimum requirement', 'small', 'start');
    pic.draw(o);

    const allOk = passed === METRICS.length;
    r.set({
      'Mission Verdict': allOk ? (dev === m.best ? 'OPTIMAL FIT!' : 'Viable') : 'REJECTED',
      Technology: d.tech,
      'Constraints Passed': `${passed} / ${METRICS.length}`,
      'Best Fit': DEVICES[m.best].name,
    });

    if (dev === m.best) {
      n.set(`<strong>✓ Textbook match!</strong> ${m.whyBest}`);
    } else if (allOk) {
      n.set(`<strong>Passes, but check the trade-off:</strong> ${d.name} clears every minimum bar, though <strong>${DEVICES[m.best].name}</strong> is the optimal fit here. ${m.whyBest}`);
    } else {
      const fails = METRICS.filter((_, i) => d.scores[i] < m.req[i]);
      n.set(`<strong>✗ Fails on ${fails.join(', ')}.</strong> ${d.note} Try another device!`);
    }
  };

  host.append(
    row(
      seg(
        'Engineering mission',
        [
          ['drone', '1. Drone'],
          ['hospital', '2. 120 TB'],
          ['school', '3. Studio'],
          ['tablet', '4. Tablet'],
          ['museum', '5. Museum'],
        ],
        mission,
        (v) => {
          mission = v;
          draw();
        },
      ),
    ),
    row(
      seg(
        'Candidate storage device',
        [
          ['ssd', 'SSD'],
          ['hdd', 'HDD'],
          ['emmc', 'eMMC'],
          ['optical', 'Optical'],
          ['usb', 'USB'],
          ['sd', 'SD Card'],
          ['nas', 'NAS'],
        ],
        dev,
        (v) => {
          dev = v;
          draw();
        },
      ),
    ),
    briefEl,
    pic.wrap,
    r.el,
    n.el,
  );
  draw();
}
