-- StudyLoop SQLite Schema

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
