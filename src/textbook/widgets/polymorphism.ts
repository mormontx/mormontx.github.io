import { box, btn, buttons, C, line, note, readouts, row, seg, svg, text } from '../kit';

/** OOP Multiple Classes Lab (HL): Dynamic polymorphism via method overriding + Observer design pattern live simulator. */
export default function (host: HTMLElement) {
  let tab: 'poly' | 'obs' = 'poly';
  let idx = -1;
  let temp = 24;
  let subs = [true, true, false]; // MapDisplay, HeatAlert, DatabaseLog

  const SENSORS = [
    { cls: 'Thermometer', parent: 'Sensor', raw: '295.4 K', out: '22.3 °C', how: 'Overrides read(): converts Kelvin voltage to °C' },
    { cls: 'Anemometer', parent: 'Sensor', raw: '14 pulses/s', out: '6.8 m/s', how: 'Overrides read(): converts cup spin rate to wind speed' },
    { cls: 'RainGauge', parent: 'Sensor', raw: '3 tips', out: '0.6 mm', how: 'Overrides read(): multiplies bucket tips by 0.2 mm' },
  ];

  const OBS = [
    { name: 'MapDisplay', react: (t: number) => `Draws "${t} °C" on map` },
    { name: 'HeatAlert', react: (t: number) => (t >= 35 ? 'SENDS SMS WARNING!' : 'Quiet (< 35 °C)') },
    { name: 'ArchiveLog', react: (t: number) => `Appends ${t} to CSV` },
  ];

  const pic = svg(680, 215, 'Class relationships and runtime message passing', 500);
  const ctrl = row();
  const act = row();
  const r = readouts('Concept', 'Caller knows only', 'Runtime dispatch', 'Extensibility');
  const n = note();

  const rebuild = () => {
    ctrl.replaceChildren(
      seg('OOP Architecture', [['poly', 'Polymorphism & Abstract Class (B3.2.2–3)'], ['obs', 'Observer Design Pattern (B3.2.5)']], tab, (v) => {
        tab = v;
        idx = -1;
        rebuild();
        draw();
      }),
    );
    if (tab === 'poly') {
      act.replaceChildren(
        buttons(
          btn('Step loop: s.read()', () => { idx = (idx + 1) % SENSORS.length; draw(); }, true),
          btn('Reset', () => { idx = -1; draw(); }),
        ),
      );
    } else {
      act.replaceChildren(
        buttons(
          btn('Station: 24 °C reading', () => { temp = 24; draw(); }),
          btn('Station: 38 °C heatwave!', () => { temp = 38; draw(); }, true),
          ...OBS.map((ob, i) =>
            btn(`${subs[i] ? 'Unsubscribe' : 'Subscribe'} ${ob.name}`, () => {
              subs[i] = !subs[i];
              draw();
            }),
          ),
        ),
      );
    }
  };

  const draw = () => {
    if (tab === 'poly') {
      let o = box(230, 12, 220, 52, C.night, C.purple, 2, 10);
      o += text(340, 33, '«abstract» Sensor', 'mono small neon') + text(340, 52, '+ abstract read(): String', 'mono small pale');

      SENSORS.forEach((s, i) => {
        const x = 24 + i * 222;
        const on = i === idx;
        o += line(x + 95, 96, 340, 64, on ? C.green : C.line, on ? 2.8 : 1.5);
        o += box(x, 96, 190, 104, on ? C.mint : C.paper, on ? C.green : C.purple, on ? 2.5 : 1.5, 10);
        o += text(x + 95, 118, s.cls, 'mono');
        o += text(x + 95, 140, `raw: ${s.raw}`, 'small');
        o += box(x + 16, 152, 158, 34, on ? C.night : '#fff', C.green, 1.5, 7);
        o += text(x + 95, 174, on ? `→ "${s.out}"` : '@Override read()', on ? 'mono small neon' : 'mono small');
      });
      pic.draw(o);

      const cur = idx >= 0 ? SENSORS[idx] : null;
      r.set({
        Concept: 'Dynamic polymorphism',
        'Caller knows only': 'Sensor (abstract parent)',
        'Runtime dispatch': cur ? `${cur.cls}.read()` : 'Press Step loop',
        Extensibility: 'Add CO2Sensor with 0 loop edits',
      });
      n.set(
        cur
          ? `<strong>Loop index ${idx}:</strong> the variable has type <code>Sensor</code>, yet at runtime it points to a <strong>${cur.cls}</strong>. ${cur.how} → <code>"${cur.out}"</code>.`
          : 'The loop simply runs <code>for (Sensor s : station) print(s.read());</code>. Press <strong>Step loop: s.read()</strong> to watch one interface take three forms.',
      );
      return;
    }

    // Observer pattern view
    let o = box(20, 62, 190, 92, C.night, C.neon, 2, 12);
    o += text(115, 88, 'Subject: Station', 'mono neon');
    o += text(115, 112, `reading = ${temp} °C`, 'mono pale');
    o += text(115, 136, `observers: ${subs.filter(Boolean).length}`, 'small pale');

    OBS.forEach((ob, i) => {
      const y = 18 + i * 66;
      const active = subs[i];
      o += line(210, 108, 290, y + 26, active ? C.green : '#e5e0f0', active ? 2.5 : 1.2, active ? '' : '4 4');
      o += box(290, y, 370, 52, active ? '#fff' : '#faf8fe', active ? C.green : C.line, active ? 2 : 1.2, 10);
      o += text(306, y + 22, `${ob.name} ${active ? '(registered)' : '(not subscribed)'}`, 'mono small', 'start');
      o += text(306, y + 41, active ? `→ ${ob.react(temp)}` : '(receives no notification)', 'small', 'start');
    });
    pic.draw(o);

    r.set({
      Concept: 'Observer pattern',
      'Caller knows only': 'Observer interface list',
      'Runtime dispatch': `${subs.filter(Boolean).length} notified on update`,
      Extensibility: 'Subscribe/unsubscribe live',
    });
    n.set('<strong>Loose coupling:</strong> <code>Station</code> does not import or mention <code>MapDisplay</code>, <code>HeatAlert</code> or <code>ArchiveLog</code>. It merely loops over its registered list when a reading arrives—the same pattern used by GUI buttons, spreadsheets and reactive web apps.');
  };

  rebuild();
  host.append(ctrl, pic.wrap, act, r.el, n.el);
  draw();
}
