const BASE = import.meta.env.VITE_API_URL || '/api';

// Shared request helper: always throws an Error with a readable message.
async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch {
    throw new Error('Cannot reach the server. Check that the API is running.');
  }

  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(body.message || 'Request failed');
    err.fieldErrors = body.errors || [];
    throw err;
  }
  return body;
}

const toQuery = (params) => {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => v && q.set(k, v));
  const s = q.toString();
  return s ? `?${s}` : '';
};

export const getExpenses = (params) => request(`/expenses${toQuery(params)}`);
export const getSummary = (params) => request(`/expenses/summary${toQuery(params)}`);
export const createExpense = (data) =>
  request('/expenses', { method: 'POST', body: JSON.stringify(data) });
export const updateExpense = (id, data) =>
  request(`/expenses/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteExpense = (id) => request(`/expenses/${id}`, { method: 'DELETE' });
