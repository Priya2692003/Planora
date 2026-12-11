import { SubjectCompletionChart, WeeklyBarChart } from '../components/Charts';

export default function Progress({ state }) {
  const totalHrs = state.weeklyHours.reduce((s, d) => s + d.hours, 0);
  const avgComp = state.subjects.length
    ? Math.round(
        state.subjects.reduce(
          (s, sub) => s + (sub.totalTopics ? (sub.completedTopics / sub.totalTopics) * 100 : 0),
          0
        ) / state.subjects.length
      )
    : 0;
  const doneTasks = state.tasks.filter((t) => t.completed).length;

  return (
    <section>
      <div className="kpi-grid kpi-grid-3">
        <div className="kpi-card">
          <div className="kpi-icon blue">⏱️</div>
          <div>
            <span className="kpi-label">Total Weekly Hours</span>
            <div className="kpi-value">{totalHrs.toFixed(1)} hrs</div>
            <span className="kpi-trend positive">Across 7 days</span>
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon purple">📚</div>
          <div>
            <span className="kpi-label">Avg. Syllabus Completion</span>
            <div className="kpi-value">{avgComp}%</div>
            <span className="kpi-trend">All active subjects</span>
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon indigo">✅</div>
          <div>
            <span className="kpi-label">Tasks Completed</span>
            <div className="kpi-value">{doneTasks}</div>
            <span className="kpi-trend positive">Keep going!</span>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="card">
          <div className="card-header">
            <div>
              <h3>Study Hours Chart</h3>
              <p className="card-sub">Daily study hours logged this week</p>
            </div>
          </div>
          <WeeklyBarChart weeklyHours={state.weeklyHours} />
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3>Subject Completion Chart</h3>
              <p className="card-sub">Syllabus progress by subject</p>
            </div>
          </div>
          <SubjectCompletionChart subjects={state.subjects} />
        </div>
      </div>
    </section>
  );
}
