import { useState } from 'react';

export default function Navbar({ user, activeView, onNavigate, onLogout }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'add-task', label: 'Add Task' },
    { id: 'calendar', label: 'Calendar' },
    { id: 'analytics', label: 'Analytics' },
    { id: 'settings', label: 'Settings' },
  ];

  const handleNav = (id) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <header className="site-header" role="banner">
      <nav className="navbar" aria-label="Main navigation">
        <div className="nav-brand">
          <span className="brand-icon" aria-hidden="true">📅</span>
          <span className="brand-name">DeadlineIQ</span>
          <span className="mern-pill">MERN</span>
        </div>

        <ul className="nav-links" role="list">
          {navItems.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                className={`nav-link ${activeView === item.id ? 'active' : ''}`}
                aria-current={activeView === item.id ? 'page' : undefined}
                onClick={() => handleNav(item.id)}
              >
                {item.label}
              </button>
            </li>
          ))}
        </ul>

        <div className="nav-user-wrap">
          {user && (
            <div className="user-chip" title={user.email}>
              <span className={`role-badge ${user.role}`}>
                {user.role === 'admin' ? 'Instructor / Admin' : 'Student'}
              </span>
              <span className="user-name">{user.name}</span>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={onLogout}
              >
                Logout
              </button>
            </div>
          )}

          <button
            type="button"
            className="hamburger"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            <span className="ham-bar" />
            <span className="ham-bar" />
            <span className="ham-bar" />
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div className="mobile-menu" role="dialog" aria-label="Mobile navigation">
          <ul role="list">
            {navItems.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className={`mob-link ${activeView === item.id ? 'active' : ''}`}
                  onClick={() => handleNav(item.id)}
                >
                  {item.label}
                </button>
              </li>
            ))}
            {user && (
              <li className="mob-user-row">
                <span>
                  {user.name} ({user.role})
                </span>
                <button type="button" className="btn btn-danger btn-sm" onClick={onLogout}>
                  Logout
                </button>
              </li>
            )}
          </ul>
        </div>
      )}
    </header>
  );
}
