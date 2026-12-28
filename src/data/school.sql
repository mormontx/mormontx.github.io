CREATE TABLE Teacher (
  teacher_id TEXT PRIMARY KEY,
  name       TEXT NOT NULL,
  department TEXT
);
CREATE TABLE Course (
  course_id  TEXT PRIMARY KEY,
  title      TEXT NOT NULL,
  teacher_id TEXT REFERENCES Teacher(teacher_id)
);
CREATE TABLE Student (
  student_id INTEGER PRIMARY KEY,
  name       TEXT NOT NULL,
  year_group INTEGER,
  joined     DATE
);
CREATE TABLE Enrolment (
  student_id INTEGER REFERENCES Student(student_id),
  course_id  TEXT    REFERENCES Course(course_id),
  grade      INTEGER CHECK (grade BETWEEN 1 AND 7),
  PRIMARY KEY (student_id, course_id)
);
INSERT INTO Teacher VALUES
  ('T1', 'Ms Oduya', 'Science'), ('T2', 'Mr Lind', 'Mathematics'),
  ('T3', 'Dr Rahman', 'Humanities'), ('T4', 'Ms Castro', 'Science');
INSERT INTO Course VALUES
  ('CS', 'Computer science', 'T1'), ('MA', 'Mathematics', 'T2'),
  ('HI', 'History', 'T3'), ('PH', 'Physics', 'T4'), ('EC', 'Economics', 'T3');
INSERT INTO Student VALUES
  (1, 'Ana',    12, '2024-08-20'), (2, 'Ben',    12, '2025-08-18'),
  (3, 'Cem',    13, '2023-08-21'), (4, 'Dalia',  13, '2024-01-09'),
  (5, 'Emre',   12, '2025-08-18'), (6, 'Farida', 13, '2023-08-21'),
  (7, 'Amir',   12, '2026-01-12');
INSERT INTO Enrolment VALUES
  (1, 'CS', 6), (1, 'MA', 5), (1, 'PH', 6),
  (2, 'CS', 7), (2, 'MA', 7),
  (3, 'HI', 4), (3, 'MA', 3), (3, 'EC', 5),
  (4, 'CS', 5), (4, 'HI', 6), (4, 'EC', 6),
  (5, 'PH', 4), (5, 'MA', 6),
  (6, 'CS', 7), (6, 'PH', 7), (6, 'EC', 5);
