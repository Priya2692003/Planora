export function WeeklyBarChart({ weeklyHours }) {
  const width = 560;
  const height = 230;
  const padLeft = 36;
  const padRight = 16;
  const padTop = 20;
  const padBottom = 34;

  const maxVal = Math.max(6, ...weeklyHours.map((d) => d.hours));
  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;
  const step = chartW / weeklyHours.length;
  const barW = Math.min(38, step * 0.54);

  return (
    <svg viewBox={`0 0 ${width} ${height}`} width="100%" height="230" role="img" aria-label="Weekly study hours chart">
      <defs>
        <linearGradient id="barGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#7c3aed" />
        </linearGradient>
      </defs>

      {[0, 2, 4, 6].map((val) => {
        const y = padTop + chartH - (val / maxVal) * chartH;
        return (
          <g key={val}>
            <line x1={padLeft} y1={y} x2={width - padRight} y2={y} stroke="#e2e8f0" strokeDasharray="4 4" />
            <text x={padLeft - 8} y={y + 4} textAnchor="end" fontSize="11" fill="#64748b">
              {val}h
            </text>
          </g>
        );
      })}

      {weeklyHours.map((item, idx) => {
        const barH = (item.hours / maxVal) * chartH;
        const x = padLeft + idx * step + (step - barW) / 2;
        const y = padTop + chartH - barH;
        return (
          <g key={item.day}>
            <rect x={x} y={y} width={barW} height={Math.max(4, barH)} rx="8" fill="url(#barGrad)">
              <title>{`${item.day}: ${item.hours.toFixed(1)} hrs`}</title>
            </rect>
            <text x={x + barW / 2} y={y - 6} textAnchor="middle" fontSize="11" fontWeight="600" fill="#4f46e5">
              {item.hours.toFixed(1)}
            </text>
            <text x={x + barW / 2} y={height - 10} textAnchor="middle" fontSize="12" fontWeight="600" fill="#475569">
              {item.day}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function SubjectCompletionChart({ subjects }) {
  if (!subjects.length) {
    return <div className="empty-state">Add subjects to view syllabus completion chart.</div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', paddingTop: '6px' }}>
      {subjects.map((sub) => {
        const pct = sub.totalTopics > 0 ? Math.round((sub.completedTopics / sub.totalTopics) * 100) : 0;
        return (
          <div key={sub.id}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem', fontWeight: 600, marginBottom: '6px' }}>
              <span>{sub.name}</span>
              <span style={{ color: sub.color }}>
                {pct}% ({sub.completedTopics}/{sub.totalTopics})
              </span>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${pct}%`, background: sub.color }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
