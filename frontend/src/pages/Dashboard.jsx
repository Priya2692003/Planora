import { Calendar, CheckSquare, Clock, TrendingUp } from 'lucide-react';
import { WeeklyBarChart } from '../components/Charts';
import { daysUntil, getTodayDayName } from '../data/sampleData';

export default function Dashboard({ state, getSubject, onNavigate, onToggleTask }) {
  const totalTasks = state.tasks.length;
  const completedTasks = state.tasks.filter((t) => t.completed).length;
  const pendingTasks = totalTasks - completedTasks;
  const taskPct = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const upcomingExams = [...state.exams]
    .filter((e) => daysUntil(e.date) >= 0)
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  const weeklyTotal = state.weeklyHours.reduce((sum, d) => sum + d.hours, 0);
  const todayDay = getTodayDayName();
  const todaySessions = state.sessions.filter((s) => s.day === todayDay);

  return (
    <section>
      <div className="welcome-banner">
        <div className="welcome-text">
          <h2>Welcome back, {state.studentName}! 👋</h2>
          <p>
            You have <strong>{pendingTasks}</strong> pending tasks and{' '}
            <strong>
              {upcomingExams.length
                ? `${upcomingExams[0].title} in ${daysUntil(upcomingExams[0].date)} days`
                : 'no upcoming exams'}
            </strong>
            . Stay consistent today!
          </p>
        </div>
        <div className="welcome-actions">
          <button className="btn-white" onClick={() => onNavigate('timetable')}>
            View Timetable
          </button>
          <button className="btn-glass" onClick={() => onNavigate('timer')}>
            Start 25m Session
          </button>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-icon blue">
            <Clock size={22} />
          </div>
          <div>
            <span className="kpi-label">Today&apos;s Study Hours</span>
            <div className="kpi-value">{state.todayHours.toFixed(1)} hrs</div>
            <span className="kpi-trend positive">Goal: 4.5 hrs/day</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon purple">
            <CheckSquare size={22} />
          </div>
          <div>
            <span className="kpi-label">Completed Tasks</span>
            <div className="kpi-value">
              {completedTasks} / {totalTasks}
            </div>
            <span className="kpi-trend">{taskPct}% completion</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon indigo">
            <Calendar size={22} />
          </div>
          <div>
            <span className="kpi-label">Upcoming Exams</span>
            <div className="kpi-value">{upcomingExams.length}</div>
            <span className="kpi-trend warning">
              {upcomingExams.length ? `Next: ${daysUntil(upcomingExams[0].date)}d away` : 'All clear'}
            </span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon sky">
            <TrendingUp size={22} />
          </div>
          <div>
            <span className="kpi-label">Weekly Study Progress</span>
            <div className="kpi-value">{weeklyTotal.toFixed(1)} hrs</div>
            <span className="kpi-trend positive">Target: 28 hrs</span>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="card">
          <div className="card-header">
            <div>
              <h3>Weekly Study Progress</h3>
              <p className="card-sub">Hours studied per day this week</p>
            </div>
            <button className="link-btn" onClick={() => onNavigate('progress')}>
              Full Analytics →
            </button>
          </div>
          <WeeklyBarChart weeklyHours={state.weeklyHours} />
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3>Upcoming Exams</h3>
              <p className="card-sub">Next scheduled assessments</p>
            </div>
            <button className="link-btn" onClick={() => onNavigate('exams')}>
              Exam Planner →
            </button>
          </div>
          <div className="compact-list">
            {upcomingExams.length === 0 ? (
              <div className="empty-state">No upcoming exams scheduled.</div>
            ) : (
              upcomingExams.slice(0, 4).map((ex) => {
                const sub = getSubject(ex.subjectId);
                const days = daysUntil(ex.date);
                const badgeClass = days <= 5 ? 'badge-danger' : days <= 10 ? 'badge-warning' : 'badge-purple';
                return (
                  <div key={ex.id} className="compact-item">
                    <div className="compact-item-left">
                      <span className="color-dot" style={{ background: sub.color }} />
                      <div>
                        <div className="compact-title">{ex.title}</div>
                        <div className="compact-meta">
                          {sub.name} • {ex.date}
                        </div>
                      </div>
                    </div>
                    <span className={`badge ${badgeClass}`}>{days === 0 ? 'Today' : `${days}d left`}</span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      <div className="dashboard-grid-2">
        <div className="card">
          <div className="card-header">
            <div>
              <h3>Today&apos;s Study Sessions</h3>
              <p className="card-sub">Planned blocks for {todayDay}</p>
            </div>
            <button className="link-btn" onClick={() => onNavigate('timetable')}>
              Timetable →
            </button>
          </div>
          <div className="compact-list">
            {todaySessions.length === 0 ? (
              <div className="empty-state">No sessions scheduled for {todayDay}. Add one in Timetable!</div>
            ) : (
              todaySessions.map((ses) => {
                const sub = getSubject(ses.subjectId);
                return (
                  <div key={ses.id} className="compact-item">
                    <div className="compact-item-left">
                      <span className="color-dot" style={{ background: sub.color }} />
                      <div>
                        <div className="compact-title">{ses.topic}</div>
                        <div className="compact-meta">
                          {sub.name} • {ses.time}
                        </div>
                      </div>
                    </div>
                    <span className={`badge ${ses.done ? 'badge-success' : 'badge-blue'}`}>
                      {ses.done ? 'Done' : 'Planned'}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3>Priority Tasks</h3>
              <p className="card-sub">Check off tasks as you finish</p>
            </div>
            <button className="link-btn" onClick={() => onNavigate('tasks')}>
              All Tasks →
            </button>
          </div>
          <div className="compact-list">
            {state.tasks.length === 0 ? (
              <div className="empty-state">No tasks yet.</div>
            ) : (
              state.tasks.slice(0, 4).map((t) => {
                const sub = getSubject(t.subjectId);
                const pBadge = t.priority === 'High' ? 'badge-danger' : t.priority === 'Medium' ? 'badge-warning' : 'badge-blue';
                return (
                  <div key={t.id} className="compact-item">
                    <div className="compact-item-left">
                      <input
                        type="checkbox"
                        className="task-checkbox"
                        checked={t.completed}
                        onChange={() => onToggleTask(t.id)}
                      />
                      <div>
                        <div
                          className="compact-title"
                          style={t.completed ? { textDecoration: 'line-through', color: '#64748b' } : undefined}
                        >
                          {t.title}
                        </div>
                        <div className="compact-meta">
                          {sub.code} • Due {t.dueDate}
                        </div>
                      </div>
                    </div>
                    <span className={`badge ${pBadge}`}>{t.priority}</span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
