export default function StatsRow({ tasks, settings, conflictsCount }) {
  const now = new Date();
  const warnMs = (settings?.warnDays || 3) * 86400000;

  const total = tasks.length;
  const done = tasks.filter((t) => t.status === 'completed').length;
  const urgent = tasks.filter((t) => {
    if (t.status === 'completed') return false;
    const diff = new Date(t.dueDate) - now;
    return diff <= warnMs;
  }).length;

  const remainingHours = tasks
    .filter((t) => t.status !== 'completed')
    .reduce((acc, t) => acc + (Number(t.estimatedHours || 0) * (100 - t.progress)) / 100, 0);

  return (
    <div className="stats-row" aria-label="Summary statistics">
      <div className="stat-card">
        <span className="stat-number">{total}</span>
        <span className="stat-label">Total Tasks</span>
      </div>
      <div className="stat-card urgent">
        <span className="stat-number">{urgent}</span>
        <span className="stat-label">Due &lt; {settings?.warnDays || 3} Days</span>
      </div>
      <div className="stat-card done">
        <span className="stat-number">{done}</span>
        <span className="stat-label">Completed</span>
      </div>
      <div className="stat-card overload">
        <span className="stat-number">{conflictsCount}</span>
        <span className="stat-label">Conflicts · {remainingHours.toFixed(1)}h left</span>
      </div>
    </div>
  );
}
