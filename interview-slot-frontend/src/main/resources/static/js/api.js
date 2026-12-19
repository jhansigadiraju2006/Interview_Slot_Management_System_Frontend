// Thin wrapper around fetch for the Spring Boot backend. Adds the JWT to every protected call.
const BASE = ((window.APP_CONFIG && window.APP_CONFIG.API_BASE_URL) || '').replace(/\/+$/, '');
const KEY = 'islot.session';

export const session = {
  get() { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } },
  set(v) { localStorage.setItem(KEY, JSON.stringify(v)); },
  clear() { localStorage.removeItem(KEY); },
};

export class ApiError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

async function request(method, path, body) {
  const s = session.get();
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (s && s.token) headers.Authorization = `Bearer ${s.token}`;

  let res;
  try {
    res = await fetch(BASE + path, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
  } catch {
    throw new ApiError(0, 'Cannot reach the server. Check that the backend is running and BACKEND_URL / CORS are set correctly.');
  }

  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { /* non-JSON body */ }

  if (!res.ok) {
    if (res.status === 401 && s && !path.startsWith('/api/auth/login') && !path.startsWith('/api/auth/register')) {
      session.clear();
      window.dispatchEvent(new Event('auth:expired'));
    }
    throw new ApiError(res.status, (data && data.message) || res.statusText || 'Request failed');
  }
  return data;
}

export const api = {
  login: (email, password) => request('POST', '/api/auth/login', { email, password }),
  register: (payload) => request('POST', '/api/auth/register', payload),

  // CANDIDATE
  availableSlots: () => request('GET', '/api/slots/available'),
  book: (slotId) => request('POST', '/api/bookings', { slotId }),
  myBookings: () => request('GET', '/api/bookings/my'),
  myActive: () => request('GET', '/api/bookings/my/active'),
  cancelBooking: (id) => request('DELETE', `/api/bookings/${encodeURIComponent(id)}`),

  // RECRUITER
  createSlot: (payload) => request('POST', '/api/slots', payload),
  mySlots: () => request('GET', '/api/slots/my'),
  updateSlot: (id, payload) => request('PUT', `/api/slots/${encodeURIComponent(id)}`, payload),
  deleteSlot: (id) => request('DELETE', `/api/slots/${encodeURIComponent(id)}`),
  allBookings: (status) => request('GET', '/api/bookings' + (status ? `?status=${encodeURIComponent(status)}` : '')),
};
