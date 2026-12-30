import { box, btn, buttons, C, cols, h, note, seg, slot, svg, table, text } from '../kit';

/** Memory frames, local vs global variable scope, and line-by-line debugger trace. */
export default function (host: HTMLElement) {
  type Variant = 'pure' | 'global';
  let mode: Variant = 'pure';
  let stepIdx = 0;

  interface Step {
    line: number;
    globals: [string, string][];
    frameName: string | null;
    locals: [string, string][];
    out: string;
    why: string;
  }

  const SCRIPTS: Record<Variant, { lines: string[]; steps: Step[] }> = {
    pure: {
      lines: [
        '1  rate = 2                  # global constant',
        '2  def scale(x):',
        '3      temp = x * rate       # temp & x are local',
        '4      return temp',
        '5  a = scale(5)',
        '6  b = scale(5)',
      ],
      steps: [
        { line: 1, globals: [['rate', '2']], frameName: null, locals: [], out: '—', why: 'Line 1 creates <code>rate = 2</code> in the <strong>global frame</strong>.' },
        { line: 5, globals: [['rate', '2']], frameName: 'scale(x=5)', locals: [['x', '5']], out: '—', why: 'Calling <code>scale(5)</code> pushes a fresh <strong>local stack frame</strong> with parameter <code>x = 5</code>.' },
        { line: 3, globals: [['rate', '2']], frameName: 'scale(x=5)', locals: [['x', '5'], ['temp', '10']], out: '—', why: '<code>temp = 10</code> lives only inside this local frame; it reads <code>rate</code> without changing it.' },
        { line: 4, globals: [['rate', '2'], ['a', '10']], frameName: null, locals: [], out: 'a = 10', why: '<code>return temp</code> sends <code>10</code> back to <code>a</code>, and the local frame is <strong>destroyed</strong> (memory freed!).' },
        { line: 6, globals: [['rate', '2'], ['a', '10']], frameName: 'scale(x=5)', locals: [['x', '5'], ['temp', '10']], out: 'a = 10', why: 'Second call <code>scale(5)</code> gets a brand-new local frame. Because nothing mutated global state, the same input guarantees the same output!' },
        { line: 4, globals: [['rate', '2'], ['a', '10'], ['b', '10']], frameName: null, locals: [], out: 'a = 10, b = 10', why: '<strong>Referential transparency:</strong> <code>scale(5)</code> returned <code>10</code> both times, and local variables left zero clutter in RAM.' },
      ],
    },
    global: {
      lines: [
        '1  total = 10                # mutable global!',
        '2  def add_five(x):',
        '3      global total',
        '4      total = total + x     # mutates global',
        '5      return total',
        '6  a = add_five(5); b = add_five(5)',
      ],
      steps: [
        { line: 1, globals: [['total', '10']], frameName: null, locals: [], out: '—', why: '<code>total = 10</code> sits in the shared global frame where any function can alter it.' },
        { line: 6, globals: [['total', '10']], frameName: 'add_five(x=5)', locals: [['x', '5']], out: '—', why: 'First call <code>add_five(5)</code> opens a local frame with <code>x = 5</code>.' },
        { line: 4, globals: [['total', '15']], frameName: 'add_five(x=5)', locals: [['x', '5']], out: '—', why: '<strong>Side effect!</strong> Line 4 reaches out of its local scope and overwrites global <code>total</code> from 10 to 15.' },
        { line: 5, globals: [['total', '15'], ['a', '15']], frameName: null, locals: [], out: 'a = 15', why: 'First call returns <code>15</code>. Notice global <code>total</code> remains permanently changed.' },
        { line: 4, globals: [['total', '20'], ['a', '15']], frameName: 'add_five(x=5)', locals: [['x', '5']], out: 'a = 15', why: 'Second identical call <code>add_five(5)</code> mutates global <code>total</code> again to <code>20</code>!' },
        { line: 5, globals: [['total', '20'], ['a', '15'], ['b', '20']], frameName: null, locals: [], out: 'a = 15, b = 20 (!)', why: '<strong>Hidden coupling bug:</strong> <code>add_five(5)</code> gave <code>15</code> the first time and <code>20</code> the second time! In a 10,000-line program, mutable globals make bugs huge mysteries.' },
      ],
    },
  };

  const codeSlot = slot();
  const pic = svg(330, 210, 'RAM diagram showing the Global Frame and active Local Stack Frame', 270);
  const traceSlot = slot();
  const n = note();

  const back = btn('← Step back', () => { if (stepIdx > 0) { stepIdx--; draw(); } });
  const next = btn('Step line →', () => { if (stepIdx < SCRIPTS[mode].steps.length - 1) { stepIdx++; draw(); } }, true);

  const draw = () => {
    const sc = SCRIPTS[mode];
    const st = sc.steps[stepIdx];
    back.disabled = stepIdx === 0;
    next.disabled = stepIdx === sc.steps.length - 1;

    codeSlot.put(
      h(
        'div',
        { class: 'wg-out', style: 'font-size:0.8rem;line-height:1.75' },
        ...sc.lines.map((ln, idx) =>
          h(
            'div',
            {
              style: idx + 1 === st.line ? 'background:#2d1b4e;color:#39ff14;padding:0 0.35rem;border-left:3px solid #39ff14' : 'color:#e0d0ff;padding:0 0.35rem',
            },
            (idx + 1 === st.line ? '● ' : '  ') + ln,
          ),
        ),
      ),
    );

    let o = box(10, 12, 310, 86, C.paper, C.purple, 1.8, 10) + text(22, 32, 'Global Frame (lives whole run)', 'small', 'start');
    st.globals.forEach(([k, v], i) => {
      o += box(22 + i * 96, 44, 88, 42, '#fff', C.line, 1.4, 6) + text(66 + i * 96, 62, k, 'mono small') + text(66 + i * 96, 80, v, 'mono');
    });

    if (st.frameName) {
      o += box(10, 112, 310, 88, C.night, C.neon, 2, 10) + text(22, 132, `Local Stack Frame: ${st.frameName}`, 'small neon', 'start');
      st.locals.forEach(([k, v], i) => {
        o += box(22 + i * 104, 144, 94, 44, '#24143d', C.green, 1.5, 6) + text(69 + i * 104, 162, k, 'mono small pale') + text(69 + i * 104, 181, v, 'mono neon');
      });
    } else {
      o += box(10, 112, 310, 88, '#faf8fe', C.line, 1.4, 10) + text(165, 160, '(no active local function frame)', 'small');
    }
    pic.draw(o);

    traceSlot.put(
      table(
        ['Step', 'Active line', 'Globals', 'Locals', 'Result so far'],
        sc.steps.slice(0, stepIdx + 1).map((s, idx) => [
          String(idx + 1),
          `Line ${s.line}`,
          s.globals.map(([k, v]) => `${k}=${v}`).join(', '),
          s.locals.length ? s.locals.map(([k, v]) => `${k}=${v}`).join(', ') : '—',
          s.out,
        ]),
        { on: stepIdx },
      ),
    );
    n.set(st.why);
  };

  host.append(
    seg('Design style', [['pure', 'Local variables & parameters (safe)'], ['global', 'Mutable global variable (side effects)']], mode, (v) => {
      mode = v;
      stepIdx = 0;
      draw();
    }),
    cols(codeSlot.el, pic.wrap),
    buttons(back, next, btn('Reset', () => { stepIdx = 0; draw(); })),
    traceSlot.el,
    n.el,
  );
  draw();
}
