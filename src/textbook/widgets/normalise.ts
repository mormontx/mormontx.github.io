import { btn, buttons, h, note, slot, table } from '../kit';

type T = { name: string; head: string[]; rows: string[][]; cell?: (r: number, c: number) => string };
const names: Record<string, string> = { S1: 'Ana', S2: 'Ben', S3: 'Cem' };
const flat = [['S1', 'CS', '6'], ['S1', 'MA', '5'], ['S2', 'CS', '7'], ['S3', 'MA', '4'], ['S3', 'HI', '6']];
const course: Record<string, [string, string, string]> = { CS: ['Computer science', 'T1', 'Ms Oduya'], MA: ['Mathematics', 'T2', 'Mr Lind'], HI: ['History', 'T1', 'Ms Oduya'] };
const dup = (cs: number[]) => (_r: number, c: number) => (cs.includes(c) ? 'is-bad' : '');
const steps: { title: string; say: string; tables: T[] }[] = [
  { title: 'Unnormalized', say: 'One row per student, with several courses squeezed into one cell. You cannot search, sort or count courses properly. The values are not <strong>atomic</strong>.', tables: [{ name: 'Report', head: ['StudentID', 'Student', 'Courses (code, name, teacher, grade)'], rows: [['S1', 'Ana', 'CS Computer science T1 Ms Oduya 6; MA Mathematics T2 Mr Lind 5'], ['S2', 'Ben', 'CS Computer science T1 Ms Oduya 7'], ['S3', 'Cem', 'MA Mathematics T2 Mr Lind 4; HI History T1 Ms Oduya 6']], cell: dup([2]) }] },
  { title: '1NF', say: '<strong>First normal form:</strong> one value in each cell, and a primary key. Here the key is composite: StudentID + CourseID. But Ana’s name, and each course’s details, now repeat. The highlighted columns depend on only <em>part</em> of the key.', tables: [{ name: 'Enrolment (key: StudentID + CourseID)', head: ['StudentID', 'Student', 'CourseID', 'Course', 'TeacherID', 'Teacher', 'Grade'], rows: flat.map(([s, c, g]) => [s, names[s], c, ...course[c], g]), cell: dup([1, 3, 4, 5]) }] },
  { title: '2NF', say: '<strong>Second normal form:</strong> no partial-key dependencies. A name depends only on StudentID, so it moves to Student. Course details depend only on CourseID, so they move to Course. One problem is left: Teacher depends on TeacherID, which is not a key.', tables: [
    { name: 'Student (key: StudentID)', head: ['StudentID', 'Student'], rows: Object.entries(names) },
    { name: 'Course (key: CourseID)', head: ['CourseID', 'Course', 'TeacherID', 'Teacher'], rows: Object.entries(course).map(([k, v]) => [k, ...v]), cell: dup([3]) },
    { name: 'Enrolment (key: StudentID + CourseID)', head: ['StudentID', 'CourseID', 'Grade'], rows: flat },
  ] },
  { title: '3NF', say: '<strong>Third normal form:</strong> no transitive dependencies. Every non-key column depends on the key, the whole key and nothing but the key. If Ms Oduya changes her name, one row changes.', tables: [
    { name: 'Student (key: StudentID)', head: ['StudentID', 'Student'], rows: Object.entries(names) },
    { name: 'Teacher (key: TeacherID)', head: ['TeacherID', 'Teacher'], rows: [['T1', 'Ms Oduya'], ['T2', 'Mr Lind']] },
    { name: 'Course (key: CourseID; TeacherID is a foreign key)', head: ['CourseID', 'Course', 'TeacherID'], rows: Object.entries(course).map(([k, v]) => [k, v[0], v[1]]) },
    { name: 'Enrolment (key: StudentID + CourseID, both foreign keys)', head: ['StudentID', 'CourseID', 'Grade'], rows: flat },
  ] },
];

export default function (host: HTMLElement) {
  let i = 0;
  const view = slot();
  const n = note();
  const bs = steps.map((s, k) => btn(s.title, () => { i = k; draw(); }));
  const draw = () => {
    bs.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
    view.put(h('div', { class: steps[i].tables.length > 1 ? 'wg-cols' : '' }, ...steps[i].tables.map((t) => h('div', {}, h('p', { class: 'meta' }, t.name), table(t.head, t.rows, { cell: t.cell })))));
    n.set(steps[i].say);
  };
  host.append(buttons(...bs), view.el, n.el);
  draw();
}
