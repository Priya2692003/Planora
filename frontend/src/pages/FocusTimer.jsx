import { useEffect, useState } from 'react';

const MODES = {
  focus: { label: 'Focus Session', minutes: 25 },
  short: { label: 'Short Break', minutes: 5 },
  long: { label: 'Long Break', minutes: 15 }
};

const RING_CIRCUMFERENCE = 2 * Math.PI * 104;

export default function FocusTimer({ subjects, timerLog, onCompleteFocus }) {
  const [mode, setMode] = useState('focus');
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [subjectId, setSubjectId] = useState(subjects[0]?.id || 'general');

  const totalSeconds = MODES[mode].minutes * 60;
  const progress = totalSeconds > 0 ? (totalSeconds - secondsLeft) / totalSeconds : 0;
  const dashOffset = RING_CIRCUMFERENCE * (1 - progress);

  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          setRunning(false);
          if (mode === 'focus') {
            onCompleteFocus(subjectId, MODES.focus.minutes);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, mode, subjectId, onCompleteFocus]);

  function switchMode(nextMode) {
    setRunning(false);
    setMode(nextMode);
    setSecondsLeft(MODES[nextMode].minutes * 60);
  }

  function resetTimer() {
    setRunning(false);
    setSecondsLeft(MODES[mode].minutes * 60);
  }

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const totalLoggedMinutes = timerLog.reduce((sum, l) => sum + l.minutes, 0);

  return (
    <section>
      <div className="timer-layout">
        <div className="card timer-card">
          <div className="timer-modes">
            {Object.entries(MODES).map(([key, cfg]) => (
              <button
                key={key}
                className={`mode-btn ${mode === key ? 'active' : ''}`}
                onClick={() => switchMode(key)}
              >
                {key === 'focus' ? 'Focus (25m)' : key === 'short' ? 'Short Break (5m)' : 'Long Break (15m)'}
              </button>
            ))}
          </div>

          <div className="timer-ring-wrap">
            <svg className="timer-ring" width="240" height="240" viewBox="0 0 240 240">
              <defs>
                <linearGradient id="timerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#3B82F6" />
                  <stop offset="100%" stopColor="#7C3AED" />
                </linearGradient>
              </defs>
              <circle className="timer-ring-bg" cx="120" cy="120" r="104" />
              <circle
                className="timer-ring-fg"
                cx="120"
                cy="120"
                r="104"
                style={{ strokeDasharray: RING_CIRCUMFERENCE, strokeDashoffset: dashOffset }}
              />
            </svg>
            <div className="timer-center">
              <span className="timer-mode-label">{MODES[mode].label}</span>
              <div className="timer-display">
                {mins}:{secs}
              </div>
              <span className="timer-status">
                {secondsLeft === 0
                  ? 'Completed!'
                  : running
                  ? mode === 'focus'
                    ? 'Stay focused!'
                    : 'Take a breather'
                  : secondsLeft < totalSeconds
                  ? 'Paused'
                  : 'Ready to start'}
              </span>
            </div>
          </div>

          <div className="timer-subject-pick">
            <label htmlFor="timerSubjectSelect">Studying:</label>
            <select
              id="timerSubjectSelect"
              className="select-input"
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
            >
              {subjects.length > 0 ? (
                subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))
              ) : (
                <option value="general">General Study</option>
              )}
            </select>
          </div>

          <div className="timer-controls">
            <button className="btn-primary btn-lg" onClick={() => setRunning((r) => !r)}>
              {running ? 'Pause' : 'Start'}
            </button>
            <button className="btn-secondary btn-lg" onClick={resetTimer}>
              Reset
            </button>
          </div>
        </div>

        <div className="card">
          <h3>Session Log</h3>
          <p className="card-sub">Completed focus blocks automatically add to today&apos;s study hours.</p>
          <div className="pomodoro-stats">
            <div className="pomo-stat">
              <span className="pomo-num">{timerLog.length}</span>
              <span className="pomo-lbl">Sessions Today</span>
            </div>
            <div className="pomo-stat">
              <span className="pomo-num">{totalLoggedMinutes}m</span>
              <span className="pomo-lbl">Focus Logged</span>
            </div>
          </div>

          <div className="compact-list">
            {timerLog.length === 0 ? (
              <div className="empty-state">Complete a 25m focus session to log it here.</div>
            ) : (
              [...timerLog]
                .reverse()
                .slice(0, 5)
                .map((item) => (
                  <div key={item.id} className="compact-item">
                    <div>
                      <div className="compact-title">{item.subjectName}</div>
                      <div className="compact-meta">{item.time}</div>
                    </div>
                    <span className="badge badge-purple">+{item.minutes}m</span>
                  </div>
                ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
