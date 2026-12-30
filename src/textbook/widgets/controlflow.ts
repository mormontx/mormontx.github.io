import { btn, buttons, cols, h, note, range, row, seg, slot, table } from '../kit';

/** Selection ordering (specific vs general elif trap) and short-circuit while-loop boundary safety. */
export default function (host: HTMLElement) {
  let tab: 'elif' | 'short' = 'elif';
  let bugOrder = false;
  let temp = 2;
  let rain = true;
  let stepIdx = 0;

  const topRow = row();
  const body = slot();
  const n = note();

  const MARKS = [6, 5, 7]; // all pass! What happens at index 3?

  const rebuildTop = () => {
    if (tab === 'elif') {
      topRow.replaceChildren(
        seg('Experiment', [['elif', '1. Selection order (if / elif)'], ['short', '2. Loop guard order (short-circuit)']], tab, (v) => { tab = v; rebuildTop(); draw(); }),
        seg('Branch order', [['good', 'Specific test first'], ['bad', 'General test first (bug!)']], bugOrder ? 'bad' : 'good', (v) => { bugOrder = v === 'bad'; draw(); }),
        range('Temperature', -5, 30, 1, temp, (v) => { temp = v; draw(); }, (v) => `${v} °C`),
        seg('Raining?', [['yes', 'True'], ['no', 'False']], rain ? 'yes' : 'no', (v) => { rain = v === 'yes'; draw(); }),
      );
    } else {
      topRow.replaceChildren(
        seg('Experiment', [['elif', '1. Selection order (if / elif)'], ['short', '2. Loop guard order (short-circuit)']], tab, (v) => { tab = v; rebuildTop(); draw(); }),
        seg('While condition', [['good', 'i < len(m) and m[i] >= 4'], ['bad', 'm[i] >= 4 and i < len(m)']], bugOrder ? 'bad' : 'good', (v) => { bugOrder = v === 'bad'; stepIdx = 0; draw(); }),
      );
    }
  };

  const draw = () => {
    if (tab === 'elif') {
      const branches: [string, boolean, string][] = bugOrder
        ? [
            ['if raining:', rain, '"Take an umbrella"'],
            ['elif raining and temp < 5:', rain && temp < 5, '"Stay in" (DEAD CODE!)'],
            ['else:', true, '"Enjoy the day"'],
          ]
        : [
            ['if raining and temp < 5:', rain && temp < 5, '"Stay in"'],
            ['elif raining:', rain, '"Take an umbrella"'],
            ['else:', true, '"Enjoy the day"'],
          ];

      let winner = -1;
      branches.forEach(([, cond], idx) => {
        if (winner === -1 && cond) winner = idx;
      });

      body.put(
        table(
          ['Order', 'Condition tested', 'Evaluates to', 'Action'],
          branches.map(([code, cond, act], idx) => [
            `#${idx + 1}`,
            code,
            idx > winner ? 'skipped (already matched)' : String(cond),
            idx === winner ? `RUNS → ${act}` : '—',
          ]),
          { on: winner },
        ),
      );

      if (bugOrder && rain && temp < 5) {
        n.set(`<strong>Masking bug!</strong> At ${temp} °C in the rain, you wanted <code>"Stay in"</code>—but because <code>if raining:</code> was placed first, it matched immediately and skipped every <code>elif</code> below it. Branch #2 can <em>never</em> execute for any input!`);
      } else {
        n.set(`In an <code>if / elif / else</code> chain, <strong>at most one</strong> branch runs: the first true test from the top. Always order conditions from most specific (narrowest) to most general.`);
      }
      return;
    }

    // Tab 2: short-circuit loop guard on marks = [6, 5, 7] (length 3, all >= 4!)
    const maxStep = 3; // i = 0, 1, 2, 3
    const rows: string[][] = [];
    for (let i = 0; i <= stepIdx; i++) {
      if (!bugOrder) {
        const left = i < MARKS.length;
        const right = left ? `${MARKS[i]} >= 4 → true` : 'NOT EVALUATED (short-circuit!)';
        const res = left ? 'Continue loop (i += 1)' : 'Clean exit at i = 3';
        rows.push([String(i), `i < 3 → ${left}`, right, res]);
      } else {
        if (i < MARKS.length) {
          rows.push([String(i), `m[${i}] >= 4 → true`, `i < 3 → true`, 'Continue loop (i += 1)']);
        } else {
          rows.push(['3', 'm[3] >= 4 → CRASH!', 'never reached', 'IndexError / ArrayIndexOutOfBoundsException!']);
        }
      }
    }

    body.put(
      cols(
        h('div', { class: 'wg-out' }, `marks = [6, 5, 7]   # indices 0, 1, 2 (length 3)\ni = 0\nwhile ${bugOrder ? 'marks[i] >= 4 and i < len(marks)' : 'i < len(marks) and marks[i] >= 4'}:\n    i += 1`),
        h(
          'div',
          {},
          buttons(
            btn('← Back', () => { if (stepIdx > 0) { stepIdx--; draw(); } }),
            btn('Next iteration →', () => { if (stepIdx < maxStep) { stepIdx++; draw(); } }, true),
            btn('Reset', () => { stepIdx = 0; draw(); }),
          ),
        ),
      ),
      table(['i', 'First test (left of AND)', 'Second test (right of AND)', 'Outcome'], rows, {
        cell: (rIdx, cIdx) => (bugOrder && rIdx === 3 && (cIdx === 1 || cIdx === 3) ? 'is-bad' : !bugOrder && rIdx === 3 ? 'is-on' : ''),
      }),
    );

    if (stepIdx < 3) {
      n.set(`Press <strong>Next iteration →</strong> until <code>i</code> reaches <code>3</code> (one past the last valid index of <code>marks</code>).`);
    } else if (!bugOrder) {
      n.set('<strong>Short-circuit evaluation saved the program!</strong> When <code>i = 3</code>, <code>i &lt; len(marks)</code> is <code>False</code>. Because <code>False AND anything</code> is guaranteed to be <code>False</code>, Python and Java skip <code>marks[3]</code> completely.');
    } else {
      n.set('<strong>Boundary crash!</strong> Putting <code>marks[i] &gt;= 4</code> first worked while a failing mark stopped the loop early—until a list arrived where <em>everyone</em> passed, causing <code>marks[3]</code> to read past the end of the array!');
    }
  };

  rebuildTop();
  host.append(topRow, body.el, n.el);
  draw();
}
