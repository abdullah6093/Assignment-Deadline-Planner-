const API_BASE = import.meta.env.VITE_API_URL || '/api';

export function getStoredToken() {
  return localStorage.getItem('deadlineiq_token') || '';
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem('deadlineiq_token', token);
  } else {
    localStorage.removeItem('deadlineiq_token');
  }
}

async function apiRequest(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    Accept: 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let body = options.body;
  if (body && typeof body === 'object' && !(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(body);
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    body,
  });

  const data = await response.json().catch(() => ({
    success: false,
    error: `Unexpected server response (${response.status})`,
  }));

  if (!response.ok) {
    const err = new Error(data.error || `Request failed (${response.status})`);
    err.status = response.status;
    err.data = data;
    throw err;
  }

  return data;
}

export const api = {
  register: (payload) => apiRequest('/auth/register', { method: 'POST', body: payload }),
  login: (payload) => apiRequest('/auth/login', { method: 'POST', body: payload }),
  getMe: () => apiRequest('/auth/me'),
  updatePreferences: (prefs) => apiRequest('/auth/preferences', { method: 'PATCH', body: prefs }),

  getTasks: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiRequest(`/tasks${query ? `?${query}` : ''}`);
  },
  createTask: (payload) => apiRequest('/tasks', { method: 'POST', body: payload }),
  updateTask: (id, payload) => apiRequest(`/tasks/${id}`, { method: 'PUT', body: payload }),
  toggleSubtask: (taskId, subId) =>
    apiRequest(`/tasks/${taskId}/subtasks/${subId}`, { method: 'PATCH' }),
  deleteTask: (id) => apiRequest(`/tasks/${id}`, { method: 'DELETE' }),

  getAnalytics: () => apiRequest('/tasks/analytics'),
  getAdminOverview: () => apiRequest('/tasks/admin/overview'),
  reseedDemo: () => apiRequest('/tasks/seed', { method: 'POST' }),
};
