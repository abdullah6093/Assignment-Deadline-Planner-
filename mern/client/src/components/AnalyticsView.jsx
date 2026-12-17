import { useEffect, useState } from 'react';
import { api } from '../api/client';

export default function AnalyticsView({ user }) {
  const [data, setData] = useState(null);
  const [adminStudents, setAdminStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAnalytics = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getAnalytics();
      setData(res);

      if (user?.role === 'admin') {
        const adminRes = await api.getAdminOverview();
        setAdminStudents(adminRes.students || []);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, [user?.role]);

  if (loading) {
    return (
      <section className="view active-view">
        <div className="loading-overlay">
          <div className="loading-spinner" />
          <p>Calculating course workload and study analytics...</p>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="view active-view">
        <div className="error-state">
          <div className="error-icon">⚠️</div>
          <h3>Could not load analytics</h3>
          <p>{error}</p>
          <button type="button" className="btn btn-outline btn-sm" onClick={loadAnalytics}>
            ↻ Retry
          </button>
        </div>
      </section>
    );
  }

  const { summary, courseBreakdown } = data;

  return (
    <section className="view active-view" aria-label="Workload Analytics">
      <div className="analytics-container">
        <header className="settings-header">
          <h1>Study Workload &amp; Course Analytics</h1>
          <p className="settings-subtitle">
            Server-aggregated summary of your estimated study hours, completion velocity, and course pressure.
          </p>
        </header>

        <div className="stats-row">
          <div className="stat-card">
            <span className="stat-number">{summary.completionRate}%</span>
            <span className="stat-label">Completion Rate</span>
          </div>
          <div className="stat-card urgent">
            <span className="stat-number">{summary.remainingHours}h</span>
            <span className="stat-label">Remaining Study Hours</span>
          </div>
          <div className="stat-card done">
            <span className="stat-number">{summary.recommendedDailyHours}h</span>
            <span className="stat-label">Target / Day (7d Plan)</span>
          </div>
          <div className="stat-card overload">
            <span className="stat-number">{summary.totalEstimatedHours}h</span>
            <span className="stat-label">Total Estimated Effort</span>
          </div>
        </div>

        <div className="settings-card">
          <h2>Course Breakdown</h2>
          {courseBreakdown.length === 0 ? (
            <p className="muted-note">No assignment records available to summarize yet.</p>
          ) : (
            <div className="course-analytics-list">
              {courseBreakdown.map((c) => (
                <div key={c.course} className="course-analytics-row">
                  <div className="course-analytics-head">
                    <strong>{c.course}</strong>
                    <span>
                      {c.completed}/{c.total} completed · {c.remainingHours}h remaining ·{' '}
                      {c.highPriority} high-priority open
                    </span>
                  </div>
                  <div className="progress-bar-bg">
                    <div
                      className={`progress-bar-fill ${c.avgProgress === 100 ? 'done' : ''}`}
                      style={{ width: `${c.avgProgress}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {user?.role === 'admin' && (
          <div className="settings-card" style={{ marginTop: '1.5rem' }}>
            <h2>🛡 Instructor Role View: Student Workload Overview</h2>
            <p className="muted-note" style={{ marginBottom: '1rem' }}>
              Protected by <code>requireRole(&apos;admin&apos;)</code> on <code>/api/tasks/admin/overview</code>.
            </p>
            <div className="table-scroll">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Email</th>
                    <th>Total Tasks</th>
                    <th>Completed</th>
                    <th>High Priority Open</th>
                    <th>Est. Hours</th>
                  </tr>
                </thead>
                <tbody>
                  {adminStudents.map((s) => (
                    <tr key={s._id}>
                      <td><strong>{s.studentName}</strong></td>
                      <td>{s.studentEmail}</td>
                      <td>{s.totalTasks}</td>
                      <td>{s.completedTasks}</td>
                      <td>{s.highPriorityOpen}</td>
                      <td>{s.totalHours}h</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
