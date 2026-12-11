import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, 'studyloop.db');

export const db = new DatabaseSync(DB_PATH);

function offsetDate(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

export function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS profile (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      student_name TEXT NOT NULL,
      today_hours REAL NOT NULL,
      streak_days INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS weekly_hours (
      day TEXT PRIMARY KEY,
      sort_order INTEGER NOT NULL,
      hours REAL NOT NULL
    );

    CREATE TABLE IF NOT EXISTS subjects (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      code TEXT NOT NULL,
      color TEXT NOT NULL,
      total_topics INTEGER NOT NULL,
      completed_topics INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      day TEXT NOT NULL,
      time TEXT NOT NULL,
      subject_id TEXT NOT NULL,
      topic TEXT NOT NULL,
      done INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      subject_id TEXT NOT NULL,
      due_date TEXT NOT NULL,
      priority TEXT NOT NULL,
      completed INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS exams (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      subject_id TEXT NOT NULL,
      date TEXT NOT NULL,
      room TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS timer_log (
      id TEXT PRIMARY KEY,
      subject_name TEXT NOT NULL,
      minutes INTEGER NOT NULL,
      time TEXT NOT NULL
    );
  `);
}

export function seedIfEmpty(force = false) {
  if (force) {
    db.exec(`
      DELETE FROM profile;
      DELETE FROM weekly_hours;
      DELETE FROM subjects;
      DELETE FROM sessions;
      DELETE FROM tasks;
      DELETE FROM exams;
      DELETE FROM timer_log;
    `);
  }

  const existing = db.prepare('SELECT COUNT(*) AS cnt FROM profile').get();
  if (existing.cnt > 0) return;

  db.prepare('INSERT INTO profile (id, student_name, today_hours, streak_days) VALUES (1, ?, ?, ?)').run(
    'Priyadharshini',
    3.5,
    7
  );

  const weekly = [
    ['Mon', 1, 3.2],
    ['Tue', 2, 4.1],
    ['Wed', 3, 2.8],
    ['Thu', 4, 4.5],
    ['Fri', 5, 3.8],
    ['Sat', 6, 5.0],
    ['Sun', 7, 3.5]
  ];
  const insertWeekly = db.prepare('INSERT INTO weekly_hours (day, sort_order, hours) VALUES (?, ?, ?)');
  for (const [day, order, hrs] of weekly) insertWeekly.run(day, order, hrs);

  const subjects = [
    ['sub-1', 'Data Structures & Algorithms', 'CS201', '#2563eb', 16, 11],
    ['sub-2', 'Linear Algebra', 'MATH204', '#7c3aed', 12, 9],
    ['sub-3', 'Database Systems', 'CS305', '#4f46e5', 14, 7],
    ['sub-4', 'Operating Systems', 'CS310', '#0284c7', 15, 5]
  ];
  const insertSub = db.prepare(
    'INSERT INTO subjects (id, name, code, color, total_topics, completed_topics) VALUES (?, ?, ?, ?, ?, ?)'
  );
  for (const s of subjects) insertSub.run(...s);

  const sessions = [
    ['ses-1', 'Mon', '09:00 - 10:30', 'sub-1', 'Trees & Graph Traversal', 1],
    ['ses-2', 'Mon', '16:00 - 17:30', 'sub-2', 'Eigenvalues & Eigenvectors', 1],
    ['ses-3', 'Tue', '10:00 - 11:30', 'sub-3', 'Normalization & BCNF', 1],
    ['ses-4', 'Wed', '14:00 - 15:30', 'sub-4', 'CPU Scheduling Algorithms', 0],
    ['ses-5', 'Thu', '09:30 - 11:00', 'sub-1', 'Dynamic Programming', 0],
    ['ses-6', 'Fri', '15:00 - 16:30', 'sub-2', 'Orthogonality Practice', 0],
    ['ses-7', 'Sat', '11:00 - 13:00', 'sub-3', 'SQL Indexing & Transactions', 0],
    ['ses-8', 'Sun', '16:00 - 17:30', 'sub-4', 'Virtual Memory & Paging', 0]
  ];
  const insertSes = db.prepare(
    'INSERT INTO sessions (id, day, time, subject_id, topic, done) VALUES (?, ?, ?, ?, ?, ?)'
  );
  for (const ses of sessions) insertSes.run(...ses);

  const tasks = [
    ['tsk-1', 'Solve 5 Graph BFS/DFS problems', 'sub-1', offsetDate(1), 'High', 0],
    ['tsk-2', 'Complete Linear Algebra problem set 4', 'sub-2', offsetDate(2), 'Medium', 0],
    ['tsk-3', 'Review ER-to-Relational mapping notes', 'sub-3', offsetDate(0), 'High', 1],
    ['tsk-4', 'Summarize Deadlock avoidance conditions', 'sub-4', offsetDate(3), 'Low', 0],
    ['tsk-5', 'Practice SQL Join queries', 'sub-3', offsetDate(-1), 'Medium', 1]
  ];
  const insertTask = db.prepare(
    'INSERT INTO tasks (id, title, subject_id, due_date, priority, completed) VALUES (?, ?, ?, ?, ?, ?)'
  );
  for (const t of tasks) insertTask.run(...t);

  const exams = [
    ['exm-1', 'DSA Midterm Exam', 'sub-1', offsetDate(6), 'Hall A-204'],
    ['exm-2', 'Linear Algebra Quiz 2', 'sub-2', offsetDate(11), 'Science Bldg 102'],
    ['exm-3', 'Database Systems Practical', 'sub-3', offsetDate(18), 'Lab 3']
  ];
  const insertExam = db.prepare('INSERT INTO exams (id, title, subject_id, date, room) VALUES (?, ?, ?, ?, ?)');
  for (const ex of exams) insertExam.run(...ex);

  const logs = [
    ['log-1', 'Data Structures & Algorithms', 25, '10:15 AM'],
    ['log-2', 'Linear Algebra', 25, '11:00 AM']
  ];
  const insertLog = db.prepare('INSERT INTO timer_log (id, subject_name, minutes, time) VALUES (?, ?, ?, ?)');
  for (const l of logs) insertLog.run(...l);
}

export function getFullState() {
  const profile = db.prepare('SELECT student_name, today_hours, streak_days FROM profile WHERE id = 1').get();
  const weeklyHours = db.prepare('SELECT day, hours FROM weekly_hours ORDER BY sort_order ASC').all();
  const subjects = db
    .prepare(
      'SELECT id, name, code, color, total_topics AS totalTopics, completed_topics AS completedTopics FROM subjects'
    )
    .all();
  const sessions = db
    .prepare('SELECT id, day, time, subject_id AS subjectId, topic, done FROM sessions')
    .all()
    .map((s) => ({ ...s, done: Boolean(s.done) }));
  const tasks = db
    .prepare('SELECT id, title, subject_id AS subjectId, due_date AS dueDate, priority, completed FROM tasks')
    .all()
    .map((t) => ({ ...t, completed: Boolean(t.completed) }));
  const exams = db.prepare('SELECT id, title, subject_id AS subjectId, date, room FROM exams').all();
  const timerLog = db.prepare('SELECT id, subject_name AS subjectName, minutes, time FROM timer_log').all();

  return {
    studentName: profile.student_name,
    todayHours: profile.today_hours,
    streakDays: profile.streak_days,
    weeklyHours,
    subjects,
    sessions,
    tasks,
    exams,
    timerLog
  };
}
