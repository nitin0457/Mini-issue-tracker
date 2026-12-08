let onUnauthorized = () => {};
export const setUnauthorizedHandler = (fn) => { onUnauthorized = fn; };

async function request(path, { method = 'GET', body, signal } = {}) {
  let res;
  try {
    res = await fetch(`/api${path}`, {
      method,
      signal,
      credentials: 'same-origin', // sends the HttpOnly cookie
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new Error('Cannot reach the server. Check your connection');
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    // a 401 from login means wrong password, not an expired session
    if (res.status === 401 && path !== '/auth/login') onUnauthorized();
    const error = new Error(data.message || 'Request failed. Is the server running?');
    error.status = res.status;
    error.errors = data.errors || {};
    throw error;
  }
  return data;
}

export const authApi = {
  me: () => request('/auth/me'),
  register: (body) => request('/auth/register', { method: 'POST', body }),
  login: (body) => request('/auth/login', { method: 'POST', body }),
  logout: () => request('/auth/logout', { method: 'POST' }),
};

export const issueApi = {
  list: (filters, signal) => {
    const query = new URLSearchParams(Object.entries(filters).filter(([, v]) => v));
    return request(`/issues?${query}`, { signal });
  },
  get: (id) => request(`/issues/${id}`),
  create: (body) => request('/issues', { method: 'POST', body }),
  update: (id, body) => request(`/issues/${id}`, { method: 'PATCH', body }),
  remove: (id) => request(`/issues/${id}`, { method: 'DELETE' }),
};
