import { useEffect, useState } from 'react';

function toLocalDateTimeInput(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}

export default function TaskFormView({ editingTask, onSave, onCancel }) {
  const [course, setCourse] = useState('');
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState('medium');
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('not-started');
  const [recurring, setRecurring] = useState('none');
  const [estimatedHours, setEstimatedHours] = useState(3);
  const [notes, setNotes] = useState('');
  const [subtasks, setSubtasks] = useState([]);
  const [newMilestone, setNewMilestone] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  useEffect(() => {
    if (editingTask) {
      setCourse(editingTask.course || '');
      setTitle(editingTask.title || '');
      setDueDate(toLocalDateTimeInput(editingTask.dueDate));
      setPriority(editingTask.priority || 'medium');
      setProgress(editingTask.progress ?? 0);
      setStatus(editingTask.status || 'not-started');
      setRecurring(editingTask.recurring || 'none');
      setEstimatedHours(editingTask.estimatedHours ?? 2);
      setNotes(editingTask.notes || '');
      setSubtasks(editingTask.subtasks ? editingTask.subtasks.map((s) => ({ ...s })) : []);
    } else {
      setCourse('');
      setTitle('');
      setDueDate('');
      setPriority('medium');
      setProgress(0);
      setStatus('not-started');
      setRecurring('none');
      setEstimatedHours(3);
      setNotes('');
      setSubtasks([]);
    }
    setErrors({});
    setServerError('');
  }, [editingTask]);

  const handleProgressChange = (val) => {
    const num = Number(val);
    setProgress(num);
    if (num === 100) setStatus('completed');
    else if (num > 0 && status === 'not-started') setStatus('in-progress');
    else if (num === 0) setStatus('not-started');
  };

  const addMilestone = () => {
    const trimmed = newMilestone.trim();
    if (trimmed.length < 2) return;
    setSubtasks((prev) => [...prev, { title: trimmed, completed: false }]);
    setNewMilestone('');
  };

  const removeMilestone = (idx) => {
    setSubtasks((prev) => prev.filter((_, i) => i !== idx));
  };

  const validate = () => {
    const nextErrors = {};
    if (course.trim().length < 2) nextErrors.course = 'Course name must be at least 2 characters.';
    if (title.trim().length < 2) nextErrors.title = 'Assignment title must be at least 2 characters.';
    if (!dueDate) nextErrors.dueDate = 'Please select a due date and time.';
    if (Number(estimatedHours) < 0 || Number(estimatedHours) > 200) {
      nextErrors.estimatedHours = 'Estimated hours must be between 0 and 200.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      await onSave(
        {
          course: course.trim(),
          title: title.trim(),
          dueDate: new Date(dueDate).toISOString(),
          priority,
          progress: Number(progress),
          status,
          recurring,
          estimatedHours: Number(estimatedHours),
          subtasks,
          notes: notes.trim(),
        },
        editingTask?.id
      );
    } catch (err) {
      setServerError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="view active-view" aria-label="Add or edit assignment">
      <div className="form-container">
        <header className="form-header">
          <h1>{editingTask ? 'Edit Assignment' : 'Add New Assignment'}</h1>
          <p className="form-subtitle">
            Validated on both client and Express/MongoDB server. Add Study Milestones for automatic progress tracking.
          </p>
        </header>

        {serverError && (
          <div className="inline-error-box" role="alert">
            <span>⚠️ {serverError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label" htmlFor="task-course">
                Course <span className="required">*</span>
              </label>
              <input
                id="task-course"
                className="form-input"
                type="text"
                placeholder="e.g. CS 301 – Data Structures"
                value={course}
                onChange={(e) => setCourse(e.target.value)}
              />
              <span className="form-error">{errors.course || ''}</span>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="task-title">
                Assignment Title <span className="required">*</span>
              </label>
              <input
                id="task-title"
                className="form-input"
                type="text"
                placeholder="e.g. MERN Stack Final Project"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <span className="form-error">{errors.title || ''}</span>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="task-due">
                Due Date &amp; Time <span className="required">*</span>
              </label>
              <input
                id="task-due"
                className="form-input"
                type="datetime-local"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
              <span className="form-error">{errors.dueDate || ''}</span>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="task-priority">
                Priority Level <span className="required">*</span>
              </label>
              <select
                id="task-priority"
                className="form-input"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                <option value="high">🔴 High</option>
                <option value="medium">🟡 Medium</option>
                <option value="low">🟢 Low</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="task-progress">
                Progress: <strong className="progress-display-label">{progress}%</strong>
              </label>
              <input
                id="task-progress"
                className="form-range"
                type="range"
                min={0}
                max={100}
                step={5}
                value={progress}
                onChange={(e) => handleProgressChange(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="task-status">
                Status
              </label>
              <select
                id="task-status"
                className="form-input"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="not-started">Not Started</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="task-hours">
                Estimated Study Hours
              </label>
              <input
                id="task-hours"
                className="form-input"
                type="number"
                min={0}
                max={200}
                step={0.5}
                value={estimatedHours}
                onChange={(e) => setEstimatedHours(e.target.value)}
              />
              <span className="form-error">{errors.estimatedHours || ''}</span>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="task-recurring">
                Recurring Schedule
              </label>
              <select
                id="task-recurring"
                className="form-input"
                value={recurring}
                onChange={(e) => setRecurring(e.target.value)}
              >
                <option value="none">None (One-time)</option>
                <option value="weekly">Weekly</option>
                <option value="biweekly">Bi-weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>

            <div className="form-group form-group-full">
              <label className="form-label">Study Milestones (Sub-tasks)</label>
              <div className="milestone-builder">
                <div className="milestone-input-row">
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Add a milestone step (e.g. Write REST API tests)..."
                    value={newMilestone}
                    onChange={(e) => setNewMilestone(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addMilestone();
                      }
                    }}
                  />
                  <button type="button" className="btn btn-outline" onClick={addMilestone}>
                    + Add Step
                  </button>
                </div>
                {subtasks.length > 0 && (
                  <ul className="milestone-list">
                    {subtasks.map((s, idx) => (
                      <li key={`${s.title}-${idx}`} className="milestone-list-item">
                        <label className="milestone-check-row">
                          <input
                            type="checkbox"
                            checked={s.completed}
                            onChange={() =>
                              setSubtasks((prev) =>
                                prev.map((item, i) =>
                                  i === idx ? { ...item, completed: !item.completed } : item
                                )
                              )
                            }
                          />
                          <span>{s.title}</span>
                        </label>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => removeMilestone(idx)}
                        >
                          Remove
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <div className="form-group form-group-full">
              <label className="form-label" htmlFor="task-notes">
                Notes / Instructions
              </label>
              <textarea
                id="task-notes"
                className="form-textarea"
                rows={3}
                placeholder="Submission links, rubric criteria, partner notes..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
              {submitting
                ? '⏳ Saving...'
                : editingTask
                ? '✓ Update Assignment'
                : '✓ Save Assignment'}
            </button>
            <button type="button" className="btn btn-secondary btn-lg" onClick={onCancel}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
