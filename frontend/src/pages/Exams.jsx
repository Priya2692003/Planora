import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import Modal from '../components/Modal';
import { daysUntil, offsetDate } from '../data/sampleData';

export default function Exams({ exams, subjects, getSubject, onAddExam, onDeleteExam }) {
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    title: '',
    subjectId: subjects[0]?.id || '',
    date: offsetDate(7),
    room: ''
  });

  const sorted = [...exams].sort((a, b) => new Date(a.date) - new Date(b.date));

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim()) return;
    onAddExam({
      title: form.title.trim(),
      subjectId: form.subjectId || subjects[0]?.id || '',
      date: form.date,
      room: form.room.trim() || 'TBA'
    });
    setForm({ title: '', subjectId: subjects[0]?.id || '', date: offsetDate(7), room: '' });
    setShowModal(false);
  }

  return (
    <section>
      <div className="page-toolbar">
        <div>
          <h2 className="section-heading">Exam Planner &amp; Countdown</h2>
          <p className="section-sub">Stay ahead of upcoming exams and monitor readiness</p>
        </div>
        <button
          className="btn-primary"
          onClick={() => {
            setForm((prev) => ({ ...prev, subjectId: prev.subjectId || subjects[0]?.id || '' }));
            setShowModal(true);
          }}
        >
          + Add Exam
        </button>
      </div>

      {sorted.length === 0 ? (
        <div className="card empty-state">No exams added yet. Click &quot;+ Add Exam&quot; to plan ahead.</div>
      ) : (
        <div className="exams-grid">
          {sorted.map((ex) => {
            const sub = getSubject(ex.subjectId);
            const days = daysUntil(ex.date);
            const readiness = sub.totalTopics > 0 ? Math.round((sub.completedTopics / sub.totalTopics) * 100) : 0;
            const statusText = days < 0 ? 'Completed' : days === 0 ? 'Today!' : `${days} Days`;

            return (
              <div key={ex.id} className="exam-card">
                <div className="subject-top">
                  <div>
                    <span className="subject-code" style={{ background: `${sub.color}18`, color: sub.color }}>
                      {sub.code}
                    </span>
                    <h3 className="subject-name">{ex.title}</h3>
                    <p className="card-sub">
                      {sub.name} • {ex.room || 'TBA'}
                    </p>
                  </div>
                  <button className="icon-btn" title="Delete exam" onClick={() => onDeleteExam(ex.id)}>
                    <Trash2 size={16} />
                  </button>
                </div>

                <div className="exam-countdown">
                  <div className="countdown-days">{statusText}</div>
                  <div className="countdown-label">Exam Date: {ex.date}</div>
                </div>

                <div>
                  <div className="subject-stats" style={{ marginBottom: '6px' }}>
                    <span>Syllabus Readiness</span>
                    <strong>{readiness}%</strong>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${readiness}%`, background: sub.color }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <Modal title="Add Upcoming Exam" onClose={() => setShowModal(false)}>
          <form className="modal-body" onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Exam Title</label>
              <input
                className="text-input"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g., Operating Systems Final"
                required
              />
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
            <div className="form-row">
              <div className="form-group">
                <label>Exam Date</label>
                <input
                  className="text-input"
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Location / Room</label>
                <input
                  className="text-input"
                  value={form.room}
                  onChange={(e) => setForm({ ...form, room: e.target.value })}
                  placeholder="e.g., Hall B-101"
                />
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>
                Cancel
              </button>
              <button type="submit" className="btn-primary">
                Save Exam
              </button>
            </div>
          </form>
        </Modal>
      )}
    </section>
  );
}
