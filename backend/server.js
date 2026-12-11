import express from 'express';
import cors from 'cors';
import { db, getFullState, initSchema, seedIfEmpty } from './db.js';

initSchema();
seedIfEmpty(false);

const app = express();
const PORT = 4000;

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, database: 'sqlite' });
});

app.get('/api/state', (_req, res) => {
  res.json(getFullState());
});

app.post('/api/reset', (_req, res) => {
  seedIfEmpty(true);
  res.json(getFullState());
});

// Subjects
app.post('/api/subjects', (req, res) => {
  const { name, code, color, totalTopics, completedTopics } = req.body;
  const id = `sub-${Date.now()}`;
  db.prepare(
    'INSERT INTO subjects (id, name, code, color, total_topics, completed_topics) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(id, name, code, color, totalTopics, completedTopics);
  res.status(201).json(getFullState());
});

app.patch('/api/subjects/:id', (req, res) => {
  const { delta } = req.body;
  const sub = db.prepare('SELECT total_topics, completed_topics FROM subjects WHERE id = ?').get(req.params.id);
  if (!sub) return res.status(404).json({ error: 'Subject not found' });
  const next = Math.max(0, Math.min(sub.total_topics, sub.completed_topics + Number(delta || 0)));
  db.prepare('UPDATE subjects SET completed_topics = ? WHERE id = ?').run(next, req.params.id);
  res.json(getFullState());
});

app.delete('/api/subjects/:id', (req, res) => {
  db.prepare('DELETE FROM subjects WHERE id = ?').run(req.params.id);
  res.json(getFullState());
});

// Sessions
app.post('/api/sessions', (req, res) => {
  const { day, time, subjectId, topic } = req.body;
  const id = `ses-${Date.now()}`;
  db.prepare('INSERT INTO sessions (id, day, time, subject_id, topic, done) VALUES (?, ?, ?, ?, ?, 0)').run(
    id,
    day,
    time,
    subjectId,
    topic
  );
  res.status(201).json(getFullState());
});

app.patch('/api/sessions/:id', (req, res) => {
  const ses = db.prepare('SELECT done FROM sessions WHERE id = ?').get(req.params.id);
  if (!ses) return res.status(404).json({ error: 'Session not found' });
  db.prepare('UPDATE sessions SET done = ? WHERE id = ?').run(ses.done ? 0 : 1, req.params.id);
  res.json(getFullState());
});

app.delete('/api/sessions/:id', (req, res) => {
  db.prepare('DELETE FROM sessions WHERE id = ?').run(req.params.id);
  res.json(getFullState());
});

// Tasks
app.post('/api/tasks', (req, res) => {
  const { title, subjectId, dueDate, priority } = req.body;
  const id = `tsk-${Date.now()}`;
  db.prepare('INSERT INTO tasks (id, title, subject_id, due_date, priority, completed) VALUES (?, ?, ?, ?, ?, 0)').run(
    id,
    title,
    subjectId,
    dueDate,
    priority
  );
  res.status(201).json(getFullState());
});

app.put('/api/tasks/:id', (req, res) => {
  const { title, subjectId, dueDate, priority } = req.body;
  db.prepare('UPDATE tasks SET title = ?, subject_id = ?, due_date = ?, priority = ? WHERE id = ?').run(
    title,
    subjectId,
    dueDate,
    priority,
    req.params.id
  );
  res.json(getFullState());
});

app.patch('/api/tasks/:id/toggle', (req, res) => {
  const t = db.prepare('SELECT completed FROM tasks WHERE id = ?').get(req.params.id);
  if (!t) return res.status(404).json({ error: 'Task not found' });
  db.prepare('UPDATE tasks SET completed = ? WHERE id = ?').run(t.completed ? 0 : 1, req.params.id);
  res.json(getFullState());
});

app.delete('/api/tasks/:id', (req, res) => {
  db.prepare('DELETE FROM tasks WHERE id = ?').run(req.params.id);
  res.json(getFullState());
});

// Exams
app.post('/api/exams', (req, res) => {
  const { title, subjectId, date, room } = req.body;
  const id = `exm-${Date.now()}`;
  db.prepare('INSERT INTO exams (id, title, subject_id, date, room) VALUES (?, ?, ?, ?, ?)').run(
    id,
    title,
    subjectId,
    date,
    room || 'TBA'
  );
  res.status(201).json(getFullState());
});

app.delete('/api/exams/:id', (req, res) => {
  db.prepare('DELETE FROM exams WHERE id = ?').run(req.params.id);
  res.json(getFullState());
});

// Focus Timer Log
app.post('/api/timer-log', (req, res) => {
  const { subjectName, minutes, time, day } = req.body;
  const id = `log-${Date.now()}`;
  const addedHrs = Number(minutes) / 60;

  db.prepare('INSERT INTO timer_log (id, subject_name, minutes, time) VALUES (?, ?, ?, ?)').run(
    id,
    subjectName,
    minutes,
    time
  );
  db.prepare('UPDATE profile SET today_hours = ROUND(today_hours + ?, 2) WHERE id = 1').run(addedHrs);
  if (day) {
    db.prepare('UPDATE weekly_hours SET hours = ROUND(hours + ?, 2) WHERE day = ?').run(addedHrs, day);
  }
  res.status(201).json(getFullState());
});

app.listen(PORT, '127.0.0.1', () => {
  console.log(`StudyLoop backend + SQLite running at http://127.0.0.1:${PORT}`);
});
