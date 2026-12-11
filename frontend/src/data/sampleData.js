export const STORAGE_KEY = 'studyloop_react_v1';
export const DAYS_ORDER = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function offsetDate(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

export function daysUntil(dateStr) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(dateStr + 'T00:00:00');
  return Math.ceil((target - today) / (1000 * 60 * 60 * 24));
}

export function getTodayDayName() {
  const map = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return map[new Date().getDay()];
}

export function getDefaultData() {
  return {
    studentName: 'Priyadharshini',
    todayHours: 3.5,
    streakDays: 7,
    weeklyHours: [
      { day: 'Mon', hours: 3.2 },
      { day: 'Tue', hours: 4.1 },
      { day: 'Wed', hours: 2.8 },
      { day: 'Thu', hours: 4.5 },
      { day: 'Fri', hours: 3.8 },
      { day: 'Sat', hours: 5.0 },
      { day: 'Sun', hours: 3.5 }
    ],
    subjects: [
      { id: 'sub-1', name: 'Data Structures & Algorithms', code: 'CS201', color: '#2563eb', totalTopics: 16, completedTopics: 11 },
      { id: 'sub-2', name: 'Linear Algebra', code: 'MATH204', color: '#7c3aed', totalTopics: 12, completedTopics: 9 },
      { id: 'sub-3', name: 'Database Systems', code: 'CS305', color: '#4f46e5', totalTopics: 14, completedTopics: 7 },
      { id: 'sub-4', name: 'Operating Systems', code: 'CS310', color: '#0284c7', totalTopics: 15, completedTopics: 5 }
    ],
    sessions: [
      { id: 'ses-1', day: 'Mon', time: '09:00 - 10:30', subjectId: 'sub-1', topic: 'Trees & Graph Traversal', done: true },
      { id: 'ses-2', day: 'Mon', time: '16:00 - 17:30', subjectId: 'sub-2', topic: 'Eigenvalues & Eigenvectors', done: true },
      { id: 'ses-3', day: 'Tue', time: '10:00 - 11:30', subjectId: 'sub-3', topic: 'Normalization & BCNF', done: true },
      { id: 'ses-4', day: 'Wed', time: '14:00 - 15:30', subjectId: 'sub-4', topic: 'CPU Scheduling Algorithms', done: false },
      { id: 'ses-5', day: 'Thu', time: '09:30 - 11:00', subjectId: 'sub-1', topic: 'Dynamic Programming', done: false },
      { id: 'ses-6', day: 'Fri', time: '15:00 - 16:30', subjectId: 'sub-2', topic: 'Orthogonality Practice', done: false },
      { id: 'ses-7', day: 'Sat', time: '11:00 - 13:00', subjectId: 'sub-3', topic: 'SQL Indexing & Transactions', done: false },
      { id: 'ses-8', day: 'Sun', time: '16:00 - 17:30', subjectId: 'sub-4', topic: 'Virtual Memory & Paging', done: false }
    ],
    tasks: [
      { id: 'tsk-1', title: 'Solve 5 Graph BFS/DFS problems', subjectId: 'sub-1', dueDate: offsetDate(1), priority: 'High', completed: false },
      { id: 'tsk-2', title: 'Complete Linear Algebra problem set 4', subjectId: 'sub-2', dueDate: offsetDate(2), priority: 'Medium', completed: false },
      { id: 'tsk-3', title: 'Review ER-to-Relational mapping notes', subjectId: 'sub-3', dueDate: offsetDate(0), priority: 'High', completed: true },
      { id: 'tsk-4', title: 'Summarize Deadlock avoidance conditions', subjectId: 'sub-4', dueDate: offsetDate(3), priority: 'Low', completed: false },
      { id: 'tsk-5', title: 'Practice SQL Join queries', subjectId: 'sub-3', dueDate: offsetDate(-1), priority: 'Medium', completed: true }
    ],
    exams: [
      { id: 'exm-1', title: 'DSA Midterm Exam', subjectId: 'sub-1', date: offsetDate(6), room: 'Hall A-204' },
      { id: 'exm-2', title: 'Linear Algebra Quiz 2', subjectId: 'sub-2', date: offsetDate(11), room: 'Science Bldg 102' },
      { id: 'exm-3', title: 'Database Systems Practical', subjectId: 'sub-3', date: offsetDate(18), room: 'Lab 3' }
    ],
    timerLog: [
      { id: 'log-1', subjectName: 'Data Structures & Algorithms', minutes: 25, time: '10:15 AM' },
      { id: 'log-2', subjectName: 'Linear Algebra', minutes: 25, time: '11:00 AM' }
    ]
  };
}

export function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : getDefaultData();
  } catch {
    return getDefaultData();
  }
}
