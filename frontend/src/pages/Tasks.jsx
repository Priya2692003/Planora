import { useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import Modal from '../components/Modal';
import { offsetDate } from '../data/sampleData';

export default function Tasks({ tasks, subjects, getSubject, onSaveTask, onToggleTask, onDeleteTask }) {
  const [filter, setFilter] = useState('all');
  const [editingTask, setEditingTask] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    title: '',
    subjectId: subjects[0]?.id || '',
    dueDate: offsetDate(2),
    priority: 'Medium'
  });

  const filtered = tasks.filter((t) => {
    if (filter === 'pending') return !t.completed;
    if (filter === 'completed') return t.completed;
    return true;
  });

  function openNew() {
    setEditingTask(null);
    setForm({
      title: '',
      subjectId: subjects[0]?.id || '',
      dueDate: offsetDate(2),
      priority: 'Medium'
    });
    setShowModal(true);
  }

  function openEdit(task) {
    setEditingTask(task);
    setForm({
      title: task.title,
      subjectId: task.subjectId,
      dueDate: task.dueDate,
      priority: task.priority
    });
    setShowModal(true);
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim()) return;
    onSaveTask(
      {
        title: form.title.trim(),
        subjectId: form.subjectId || subjects[0]?.id || '',
        dueDate: form.dueDate,
        priority: form.priority
      },
      editingTask?.id || null
    );
    setShowModal(false);
  }

  return (
    <section>
      <div className="page-toolbar">
        <div className="filter-pills">
          {['all', 'pending', 'completed'].map((key) => (
            <button
              key={key}
              className={`pill ${filter === key ? 'active' : ''}`}
              onClick={() => setFilter(key)}
            >
              {key.charAt(0).toUpperCase() + key.slice(1)}
            </button>
          ))}
        </div>
        <button className="btn-primary" onClick={openNew}>
          + Add Task
        </button>
      </div>

      <div className="card">
        <div className="tasks-list">
          {filtered.length === 0 ? (
            <div className="empty-state">No tasks in this view.</div>
          ) : (
            filtered.map((t) => {
              const sub = getSubject(t.subjectId);
              const pBadge = t.priority === 'High' ? 'badge-danger' : t.priority === 'Medium' ? 'badge-warning' : 'badge-blue';
              return (
                <div key={t.id} className={`task-row ${t.completed ? 'completed' : ''}`}>
                  <div className="task-left">
                    <input
                      type="checkbox"
                      className="task-checkbox"
                      checked={t.completed}
                      onChange={() => onToggleTask(t.id)}
                    />
                    <div>
                      <div className="task-title">{t.title}</div>
                      <div className="task-meta">
                        <span style={{ color: sub.color, fontWeight: 600 }}>{sub.name}</span>
                        <span>• Due: {t.dueDate}</span>
                      </div>
                    </div>
                  </div>
                  <div className="task-actions">
                    <span className={`badge ${pBadge}`}>{t.priority}</span>
                    <button className="icon-btn" title="Edit task" onClick={() => openEdit(t)}>
                      <Pencil size={16} />
                    </button>
                    <button className="icon-btn" title="Delete task" onClick={() => onDeleteTask(t.id)}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {showModal && (
        <Modal title={editingTask ? 'Edit Task' : 'Add Study Task'} onClose={() => setShowModal(false)}>
          <form className="modal-body" onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Task Title</label>
              <input
                className="text-input"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g., Practice chapter 5 exercises"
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
                <label>Due Date</label>
                <input
                  className="text-input"
                  type="date"
                  value={form.dueDate}
                  onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Priority</label>
                <select
                  className="select-input"
                  value={form.priority}
                  onChange={(e) => setForm({ ...form, priority: e.target.value })}
                >
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>
                Cancel
              </button>
              <button type="submit" className="btn-primary">
                {editingTask ? 'Update Task' : 'Add Task'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </section>
  );
}
