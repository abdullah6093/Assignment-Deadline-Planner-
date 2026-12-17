import { api } from '../api/client';
import { downloadBlob, exportTasksCSV } from '../utils/taskUtils';

export default function SettingsView({
  user,
  tasks,
  settings,
  onUpdateSettings,
  onReseeded,
  showToast,
}) {
  const handleChange = async (patch) => {
    const next = { ...settings, ...patch };
    onUpdateSettings(next);
    try {
      await api.updatePreferences(next);
      showToast('Preferences saved!', 'success');
    } catch (err) {
      showToast(`Saved locally (${err.message})`, 'info');
    }
  };

  const handleReseed = async () => {
    try {
      await api.reseedDemo();
      showToast('Demo database reset to 8 core records!', 'success');
      onReseeded();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <section className="view active-view" aria-label="Settings and Data Management">
      <div className="settings-container">
        <header className="settings-header">
          <h1>Settings &amp; Preferences</h1>
          <p className="settings-subtitle">
            Customize themes, alert thresholds, and export your MongoDB records.
          </p>
        </header>

        <div className="settings-grid">
          <div className="settings-card">
            <h2>Appearance</h2>
            <div className="setting-item">
              <label className="setting-label" htmlFor="theme-select">
                Color Theme
              </label>
              <select
                id="theme-select"
                className="form-input"
                value={settings.theme}
                onChange={(e) => handleChange({ theme: e.target.value })}
              >
                <option value="dark">🌙 Dark (Default)</option>
                <option value="light">☀️ Light</option>
                <option value="midnight">🌌 Midnight Blue</option>
              </select>
            </div>
            <div className="setting-item">
              <label className="setting-label" htmlFor="accent-select">
                Accent Color
              </label>
              <select
                id="accent-select"
                className="form-input"
                value={settings.accent}
                onChange={(e) => handleChange({ accent: e.target.value })}
              >
                <option value="violet">💜 Violet</option>
                <option value="cyan">🩵 Cyan</option>
                <option value="rose">🌹 Rose</option>
                <option value="amber">🟡 Amber</option>
              </select>
            </div>
          </div>

          <div className="settings-card">
            <h2>Conflict &amp; Reminder Rules</h2>
            <div className="setting-item">
              <label className="setting-label" htmlFor="warn-days">
                Urgent Threshold (Days)
              </label>
              <input
                id="warn-days"
                className="form-input"
                type="number"
                min={1}
                max={14}
                value={settings.warnDays}
                onChange={(e) => handleChange({ warnDays: Number(e.target.value) || 3 })}
              />
            </div>
            <div className="setting-item toggle-item">
              <label className="setting-label" htmlFor="overload-toggle">
                Overload Alerts (3+ tasks/day)
              </label>
              <input
                id="overload-toggle"
                className="toggle-checkbox"
                type="checkbox"
                checked={settings.overloadAlerts}
                onChange={(e) => handleChange({ overloadAlerts: e.target.checked })}
              />
            </div>
            <div className="setting-item toggle-item">
              <label className="setting-label" htmlFor="conflict-toggle">
                Conflict Alerts (2+ high-priority/day)
              </label>
              <input
                id="conflict-toggle"
                className="toggle-checkbox"
                type="checkbox"
                checked={settings.conflictAlerts}
                onChange={(e) => handleChange({ conflictAlerts: e.target.checked })}
              />
            </div>
          </div>

          <div className="settings-card">
            <h2>Export &amp; Database Tools</h2>
            <p className="muted-note">
              Signed in as <strong>{user?.name}</strong> ({user?.role}). Active records:{' '}
              <strong>{tasks.length}</strong>.
            </p>
            <div className="data-actions" style={{ marginTop: '1rem' }}>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  downloadBlob(
                    exportTasksCSV(tasks),
                    `deadlineiq_mern_${Date.now()}.csv`,
                    'text/csv'
                  );
                  showToast('Exported CSV!', 'success');
                }}
              >
                ⬇ Export CSV
              </button>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  downloadBlob(
                    JSON.stringify(tasks, null, 2),
                    `deadlineiq_mern_${Date.now()}.json`,
                    'application/json'
                  );
                  showToast('Exported JSON!', 'success');
                }}
              >
                ⬇ Export JSON
              </button>
              {user?.role === 'admin' && (
                <button type="button" className="btn btn-danger" onClick={handleReseed}>
                  ↻ Admin: Re-seed Demo DB
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
