import { btn, buttons, cols, h, note, readouts, slot } from '../kit';

/** Sequential file modes ("r", "w", "a"), line cursor, RAM write buffer, and close() vs crash data loss. */
export default function (host: HTMLElement) {
  let disk: string[] = ['Ana,6', 'Ben,7'];
  let buffer: string[] = [];
  let mode: 'closed' | 'r' | 'w' | 'a' = 'closed';
  let cursor = 0;
  let lastRead = '—';
  let seq = 1;

  const view = slot();
  const actSlot = slot();
  const r = readouts('File state', 'Read cursor', 'RAM write buffer', 'Lines on SSD');
  const n = note();

  const openAs = (m: 'r' | 'w' | 'a') => {
    mode = m;
    buffer = [];
    if (m === 'w') {
      disk = []; // "w" truncates immediately on open!
      cursor = 0;
      n.set('<strong>Opened in write mode (<code>"w"</code>):</strong> the OS immediately erased the existing contents of <code>marks.txt</code>! New writes sit in the RAM buffer until flushed or closed.');
    } else if (m === 'a') {
      cursor = disk.length;
      n.set('<strong>Opened in append mode (<code>"a"</code>):</strong> existing lines on the SSD are untouched, and the write position starts at the end of the file.');
    } else {
      cursor = 0;
      lastRead = '—';
      n.set('<strong>Opened in read mode (<code>"r"</code>):</strong> cursor sits at line 0, ready for <code>readline()</code>.');
    }
    draw();
  };

  const writeLine = () => {
    const names = ['Cem,5', 'Dalia,7', 'Emre,6', 'Farida,7'];
    const item = names[(seq - 1) % names.length];
    seq += 1;
    buffer.push(item);
    n.set(`<code>write("${item}\\n")</code> placed the text into the <strong>RAM write buffer</strong>. Notice the SSD does not have it yet! Try <strong>close()</strong>—or see what happens on a <strong>Crash before close()</strong>.`);
    draw();
  };

  const readNext = () => {
    if (cursor < disk.length) {
      lastRead = `"${disk[cursor]}\\n"`;
      cursor += 1;
      n.set(`<code>readline()</code> returned <code>${lastRead}</code> (remember to <code>strip()</code> the trailing <code>\\n</code> and convert <code>"${disk[cursor - 1].split(',')[1]}"</code> to an integer!). Cursor moved to line ${cursor}.`);
    } else {
      lastRead = '"" (EOF / null)';
      n.set('<strong>End of file (EOF):</strong> the cursor is past the last line, so Python’s <code>readline()</code> returns <code>""</code> and Java’s <code>readLine()</code> returns <code>null</code>, ending the <code>while</code> loop.');
    }
    draw();
  };

  const closeFile = () => {
    if (buffer.length) {
      disk = [...disk, ...buffer];
      buffer = [];
    }
    mode = 'closed';
    n.set('<strong><code>close()</code> flushed the RAM buffer to the SSD</strong> and released the OS file lock. Using <code>with open(...)</code> (Python) or <code>try (...)</code> (Java) runs this automatically even when an exception occurs.');
    draw();
  };

  const crashNow = () => {
    const lost = buffer.length;
    buffer = [];
    mode = 'closed';
    n.set(
      lost
        ? `<strong>Program crashed before <code>close()</code>!</strong> All ${lost} buffered line${lost > 1 ? 's' : ''} in RAM vanished before ever reaching the SSD.`
        : 'Program stopped while the buffer was empty; always close files promptly so locks and buffers are cleaned up.',
    );
    draw();
  };

  const draw = () => {
    actSlot.put(
      buttons(
        btn('open("r")', () => openAs('r'), mode === 'closed'),
        btn('open("w")', () => openAs('w')),
        btn('open("a")', () => openAs('a')),
        ...(mode === 'r' ? [btn('readline()', readNext, true), btn('close()', closeFile)] : []),
        ...(mode === 'w' || mode === 'a' ? [btn('write(...) line', writeLine, true), btn('close() & flush', closeFile), btn('Crash before close()!', crashNow)] : []),
        btn('Reset file', () => { disk = ['Ana,6', 'Ben,7']; buffer = []; mode = 'closed'; cursor = 0; lastRead = '—'; n.set('Reset <code>marks.txt</code> on SSD with 2 records.'); draw(); }),
      ),
    );

    view.put(
      cols(
        h(
          'div',
          {},
          h('p', { class: 'meta' }, 'Volatile RAM (File Handle & Buffer)'),
          h(
            'div',
            { class: 'wg-out' },
            mode === 'closed'
              ? 'File handle: CLOSED\nBuffer: (empty)'
              : mode === 'r'
                ? `Mode: "r" (read-only)\nCursor at line: ${cursor}\nLast readline(): ${lastRead}`
                : `Mode: "${mode}" (${mode === 'w' ? 'write/overwrite' : 'append'})\nBuffered in RAM (not on disk yet):\n` + (buffer.length ? buffer.map((x) => `  + ${x}\\n`).join('\n') : '  (empty)'),
          ),
        ),
        h(
          'div',
          {},
          h('p', { class: 'meta' }, 'Non-volatile SSD: marks.txt'),
          h(
            'div',
            { class: 'wg-out' },
            disk.length
              ? disk.map((ln, idx) => `${mode === 'r' && idx === cursor ? '→ ' : '  '}${idx}: ${ln}\\n`).join('\n') + (mode === 'r' && cursor === disk.length ? '\n→ [EOF]' : '')
              : '(0 bytes — empty file)',
          ),
        ),
      ),
    );

    r.set({
      'File state': mode === 'closed' ? 'Closed' : `Open ("${mode}")`,
      'Read cursor': mode === 'r' ? (cursor >= disk.length ? 'EOF' : `Line ${cursor}`) : '—',
      'RAM write buffer': `${buffer.length} line${buffer.length === 1 ? '' : 's'}`,
      'Lines on SSD': disk.length,
    });
  };

  n.set('<code>marks.txt</code> holds two lines on the SSD. Try opening it in <code>"r"</code>, <code>"a"</code> and <code>"w"</code> modes, and see why buffered writes need <code>close()</code>.');
  host.append(actSlot.el, view.el, r.el, n.el);
  draw();
}
