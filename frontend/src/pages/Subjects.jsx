import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import Modal from '../components/Modal';

export default function Subjects({ subjects, onAddSubject, onAdjustTopic, onDeleteSubject }) {
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    name: '',
    code: '',
    color: '#2563eb',
    totalTopics: 12,
    completedTopics: 0
  });

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.code.trim()) return;
    const total = Math.max(1, Number(form.totalTopics));
    const done = Math.min(total, Math.max(0, Number(form.completedTopics)));
    onAddSubject({
      name: form.name.trim(),
      code: form.code.trim().toUpperCase(),
      color: form.color,
      totalTopics: total,
      completedTopics: done
    });
    setForm({ name: '', code: '', color: '#2563eb', totalTopics: 12, completedTopics: 0 });
    setShowModal(false);
  }

  return (
    <section>
      <div className="page-toolbar">
        <div>
          <h2 className="section-heading">Your Subjects</h2>
          <p className="section-sub">Track syllabus topics and completion across courses</p>
        </div>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          + Add Subject
        </button>
      </div>

      {subjects.length === 0 ? (
        <div className="card empty-state">No subjects added yet. Click &quot;+ Add Subject&quot; to get started.</div>
      ) : (
        <div className="subjects-grid">
          {subjects.map((sub) => {
            const pct = sub.totalTopics > 0 ? Math.round((sub.completedTopics / sub.totalTopics) * 100) : 0;
            return (
              <div key={sub.id} className="subject-card">
                <div className="subject-top">
                  <div>
                    <span className="subject-code" style={{ background: `${sub.color}18`, color: sub.color }}>
                      {sub.code}
                    </span>
                    <h3 className="subject-name">{sub.name}</h3>
                  </div>
                  <button className="icon-btn" title="Delete subject" onClick={() => onDeleteSubject(sub.id)}>
                    <Trash2 size={16} />
                  </button>
                </div>

                <div>
                  <div className="subject-stats" style={{ marginBottom: '6px' }}>
                    <span>Syllabus Completion</span>
                    <strong style={{ color: sub.color }}>{pct}%</strong>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${pct}%`, background: sub.color }} />
                  </div>
                </div>

                <div className="subject-stats">
                  <span>
                    {sub.completedTopics} of {sub.totalTopics} topics done
                  </span>
                </div>

                <div className="subject-actions">
                  <button className="btn-secondary" onClick={() => onAdjustTopic(sub.id, -1)}>
                    −1 Topic
                  </button>
                  <button className="btn-primary-sm" onClick={() => onAdjustTopic(sub.id, 1)}>
                    +1 Topic
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <Modal title="Add New Subject" onClose={() => setShowModal(false)}>
          <form className="modal-body" onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Subject Name</label>
              <input
                className="text-input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g., Computer Networks"
                required
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Course Code</label>
                <input
                  className="text-input"
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value })}
                  placeholder="e.g., CS402"
                  required
                />
              </div>
              <div className="form-group">
                <label>Color Theme</label>
                <select
                  className="select-input"
                  value={form.color}
                  onChange={(e) => setForm({ ...form, color: e.target.value })}
                >
                  <option value="#2563eb">Royal Blue</option>
                  <option value="#7c3aed">Vibrant Purple</option>
                  <option value="#4f46e5">Indigo</option>
                  <option value="#0284c7">Sky Blue</option>
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Total Topics</label>
                <input
                  className="text-input"
                  type="number"
                  min="1"
                  max="100"
                  value={form.totalTopics}
                  onChange={(e) => setForm({ ...form, totalTopics: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Completed Topics</label>
                <input
                  className="text-input"
                  type="number"
                  min="0"
                  max="100"
                  value={form.completedTopics}
                  onChange={(e) => setForm({ ...form, completedTopics: e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>
                Cancel
              </button>
              <button type="submit" className="btn-primary">
                Save Subject
              </button>
            </div>
          </form>
        </Modal>
      )}
    </section>
  );
}
