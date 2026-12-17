import { useState } from 'react';
import { api } from '../api/client';

export default function AuthPage({ onAuthSuccess, showToast }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res =
        mode === 'login'
          ? await api.login({ email, password })
          : await api.register({ name, email, password });

      showToast(
        mode === 'login'
          ? `Welcome back, ${res.user.name}!`
          : `Account created for ${res.user.name}!`,
        'success'
      );
      onAuthSuccess(res.token, res.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const quickDemoLogin = async (demoEmail, demoPassword) => {
    setError('');
    setLoading(true);
    try {
      const res = await api.login({ email: demoEmail, password: demoPassword });
      showToast(`Signed in as ${res.user.name} (${res.user.role})`, 'success');
      onAuthSuccess(res.token, res.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <div className="auth-header">
          <span className="brand-icon large" aria-hidden="true">📅</span>
          <h1>DeadlineIQ</h1>
          <p className="auth-subtitle">
            Assignment Deadline Planner · Topic #12 (MERN Stack)
          </p>
        </div>

        <div className="auth-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
            onClick={() => {
              setMode('login');
              setError('');
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
            onClick={() => {
              setMode('register');
              setError('');
            }}
          >
            Register Student
          </button>
        </div>

        {error && (
          <div className="inline-error-box" role="alert">
            <span>⚠️ {error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          {mode === 'register' && (
            <div className="form-group">
              <label className="form-label" htmlFor="auth-name">
                Full Name <span className="required">*</span>
              </label>
              <input
                id="auth-name"
                className="form-input"
                type="text"
                placeholder="e.g. Abdullah Ahmed"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                minLength={2}
              />
            </div>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="auth-email">
              University Email <span className="required">*</span>
            </label>
            <input
              id="auth-email"
              className="form-input"
              type="email"
              placeholder="you@deadlineiq.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="auth-password">
              Password <span className="required">*</span>
            </label>
            <input
              id="auth-password"
              className="form-input"
              type="password"
              placeholder="Minimum 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-lg btn-block"
            disabled={loading}
          >
            {loading
              ? '⏳ Authenticating...'
              : mode === 'login'
              ? 'Sign In to Workspace'
              : 'Create Student Account'}
          </button>
        </form>

        <div className="demo-box">
          <p className="demo-title">Quick Demo Logins (Seeded Accounts)</p>
          <div className="demo-buttons">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={loading}
              onClick={() => quickDemoLogin('abdullah@deadlineiq.edu', 'Student@123')}
            >
              👨‍🎓 Abdullah (Student)
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={loading}
              onClick={() => quickDemoLogin('sarah@deadlineiq.edu', 'Student@123')}
            >
              👩‍🎓 Sarah (Student)
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              disabled={loading}
              onClick={() => quickDemoLogin('instructor@deadlineiq.edu', 'Admin@123')}
            >
              🛡 Dr. Tariq (Admin)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
