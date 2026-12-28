import initSqlJs from 'sql.js/dist/sql-wasm-browser.js';
import wasmPath from 'sql.js/dist/sql-wasm-browser.wasm?url';
import school from '../../data/school.sql?raw';
import { btn, buttons, h, note, slot, table } from '../kit';

/** Real SQLite, running in the page on a small school database. */
const EXAMPLES: [string, string][] = [
  ['Join two tables', "SELECT Student.name, Enrolment.course_id, Enrolment.grade\nFROM Student\nJOIN Enrolment ON Student.student_id = Enrolment.student_id\nWHERE Enrolment.grade >= 6\nORDER BY Enrolment.grade DESC, Student.name ASC;"],
  ['Pattern matching', "SELECT name, year_group\nFROM Student\nWHERE name LIKE 'A%' OR name LIKE '%m%';"],
  ['Group and count', 'SELECT Course.title, COUNT(*) AS students, AVG(Enrolment.grade) AS average\nFROM Course\nJOIN Enrolment ON Course.course_id = Enrolment.course_id\nGROUP BY Course.title\nHAVING COUNT(*) >= 3\nORDER BY average DESC;'],
  ['Change data', "UPDATE Enrolment SET grade = 7\nWHERE student_id = 5 AND course_id = 'MA';\n\nSELECT * FROM Enrolment WHERE student_id = 5;"],
  ['Undo with ROLLBACK', "BEGIN TRANSACTION;\nDELETE FROM Enrolment;\nSELECT COUNT(*) AS inside_transaction FROM Enrolment;\nROLLBACK;\nSELECT COUNT(*) AS after_rollback FROM Enrolment;"],
];
type Db = { exec(sql: string): { columns: string[]; values: (string | number | null)[][] }[]; run(sql: string): void; getRowsModified(): number; close(): void };
let engine: Promise<{ Database: new () => Db }> | undefined;
const load = () => (engine ??= initSqlJs({ locateFile: () => (import.meta.env.DEV ? wasmPath : new URL(wasmPath.split('/').pop()!, import.meta.url).href) }) as Promise<{ Database: new () => Db }>);

export default function (host: HTMLElement) {
  let db: Db | null = null;
  const area = h('textarea', { class: 'wg-input', spellcheck: 'false', 'aria-label': 'SQL to run' });
  const fit = () => { area.rows = Math.max(4, area.value.split('\n').length + 1); };
  area.value = EXAMPLES[0][1];
  area.addEventListener('input', fit);
  fit();
  const out = slot();
  const n = note('Tables: <strong>Student</strong>(student_id, name, year_group, joined), <strong>Enrolment</strong>(student_id, course_id, grade), <strong>Course</strong>(course_id, title, teacher_id), <strong>Teacher</strong>(teacher_id, name, department).');
  const fresh = async () => {
    const SQL = await load();
    db?.close();
    db = new SQL.Database();
    db.run(school);
    return db;
  };
  const query = async () => {
    try {
      db ??= await fresh();
      const res = db.exec(area.value);
      out.put(...(res.length ? res.map((r) => h('div', { style: 'margin-bottom:1rem' }, table(r.columns, r.values.map((v) => v.map((c) => (c === null ? 'NULL' : typeof c === 'number' && !Number.isInteger(c) ? c.toFixed(2) : c)))), h('p', { class: 'lab-note' }, `${r.values.length} row${r.values.length === 1 ? '' : 's'}`))) : [h('div', { class: 'wg-out' }, `Done. ${db.getRowsModified()} row(s) changed. Use SELECT to see the result.`)]));
    } catch (e) {
      out.put(h('div', { class: 'wg-out is-error' }, `The database says: ${(e as Error).message}`));
    }
  };
  // One thing at a time, or a reset could close the database under a query.
  let queue: Promise<unknown> = Promise.resolve();
  const run = () => (queue = queue.then(query));
  const reset = () => (queue = queue.then(fresh).then(query));
  area.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); void run(); } });
  host.append(
    buttons(...EXAMPLES.map(([t, q]) => btn(t, () => { area.value = q; fit(); void run(); }))),
    area,
    buttons(btn('Run', () => void run(), true), btn('Reset the database', () => void reset())),
    out.el, n.el);
  void run();
}
