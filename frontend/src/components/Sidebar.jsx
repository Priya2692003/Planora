import {
  BookOpen,
  Calendar,
  CheckSquare,
  Clock,
  LayoutDashboard,
  Timer,
  TrendingUp,
  X
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'subjects', label: 'Subjects', icon: BookOpen },
  { id: 'timetable', label: 'Study Timetable', icon: Calendar },
  { id: 'tasks', label: 'Tasks', icon: CheckSquare, hasBadge: true },
  { id: 'exams', label: 'Exam Planner', icon: Clock },
  { id: 'progress', label: 'Progress', icon: TrendingUp },
  { id: 'timer', label: 'Focus Timer', icon: Timer }
];

export default function Sidebar({
  currentPage,
  onNavigate,
  pendingTasksCount,
  streakDays,
  onResetDemo,
  mobileOpen,
  onCloseMobile
}) {
  return (
    <>
      <div
        className={`sidebar-backdrop ${mobileOpen ? 'open' : ''}`}
        onClick={onCloseMobile}
        aria-hidden="true"
      />
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`} aria-label="Main Navigation">
        <div className="sidebar-brand">
          <div className="brand-logo" aria-hidden="true">
            <BookOpen size={22} strokeWidth={2.2} />
          </div>
          <div>
            <span className="brand-name">StudyLoop</span>
            <span className="brand-tag">Smart Planner</span>
          </div>
          <button className="icon-btn mobile-only" onClick={onCloseMobile} aria-label="Close navigation">
            <X size={20} />
          </button>
        </div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map(({ id, label, icon: Icon, hasBadge }) => (
            <button
              key={id}
              className={`nav-item ${currentPage === id ? 'active' : ''}`}
              onClick={() => onNavigate(id)}
            >
              <Icon size={20} />
              <span>{label}</span>
              {hasBadge && <span className="nav-badge">{pendingTasksCount}</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="streak-card">
            <div className="streak-icon">🔥</div>
            <div>
              <div className="streak-value">{streakDays} Day Streak</div>
              <div className="streak-sub">Keep up the momentum!</div>
            </div>
          </div>
          <button className="btn-ghost-sm" onClick={onResetDemo}>
            Reset Demo Data
          </button>
        </div>
      </aside>
    </>
  );
}
