import {
  formatDateTime,
  getCountdownLabel,
  priorityLabel,
  recurringLabel,
  statusLabel,
} from '../utils/taskUtils';

export default function TaskDetailModal({
  task,
  onClose,
  onEdit,
  onToggleComplete,
  onDeleteRequest,
  onToggleSubtask,
}) {
  if (!task) return null;

  const cd = getCountdownLabel(task.dueDate, task.status);
  const isDone = task.status === 'completed';

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-task-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-box">
        <header className="modal-header">
          <div>
            <span className="modal-course-badge">{task.course}</span>
            <h2 id="modal-task-title" className="modal-title">
              {task.title}
            </h2>
          </div>
          <button type="button" className="modal-close" aria-label="Close modal" onClick={onClose}>
            ✕
          </button>
        </header>

        <div className="modal-body">
          <div className="modal-meta">
            <div className="meta-item">
              <span className="meta-key">📅 Due Date</span>
              <span className="meta-value">{formatDateTime(task.dueDate)}</span>
            </div>
            <div className="meta-item">
              <span className="meta-key">⚡ Priority</span>
              <span className="meta-value">{priorityLabel(task.priority)}</span>
            </div>
            <div className="meta-item">
              <span className="meta-key">⏱ Est. Study Load</span>
              <span className="meta-value">{task.estimatedHours ?? 2} hours</span>
            </div>
            <div className="meta-item">
              <span className="meta-key">📊 Status</span>
              <span className="meta-value">
                {statusLabel(task.status)} · {recurringLabel(task.recurring)}
              </span>
            </div>
          </div>

          <div className="modal-progress-wrap">
            <span className="meta-key">Progress</span>
            <div className="modal-progress-bar-bg">
              <div className="modal-progress-bar-fill" style={{ width: `${task.progress}%` }} />
            </div>
            <span className="modal-progress-pct">{task.progress}%</span>
          </div>

          {task.subtasks?.length > 0 && (
            <div className="modal-notes-wrap">
              <span className="meta-key">✅ Study Milestones (click to update progress)</span>
              <div className="modal-milestones">
                {task.subtasks.map((sub) => (
                  <label key={sub._id} className="milestone-check-row">
                    <input
                      type="checkbox"
                      checked={sub.completed}
                      onChange={() => onToggleSubtask(task.id, sub._id)}
                    />
                    <span className={sub.completed ? 'done-text' : ''}>{sub.title}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          <div className="modal-notes-wrap">
            <span className="meta-key">📝 Notes</span>
            <p className="modal-notes-text">{task.notes || 'No notes provided.'}</p>
          </div>

          <div className="modal-countdown">
            <span className={`countdown-label countdown-chip ${cd.cls}`}>{cd.text}</span>
          </div>
        </div>

        <footer className="modal-footer">
          <button type="button" className="btn btn-primary" onClick={() => onEdit(task)}>
            ✏ Edit
          </button>
          <button
            type="button"
            className="btn btn-success"
            onClick={() => onToggleComplete(task)}
          >
            {isDone ? '↩ Undo Complete' : '✓ Mark Complete'}
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => onDeleteRequest(task)}
          >
            🗑 Delete
          </button>
        </footer>
      </div>
    </div>
  );
}
