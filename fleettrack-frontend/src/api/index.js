import axios from 'axios';

export const AUTH_KEY = 'fleettrack_auth';

const CATALOG_URL = import.meta.env.VITE_CATALOG_URL || 'http://localhost:8081';
const BOOKING_URL = import.meta.env.VITE_BOOKING_URL || 'http://localhost:8082';

export const catalogApi = axios.create({ baseURL: CATALOG_URL, timeout: 10000 });
export const bookingApi = axios.create({ baseURL: BOOKING_URL, timeout: 10000 });

function attachToken(config) {
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    if (raw) {
      const { token } = JSON.parse(raw);
      if (token) config.headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    /* ignore a corrupted value */
  }
  return config;
}

catalogApi.interceptors.request.use(attachToken);
bookingApi.interceptors.request.use(attachToken);

// An expired or invalid token on a protected call: clear it and send the user to log in again.
bookingApi.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || '';
    const isAuthCall = url.startsWith('/api/auth/');
    if (error.response?.status === 401 && !isAuthCall && localStorage.getItem(AUTH_KEY)) {
      localStorage.removeItem(AUTH_KEY);
      window.location.assign('/login');
    }
    return Promise.reject(error);
  }
);

export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (error?.response?.data?.message) return error.response.data.message;
  if (error?.code === 'ERR_NETWORK' || error?.code === 'ECONNABORTED') {
    return 'Cannot reach the server. Check that the backend services are running.';
  }
  return fallback;
}

export function getFieldErrors(error) {
  return error?.response?.data?.fieldErrors || {};
}

export const authApi = {
  login: (data) => bookingApi.post('/api/auth/login', data).then((r) => r.data),
  register: (data) => bookingApi.post('/api/auth/register', data).then((r) => r.data),
};

export const servicesApi = {
  search: (params) => catalogApi.get('/api/services/search', { params }).then((r) => r.data),
  list: (includeInactive = false) =>
    catalogApi.get('/api/services', { params: { includeInactive } }).then((r) => r.data),
  get: (id) => catalogApi.get(`/api/services/${id}`).then((r) => r.data),
  create: (data) => catalogApi.post('/api/services', data).then((r) => r.data),
  update: (id, data) => catalogApi.put(`/api/services/${id}`, data).then((r) => r.data),
  remove: (id) => catalogApi.delete(`/api/services/${id}`),
};

export const bookingsApi = {
  create: (data) => bookingApi.post('/api/bookings', data).then((r) => r.data),
  forUser: (userId) => bookingApi.get(`/api/bookings/user/${userId}`).then((r) => r.data),
  all: () => bookingApi.get('/api/bookings').then((r) => r.data),
  updateStatus: (id, status) =>
    bookingApi.put(`/api/bookings/${id}/status`, { status }).then((r) => r.data),
};
