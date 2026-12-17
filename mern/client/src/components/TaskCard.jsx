import {
  formatDateTime,
  getCountdownLabel,
  priorityLabel,
  recurringLabel,
  statusLabel,
} from '../utils/taskUtils';

export default function TaskCard({
  task,
  isAdmin,
  onView,
  onEdit,
  onToggleComplete,
  onToggleSubtask,
}) {
  const isDone = task.status === 'completed';
  const cd = getCountdownLabel(task.dueDate, task.status);
  const completedSubtasks = (task.subtasks || []).filter((s) => s.completed).length;

  return (
    <article
      className={`task-card priority-${task.priority} status-${task.status}`}
      tabIndex={0}
      onClick={() => onView(task)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && e.target === e.currentTarget) {
          onView(task);
        }
      }}
    >
      <div className="card-top">
        <span className="card-course">{task.course}</span>
        <span className={`priority-badge ${task.priority}`}>{priorityLabel(task.priority)}</span>
      </div>

      <h3 className="card-title">{task.title}</h3>

      {isAdmin && task.owner && (
        <div className="owner-tag">
          👤 Owner: <strong>{task.owner.name}</strong> ({task.owner.email})
        </div>
      )}

      <div className="card-meta">
        <div className="card-meta-row">
          <span className="card-meta-label">Due</span>
          <span className="card-meta-value">{formatDateTime(task.dueDate)}</span>
        </div>
        <div className="card-meta-row">
          <span className={`status-chip ${task.status}`}>{statusLabel(task.status)}</span>
          <span className={`countdown-chip ${cd.cls}`}>{cd.text}</span>
        </div>
        <div className="card-meta-row">
          <span className="recurring-chip">
            ⏱ {task.estimatedHours ?? 2}h est.
            {task.recurring !== 'none' ? ` · 🔄 ${recurringLabel(task.recurring)}` : ''}
          </span>
          {task.subtasks?.length > 0 && (
            <span className="milestone-summary">
              ✅ {completedSubtasks}/{task.subtasks.length} milestones
            </span>
          )}
        </div>
      </div>

      {task.subtasks?.length > 0 && (
        <div className="card-milestones" onClick={(e) => e.stopPropagation()}>
          {task.subtasks.slice(0, 3).map((sub) => (
            <label key={sub._id || sub.title} className="milestone-check-row">
              <input
                type="checkbox"
                checked={sub.completed}
                onChange={() => onToggleSubtask(task.id, sub._id)}
              />
              <span className={sub.completed ? 'done-text' : ''}>{sub.title}</span>
            </label>
          ))}
        </div>
      )}

      <div className="card-progress-wrap">
        <div className="card-progress-header">
          <span className="card-progress-label">Progress</span>
          <span className="card-progress-pct">{task.progress}%</span>
        </div>
        <div
          className="progress-bar-bg"
          role="progressbar"
          aria-valuenow={task.progress}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className={`progress-bar-fill ${isDone ? 'done' : ''}`}
            style={{ width: `${task.progress}%` }}
          />
        </div>
      </div>

      <div className="card-actions" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => onView(task)}>
          View
        </button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => onEdit(task)}>
          ✏ Edit
        </button>
        <button
          type="button"
          className={`btn btn-${isDone ? 'secondary' : 'success'} btn-sm`}
          onClick={() => onToggleComplete(task)}
        >
          {isDone ? '↩ Undo' : '✓ Done'}
        </button>
      </div>
    </article>
  );
}
