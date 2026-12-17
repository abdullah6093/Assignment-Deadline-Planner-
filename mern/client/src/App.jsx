import { useCallback, useEffect, useMemo, useState } from 'react';
import { api, getStoredToken, setStoredToken } from './api/client';
import { detectConflicts, PRIORITY_RANK } from './utils/taskUtils';
import Navbar from './components/Navbar';
import AuthPage from './components/AuthPage';
import StatsRow from './components/StatsRow';
import TaskCard from './components/TaskCard';
import TaskFormView from './components/TaskFormView';
import TaskDetailModal from './components/TaskDetailModal';
import CalendarView from './components/CalendarView';
import AnalyticsView from './components/AnalyticsView';
import SettingsView from './components/SettingsView';
import ConfirmDialog from './components/ConfirmDialog';

const DEFAULT_SETTINGS = {
  theme: 'dark',
  accent: 'violet',
  warnDays: 3,
  overloadAlerts: true,
  conflictAlerts: true,
};

export default function App() {
  const [user, setUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [activeView, setActiveView] = useState('dashboard');

  const [tasks, setTasks] = useState([]);
  const [loadingTasks, setLoadingTasks] = useState(false);
  const [tasksError, setTasksError] = useState('');

  const [settings, setSettings] = useState(() => {
    try {
      const raw = localStorage.getItem('deadlineIQ_preferences');
      return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  // Filters
  const [selectedCourses, setSelectedCourses] = useState([]);
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('due-date');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals & notifications
  const [editingTask, setEditingTask] = useState(null);
  const [detailTask, setDetailTask] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [dismissedBanner, setDismissedBanner] = useState(false);
  const [toast, setToast] = useState({ message: '', type: 'info', visible: false });

  const showToast = useCallback((message, type = 'info') => {
    setToast({ message, type, visible: true });
    window.setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 3200);
  }, []);

  // Apply theme + accent classes to body
  useEffect(() => {
    const classes = [];
    if (settings.theme && settings.theme !== 'dark') classes.push(`theme-${settings.theme}`);
    if (settings.accent && settings.accent !== 'violet') classes.push(`accent-${settings.accent}`);
    document.body.className = classes.join(' ');
    try {
      localStorage.setItem('deadlineIQ_preferences', JSON.stringify(settings));
    } catch {
      // ignore storage errors
    }
  }, [settings]);

  const fetchTasks = useCallback(async () => {
    setLoadingTasks(true);
    setTasksError('');
    try {
      const res = await api.getTasks();
      setTasks(res.tasks || []);
    } catch (err) {
      setTasksError(err.message);
    } finally {
      setLoadingTasks(false);
    }
  }, []);

  // Restore session if JWT exists
  useEffect(() => {
    const restoreSession = async () => {
      const token = getStoredToken();
      if (!token) {
        setAuthChecking(false);
        return;
      }
      try {
        const res = await api.getMe();
        setUser(res.user);
        if (res.user?.preferences) {
          setSettings((prev) => ({ ...prev, ...res.user.preferences }));
        }
        await fetchTasks();
      } catch {
        setStoredToken('');
        setUser(null);
      } finally {
        setAuthChecking(false);
      }
    };
    restoreSession();
  }, [fetchTasks]);

  const handleAuthSuccess = async (token, loggedInUser) => {
    setStoredToken(token);
    setUser(loggedInUser);
    if (loggedInUser?.preferences) {
      setSettings((prev) => ({ ...prev, ...loggedInUser.preferences }));
    }
    setActiveView('dashboard');
    await fetchTasks();
  };

  const handleLogout = () => {
    setStoredToken('');
    setUser(null);
    setTasks([]);
    setDetailTask(null);
    setEditingTask(null);
    showToast('Signed out securely.', 'info');
  };

  const uniqueCourses = useMemo(() => {
    const map = new Map();
    for (const t of tasks) {
      map.set(t.course, (map.get(t.course) || 0) + 1);
    }
    return Array.from(map.entries());
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    const term = searchQuery.trim().toLowerCase();
    return tasks
      .filter((t) => {
        if (selectedCourses.length > 0 && !selectedCourses.includes(t.course)) return false;
        if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;
        if (statusFilter !== 'all' && t.status !== statusFilter) return false;
        if (
          term &&
          !t.title.toLowerCase().includes(term) &&
          !t.course.toLowerCase().includes(term) &&
          !(t.notes || '').toLowerCase().includes(term)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'priority') return PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority];
        if (sortBy === 'progress') return b.progress - a.progress;
        if (sortBy === 'hours') return (b.estimatedHours ?? 0) - (a.estimatedHours ?? 0);
        if (sortBy === 'created') return new Date(b.createdAt) - new Date(a.createdAt);
        return new Date(a.dueDate) - new Date(b.dueDate);
      });
  }, [tasks, selectedCourses, priorityFilter, statusFilter, searchQuery, sortBy]);

  const conflicts = useMemo(() => detectConflicts(tasks, settings), [tasks, settings]);

  const handleSaveTask = async (payload, taskId) => {
    if (taskId) {
      await api.updateTask(taskId, payload);
      showToast('✓ Assignment updated in MongoDB!', 'success');
    } else {
      await api.createTask(payload);
      showToast('✓ Assignment saved to MongoDB!', 'success');
    }
    setEditingTask(null);
    await fetchTasks();
    setActiveView('dashboard');
  };

  const handleToggleComplete = async (task) => {
    const nextStatus = task.status === 'completed' ? 'in-progress' : 'completed';
    const nextProgress = nextStatus === 'completed' ? 100 : Math.min(task.progress, 90);
    try {
      const res = await api.updateTask(task.id, { status: nextStatus, progress: nextProgress });
      setTasks((prev) => prev.map((t) => (t.id === task.id ? res.task : t)));
      if (detailTask?.id === task.id) setDetailTask(res.task);
      showToast(nextStatus === 'completed' ? '✓ Marked complete!' : '↩ Re-opened task.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleToggleSubtask = async (taskId, subId) => {
    try {
      const res = await api.toggleSubtask(taskId, subId);
      setTasks((prev) => prev.map((t) => (t.id === taskId ? res.task : t)));
      if (detailTask?.id === taskId) setDetailTask(res.task);
      showToast(`Milestone synced · ${res.task.progress}% complete`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteConfirm = async (task) => {
    try {
      await api.deleteTask(task.id);
      setTasks((prev) => prev.filter((t) => t.id !== task.id));
      setDeleteTarget(null);
      setDetailTask(null);
      showToast('Assignment deleted from MongoDB.', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const resetFilters = () => {
    setSelectedCourses([]);
    setPriorityFilter('all');
    setStatusFilter('all');
    setSortBy('due-date');
    setSearchQuery('');
    showToast('Filters reset.', 'info');
  };

  if (authChecking) {
    return (
      <div className="loading-overlay" style={{ minHeight: '100vh' }}>
        <div className="loading-spinner" />
        <p>Restoring DeadlineIQ session...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <AuthPage onAuthSuccess={handleAuthSuccess} showToast={showToast} />
        <div className={`toast ${toast.visible ? 'show' : ''} toast-${toast.type}`} role="status">
          {toast.message}
        </div>
      </>
    );
  }

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Navbar
        user={user}
        activeView={activeView}
        onNavigate={(view) => {
          if (view === 'add-task') setEditingTask(null);
          setActiveView(view);
        }}
        onLogout={handleLogout}
      />

      <main id="main-content">
        {activeView === 'dashboard' && (
          <section className="view active-view" aria-label="Dashboard">
            {conflicts.length > 0 && !dismissedBanner && (
              <div className="alert-banner" role="alert">
                <span aria-hidden="true">⚠️</span>
                <p>
                  {conflicts[0].message}
                  {conflicts.length > 1 ? ` (+${conflicts.length - 1} more alerts)` : ''}
                </p>
                <button
                  type="button"
                  className="alert-close"
                  aria-label="Dismiss alert"
                  onClick={() => setDismissedBanner(true)}
                >
                  ✕
                </button>
              </div>
            )}

            <StatsRow tasks={tasks} settings={settings} conflictsCount={conflicts.length} />

            <div className="dashboard-layout">
              <aside className="sidebar" aria-label="Course filters and controls">
                <div className="sidebar-section">
                  <h2 className="sidebar-heading">Courses</h2>
                  <ul className="course-list" role="list">
                    {uniqueCourses.map(([courseName, count]) => {
                      const checked = selectedCourses.includes(courseName);
                      return (
                        <li key={courseName} className="course-filter-item">
                          <input
                            id={`course-${courseName}`}
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              setSelectedCourses((prev) =>
                                checked
                                  ? prev.filter((c) => c !== courseName)
                                  : [...prev, courseName]
                              )
                            }
                          />
                          <label htmlFor={`course-${courseName}`}>{courseName}</label>
                          <span className="course-badge-count">{count}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <div className="sidebar-section">
                  <h2 className="sidebar-heading">Filter By</h2>
                  <div className="filter-group">
                    <label className="filter-label" htmlFor="filter-priority">
                      Priority
                    </label>
                    <select
                      id="filter-priority"
                      className="filter-select"
                      value={priorityFilter}
                      onChange={(e) => setPriorityFilter(e.target.value)}
                    >
                      <option value="all">All Priorities</option>
                      <option value="high">High</option>
                      <option value="medium">Medium</option>
                      <option value="low">Low</option>
                    </select>
                  </div>

                  <div className="filter-group">
                    <label className="filter-label" htmlFor="filter-status">
                      Status
                    </label>
                    <select
                      id="filter-status"
                      className="filter-select"
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                    >
                      <option value="all">All Statuses</option>
                      <option value="not-started">Not Started</option>
                      <option value="in-progress">In Progress</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>

                  <div className="filter-group">
                    <label className="filter-label" htmlFor="filter-sort">
                      Sort By
                    </label>
                    <select
                      id="filter-sort"
                      className="filter-select"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                    >
                      <option value="due-date">Due Date (Soonest)</option>
                      <option value="priority">Priority (Highest)</option>
                      <option value="progress">Progress</option>
                      <option value="hours">Study Hours</option>
                      <option value="created">Recently Added</option>
                    </select>
                  </div>

                  <button
                    type="button"
                    className="btn btn-secondary btn-sm btn-block"
                    onClick={resetFilters}
                  >
                    Reset Filters
                  </button>
                </div>

                <div className="sidebar-section">
                  <button
                    type="button"
                    className="btn btn-primary btn-block"
                    onClick={() => {
                      setEditingTask(null);
                      setActiveView('add-task');
                    }}
                  >
                    + Add Assignment
                  </button>
                </div>
              </aside>

              <div className="tasks-area">
                <div className="tasks-header">
                  <h1 className="section-title">
                    {user.role === 'admin' ? 'All Student Assignments' : 'My Assignments'}
                  </h1>
                  <div className="search-wrap">
                    <input
                      type="search"
                      className="search-input"
                      placeholder="🔍 Search assignments, courses..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                </div>

                <div className="task-grid" role="list">
                  {loadingTasks ? (
                    <div className="loading-overlay">
                      <div className="loading-spinner" />
                      <p>Loading assignments from MongoDB...</p>
                    </div>
                  ) : tasksError ? (
                    <div className="error-state">
                      <div className="error-icon">⚠️</div>
                      <h3>Failed to Load Assignments</h3>
                      <p>{tasksError}</p>
                      <button type="button" className="btn btn-outline btn-sm" onClick={fetchTasks}>
                        ↻ Retry Connection
                      </button>
                    </div>
                  ) : filteredTasks.length === 0 ? (
                    <div className="empty-state" style={{ gridColumn: '1 / -1' }}>
                      <span className="empty-icon" aria-hidden="true">
                        📭
                      </span>
                      <h2>No assignments found</h2>
                      <p>No assignments match your current filter or search criteria.</p>
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => {
                          setEditingTask(null);
                          setActiveView('add-task');
                        }}
                      >
                        + Add Assignment
                      </button>
                    </div>
                  ) : (
                    filteredTasks.map((task) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        isAdmin={user.role === 'admin'}
                        onView={(t) => setDetailTask(t)}
                        onEdit={(t) => {
                          setEditingTask(t);
                          setActiveView('add-task');
                        }}
                        onToggleComplete={handleToggleComplete}
                        onToggleSubtask={handleToggleSubtask}
                      />
                    ))
                  )}
                </div>
              </div>
            </div>
          </section>
        )}

        {activeView === 'add-task' && (
          <TaskFormView
            editingTask={editingTask}
            onSave={handleSaveTask}
            onCancel={() => {
              setEditingTask(null);
              setActiveView('dashboard');
            }}
          />
        )}

        {activeView === 'calendar' && (
          <CalendarView tasks={tasks} onSelectTask={(t) => setDetailTask(t)} />
        )}

        {activeView === 'analytics' && <AnalyticsView user={user} />}

        {activeView === 'settings' && (
          <SettingsView
            user={user}
            tasks={tasks}
            settings={settings}
            onUpdateSettings={setSettings}
            onReseeded={fetchTasks}
            showToast={showToast}
          />
        )}
      </main>

      <TaskDetailModal
        task={detailTask}
        onClose={() => setDetailTask(null)}
        onEdit={(t) => {
          setDetailTask(null);
          setEditingTask(t);
          setActiveView('add-task');
        }}
        onToggleComplete={handleToggleComplete}
        onDeleteRequest={(t) => setDeleteTarget(t)}
        onToggleSubtask={handleToggleSubtask}
      />

      <ConfirmDialog
        task={deleteTarget}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />

      <div
        className={`toast ${toast.visible ? 'show' : ''} toast-${toast.type}`}
        role="status"
        aria-live="polite"
      >
        {toast.message}
      </div>
    </>
  );
}
