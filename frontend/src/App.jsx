import { useCallback, useEffect, useState } from 'react';
import { Menu, Play } from 'lucide-react';
import Sidebar from './components/Sidebar';
import {
  STORAGE_KEY,
  getDefaultData,
  getTodayDayName,
  loadInitialState
} from './data/sampleData';
import Dashboard from './pages/Dashboard';
import Subjects from './pages/Subjects';
import Timetable from './pages/Timetable';
import Tasks from './pages/Tasks';
import Exams from './pages/Exams';
import Progress from './pages/Progress';
import FocusTimer from './pages/FocusTimer';

const PAGE_META = {
  dashboard: { title: 'Dashboard', sub: 'Your daily study overview' },
  subjects: { title: 'Subjects', sub: 'Manage courses and syllabus completion' },
  timetable: { title: 'Study Timetable', sub: 'Weekly schedule and study blocks' },
  tasks: { title: 'Task Manager', sub: 'Organize and complete study tasks' },
  exams: { title: 'Exam Planner', sub: 'Upcoming exam dates and countdowns' },
  progress: { title: 'Progress Tracker', sub: 'Study hours and subject analytics' },
  timer: { title: 'Focus Timer', sub: 'Pomodoro focus and break sessions' }
};

async function apiRequest(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

export default function App() {
  const [state, setState] = useState(loadInitialState);
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    apiRequest('/api/state')
      .then((serverState) => setState(serverState))
      .catch(() => {
        // Fallback to localStorage if backend is unreachable
      });
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const showToast = useCallback((msg) => {
    setToast(msg);
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => setToast(''), 2600);
  }, []);

  const getSubject = useCallback(
    (id) =>
      state.subjects.find((s) => s.id === id) || {
        name: 'General',
        code: 'GEN',
        color: '#4f46e5',
        totalTopics: 1,
        completedTopics: 0
      },
    [state.subjects]
  );

  function handleNavigate(page) {
    setCurrentPage(page);
    setMobileOpen(false);
  }

  async function handleResetDemo() {
    try {
      const next = await apiRequest('/api/reset', { method: 'POST' });
      setState(next);
    } catch {
      setState(getDefaultData());
    }
    showToast('Demo data restored');
  }

  // Subjects handlers
  async function handleAddSubject(newSub) {
    try {
      const next = await apiRequest('/api/subjects', {
        method: 'POST',
        body: JSON.stringify(newSub)
      });
      setState(next);
    } catch {
      setState((prev) => ({
        ...prev,
        subjects: [...prev.subjects, { id: `sub-${Date.now()}`, ...newSub }]
      }));
    }
    showToast('Subject added!');
  }

  async function handleAdjustTopic(id, delta) {
    try {
      const next = await apiRequest(`/api/subjects/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ delta })
      });
      setState(next);
    } catch {
      setState((prev) => ({
        ...prev,
        subjects: prev.subjects.map((s) =>
          s.id === id
            ? { ...s, completedTopics: Math.max(0, Math.min(s.totalTopics, s.completedTopics + delta)) }
            : s
        )
      }));
    }
  }

  async function handleDeleteSubject(id) {
    try {
      const next = await apiRequest(`/api/subjects/${id}`, { method: 'DELETE' });
      setState(next);
    } catch {
      setState((prev) => ({
        ...prev,
        subjects: prev.subjects.filter((s) => s.id !== id)
      }));
    }
    showToast('Subject removed');
  }

  // Timetable handlers
  async function handleAddSession(newSes) {
    try {
      const next = await apiRequest('/api/sessions', {
        method: 'POST',
        body: JSON.stringify(newSes)
      });
      setState(next);
    } catch {
      setState((prev) => ({
        ...prev,
        sessions: [...prev.sessions, { id: `ses-${Date.now()}`, ...newSes, done: false }]
      }));
    }
    showToast('Study session added!');
  }

  async function handleToggleSession(id) {
    try {
      const next = await apiRequest(`/api/sessions/${id}`, { method: 'PATCH' });
      setState(next);
    } catch {
      setState((prev) => ({
        ...prev,
        sessions: prev.sessions.map((s) => (s.id === id ? { ...s, done: !s.done } : s))
      }));
    }
  }

  async function handleDeleteSession(id) {
    try {
      const next = await apiRequest(`/api/sessions/${id}`, { method: 'DELETE' });
      setState(next);
    } catch {
      setState((prev) => ({
        ...prev,
        sessions: prev.sessions.filter((s) => s.id !== id)
      }));
    }
    showToast('Session deleted');
  }

  // Tasks handlers
  async function handleSaveTask(taskData, editId) {
    try {
      const next = editId
        ? await apiRequest(`/api/tasks/${editId}`, {
            method: 'PUT',
            body: JSON.stringify(taskData)
          })
        : await apiRequest('/api/tasks', {
            method: 'POST',
            body: JSON.stringify(taskData)
          });
      setState(next);
    } catch {
      setState((prev) => {
        if (editId) {
          return { ...prev, tasks: prev.tasks.map((t) => (t.id === editId ? { ...t, ...taskData } : t)) };
        }
        return { ...prev, tasks: [{ id: `tsk-${Date.now()}`, ...taskData, completed: false }, ...prev.tasks] };
      });
    }
    showToast(editId ? 'Task updated!' : 'Task added!');
  }

  async function handleToggleTask(id) {
    try {
      const next = await apiRequest(`/api/tasks/${id}/toggle`, { method: 'PATCH' });
      setState(next);
    } catch {
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
      }));
    }
  }

  async function handleDeleteTask(id) {
    try {
      const next = await apiRequest(`/api/tasks/${id}`, { method: 'DELETE' });
      setState(next);
    } catch {
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.filter((t) => t.id !== id)
      }));
    }
    showToast('Task deleted');
  }

  // Exams handlers
  async function handleAddExam(examData) {
    try {
      const next = await apiRequest('/api/exams', {
        method: 'POST',
        body: JSON.stringify(examData)
      });
      setState(next);
    } catch {
      setState((prev) => ({
        ...prev,
        exams: [...prev.exams, { id: `exm-${Date.now()}`, ...examData }]
      }));
    }
    showToast('Exam scheduled!');
  }

  async function handleDeleteExam(id) {
    try {
      const next = await apiRequest(`/api/exams/${id}`, { method: 'DELETE' });
      setState(next);
    } catch {
      setState((prev) => ({
        ...prev,
        exams: prev.exams.filter((e) => e.id !== id)
      }));
    }
    showToast('Exam removed');
  }

  // Focus timer completion handler
  const handleCompleteFocus = useCallback(
    async (subjectId, minutes) => {
      const sub = getSubject(subjectId);
      const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const todayDay = getTodayDayName();

      try {
        const next = await apiRequest('/api/timer-log', {
          method: 'POST',
          body: JSON.stringify({ subjectName: sub.name, minutes, time: nowTime, day: todayDay })
        });
        setState(next);
      } catch {
        const addedHrs = minutes / 60;
        setState((prev) => ({
          ...prev,
          todayHours: Number((prev.todayHours + addedHrs).toFixed(2)),
          weeklyHours: prev.weeklyHours.map((d) =>
            d.day === todayDay ? { ...d, hours: Number((d.hours + addedHrs).toFixed(2)) } : d
          ),
          timerLog: [
            ...prev.timerLog,
            { id: `log-${Date.now()}`, subjectName: sub.name, minutes, time: nowTime }
          ]
        }));
      }
      showToast(`Focus session complete! +${minutes}m logged to ${sub.name}`);
    },
    [getSubject, showToast]
  );

  const pendingTasksCount = state.tasks.filter((t) => !t.completed).length;
  const todayStr = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  });

  return (
    <div className="app-shell">
      <Sidebar
        currentPage={currentPage}
        onNavigate={handleNavigate}
        pendingTasksCount={pendingTasksCount}
        streakDays={state.streakDays}
        onResetDemo={handleResetDemo}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="main-wrapper">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-btn mobile-only"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={22} />
            </button>
            <div>
              <h1 className="page-title">{PAGE_META[currentPage].title}</h1>
              <p className="page-subtitle">{PAGE_META[currentPage].sub}</p>
            </div>
          </div>

          <div className="topbar-right">
            <div className="date-pill">{todayStr}</div>
            <button className="btn-primary-sm" onClick={() => handleNavigate('timer')}>
              <Play size={15} />
              <span>Quick Focus</span>
            </button>
            <div className="user-avatar" title={`${state.studentName} — Computer Science`}>
              P
            </div>
          </div>
        </header>

        <main className="content">
          {currentPage === 'dashboard' && (
            <Dashboard
              state={state}
              getSubject={getSubject}
              onNavigate={handleNavigate}
              onToggleTask={handleToggleTask}
            />
          )}
          {currentPage === 'subjects' && (
            <Subjects
              subjects={state.subjects}
              onAddSubject={handleAddSubject}
              onAdjustTopic={handleAdjustTopic}
              onDeleteSubject={handleDeleteSubject}
            />
          )}
          {currentPage === 'timetable' && (
            <Timetable
              sessions={state.sessions}
              subjects={state.subjects}
              getSubject={getSubject}
              onAddSession={handleAddSession}
              onToggleSession={handleToggleSession}
              onDeleteSession={handleDeleteSession}
            />
          )}
          {currentPage === 'tasks' && (
            <Tasks
              tasks={state.tasks}
              subjects={state.subjects}
              getSubject={getSubject}
              onSaveTask={handleSaveTask}
              onToggleTask={handleToggleTask}
              onDeleteTask={handleDeleteTask}
            />
          )}
          {currentPage === 'exams' && (
            <Exams
              exams={state.exams}
              subjects={state.subjects}
              getSubject={getSubject}
              onAddExam={handleAddExam}
              onDeleteExam={handleDeleteExam}
            />
          )}
          {currentPage === 'progress' && <Progress state={state} />}
          {currentPage === 'timer' && (
            <FocusTimer
              subjects={state.subjects}
              timerLog={state.timerLog}
              onCompleteFocus={handleCompleteFocus}
            />
          )}
        </main>
      </div>

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}
