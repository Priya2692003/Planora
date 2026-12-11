import { useState } from 'react';
import { X } from 'lucide-react';
import Modal from '../components/Modal';
import { DAYS_ORDER, getTodayDayName } from '../data/sampleData';

export default function Timetable({ sessions, subjects, getSubject, onAddSession, onToggleSession, onDeleteSession }) {
  const [filterSubject, setFilterSubject] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    day: 'Mon',
    time: '16:00 - 17:30',
    subjectId: subjects[0]?.id || '',
    topic: ''
  });

  const todayDay = getTodayDayName();

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.topic.trim()) return;
    onAddSession({
      day: form.day,
      time: form.time.trim(),
      subjectId: form.subjectId || subjects[0]?.id || '',
      topic: form.topic.trim()
    });
    setForm({ day: 'Mon', time: '16:00 - 17:30', subjectId: subjects[0]?.id || '', topic: '' });
    setShowModal(false);
  }

  return (
    <section>
      <div className="page-toolbar">
        <div>
          <h2 className="section-heading">Weekly Study Timetable</h2>
          <p className="section-sub">Subject-wise weekly schedule and study sessions</p>
        </div>
        <div className="toolbar-actions">
          <select
            className="select-input"
            value={filterSubject}
            onChange={(e) => setFilterSubject(e.target.value)}
            aria-label="Filter timetable by subject"
          >
            <option value="all">All Subjects</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
          <button
            className="btn-primary"
            onClick={() => {
              setForm((prev) => ({ ...prev, subjectId: prev.subjectId || subjects[0]?.id || '' }));
              setShowModal(true);
            }}
          >
            + Add Session
          </button>
        </div>
      </div>

      <div className="timetable-grid">
        {DAYS_ORDER.map((day) => {
          const daySessions = sessions
            .filter((s) => s.day === day && (filterSubject === 'all' || s.subjectId === filterSubject))
            .sort((a, b) => a.time.localeCompare(b.time));

          return (
            <div key={day} className={`day-column ${day === todayDay ? 'today' : ''}`}>
              <div className="day-header">
                <span>{day}</span>
                {day === todayDay ? (
                  <span className="badge badge-purple">Today</span>
                ) : (
                  <span className="compact-meta">{daySessions.length}</span>
                )}
              </div>

              {daySessions.length === 0 ? (
                <div className="empty-state" style={{ padding: '18px 6px', fontSize: '0.8rem' }}>
                  Free day
                </div>
              ) : (
                daySessions.map((ses) => {
                  const sub = getSubject(ses.subjectId);
                  return (
                    <div
                      key={ses.id}
                      className={`session-card ${ses.done ? 'done' : ''}`}
                      style={{ borderLeftColor: sub.color }}
                    >
                      <span className="session-time">{ses.time}</span>
                      <span className="session-subject">
                        {sub.code} — {sub.name}
                      </span>
                      <span className="session-topic">{ses.topic}</span>
                      <div className="session-footer">
                        <label style={{ display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer', fontSize: '0.75rem' }}>
                          <input
                            type="checkbox"
                            checked={ses.done}
                            onChange={() => onToggleSession(ses.id)}
                          />
                          Done
                        </label>
                        <button className="icon-btn" title="Remove session" onClick={() => onDeleteSession(ses.id)}>
                          <X size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          );
        })}
      </div>

      {showModal && (
        <Modal title="Add Study Session" onClose={() => setShowModal(false)}>
          <form className="modal-body" onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Day</label>
                <select
                  className="select-input"
                  value={form.day}
                  onChange={(e) => setForm({ ...form, day: e.target.value })}
                >
                  {DAYS_ORDER.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Time Slot</label>
                <input
                  className="text-input"
                  value={form.time}
                  onChange={(e) => setForm({ ...form, time: e.target.value })}
                  placeholder="e.g., 16:00 - 17:30"
                  required
                />
              </div>
            </div>
            <div className="form-group">
              <label>Subject</label>
              <select
                className="select-input"
                value={form.subjectId}
                onChange={(e) => setForm({ ...form, subjectId: e.target.value })}
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Topic</label>
              <input
                className="text-input"
                value={form.topic}
                onChange={(e) => setForm({ ...form, topic: e.target.value })}
                placeholder="e.g., Binary Search Trees"
                required
              />
            </div>
            <div className="modal-footer">
              <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>
                Cancel
              </button>
              <button type="submit" className="btn-primary">
                Add Session
              </button>
            </div>
          </form>
        </Modal>
      )}
    </section>
  );
}
