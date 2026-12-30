import { btn, buttons, cols, h, note, readouts, slot, table } from '../kit';

/** Flat spreadsheet vs relational database with PK/FK integrity under 4 classic anomalies. */
export default function (host: HTMLElement) {
  type FlatRow = [string, string, string, string];
  let flat: FlatRow[] = [];
  let courses: [string, string, string][] = [];
  let enrols: [string, string, string][] = [];
  let badFlat: number[] = [];
  let status = 'Clean start';

  const view = slot();
  const r = readouts('Last action', 'Flat spreadsheet', 'Relational DB', 'Integrity check');
  const n = note();

  const reset = () => {
    flat = [
      ['Ana', 'CS', 'Ms Oduya', 'Room B4'],
      ['Ben', 'CS', 'Ms Oduya', 'Room B4'],
      ['Cem', 'HI', 'Mr Lind', 'Room A2'],
    ];
    courses = [
      ['CS', 'Ms Oduya', 'Room B4'],
      ['HI', 'Mr Lind', 'Room A2'],
    ];
    enrols = [
      ['Ana', 'CS', '6'],
      ['Ben', 'CS', '7'],
      ['Cem', 'HI', '6'],
    ];
    badFlat = [];
    status = 'Clean start';
    r.set({ 'Last action': 'Reset', 'Flat spreadsheet': '3 rows (redundant)', 'Relational DB': '2 tables linked by FK', 'Integrity check': 'Both consistent' });
    n.set('Notice that <strong>Ms Oduya</strong> and <strong>Room B4</strong> are typed twice in the spreadsheet, and only once in the relational <code>Course</code> table. Try the four operations below.');
    draw();
  };

  const draw = () => {
    view.put(
      cols(
        h(
          'div',
          {},
          h('p', { class: 'meta' }, 'Flat-file spreadsheet (one wide table)'),
          table(['Student', 'Course', 'Teacher', 'Room'], flat, {
            cell: (rowIdx) => (badFlat.includes(rowIdx) ? 'is-bad' : ''),
          }),
        ),
        h(
          'div',
          {},
          h('p', { class: 'meta' }, 'Relational: Course (PK: Code) + Enrolment (FK: Code)'),
          table(['Code (PK)', 'Teacher', 'Room'], courses),
          h('div', { style: 'margin-top:0.55rem' }, table(['Student', 'Code (FK)', 'Grade'], enrols)),
        ),
      ),
    );
  };

  const updateRoom = () => {
    // Update anomaly: busy clerk updates row 0 of flat sheet, misses row 1! Relational updates 1 row in Course.
    if (flat[0]) flat[0] = [flat[0][0], flat[0][1], flat[0][2], 'Room C9'];
    badFlat = [0, 1];
    courses = courses.map((c) => (c[0] === 'CS' ? [c[0], c[1], 'Room C9'] : c));
    status = 'Update room';
    r.set({ 'Last action': status, 'Flat spreadsheet': 'Contradicts itself!', 'Relational DB': '1 row updated cleanly', 'Integrity check': 'Update anomaly in flat' });
    n.set('<strong>Update anomaly.</strong> In the spreadsheet, CS now appears in both <code>Room C9</code> and <code>Room B4</code>—nobody knows which is right. In the relational database, CS’s room lives in <em>one</em> row of <code>Course</code>.');
    draw();
  };

  const addCourse = () => {
    // Insertion anomaly: add Robotics (RB) before any student enrols
    if (!courses.some((c) => c[0] === 'RB')) courses.push(['RB', 'Dr Sato', 'Lab 1']);
    if (!flat.some((f) => f[1] === 'RB')) {
      flat.push(['(empty?)', 'RB', 'Dr Sato', 'Lab 1']);
      badFlat = [flat.length - 1];
    }
    r.set({ 'Last action': 'New course (0 students)', 'Flat spreadsheet': 'Fake blank student row!', 'Relational DB': 'Added to Course table', 'Integrity check': 'Insertion anomaly in flat' });
    n.set('<strong>Insertion anomaly.</strong> A spreadsheet of student enrolments cannot record a new course without inventing a blank student row. Separating <code>Course</code> from <code>Enrolment</code> lets a course exist before anyone signs up.');
    draw();
  };

  const dropCem = () => {
    // Deletion anomaly: Cem leaves school -> HI vanishes completely from flat file!
    flat = flat.filter((f) => f[0] !== 'Cem');
    badFlat = [];
    enrols = enrols.filter((e) => e[0] !== 'Cem');
    r.set({ 'Last action': 'Delete Cem’s enrolment', 'Flat spreadsheet': 'Lost History & Mr Lind!', 'Relational DB': 'HI stays in Course', 'Integrity check': 'Deletion anomaly in flat' });
    n.set('<strong>Deletion anomaly.</strong> Cem was the only History student. Deleting his row from the spreadsheet wiped out the fact that <code>HI</code> is taught by Mr Lind in Room A2! In the relational design, <code>Course</code> still remembers.');
    draw();
  };

  const badFk = () => {
    // Referential integrity: enrol Dalia in non-existent course 'ASTRO'
    flat.push(['Dalia', 'ASTRO', '???', '???']);
    badFlat = [flat.length - 1];
    r.set({ 'Last action': 'Enrol in fake course ASTRO', 'Flat spreadsheet': 'Accepted garbage!', 'Relational DB': 'Blocked by FOREIGN KEY', 'Integrity check': 'Referential integrity saved DB' });
    n.set('<strong>Referential integrity.</strong> The spreadsheet happily accepted course <code>ASTRO</code>, which does not exist. The relational database rejected the insert because <code>Enrolment.Code</code> is a <strong>foreign key</strong> referencing <code>Course.Code</code>.');
    draw();
  };

  host.append(
    buttons(
      btn('1. Move CS to Room C9', updateRoom, true),
      btn('2. Add Robotics (0 students)', addCourse),
      btn('3. Withdraw Cem', dropCem),
      btn('4. Enrol in non-existent course', badFk),
      btn('Reset', reset),
    ),
    view.el,
    r.el,
    n.el,
  );
  reset();
}
