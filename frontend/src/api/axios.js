import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor — attach JWT
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — handle 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ─── Auth ──────────────────────────────────────────────────────────────────────
export const authApi = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  me: () => api.get('/auth/me'),
};

// ─── Students ─────────────────────────────────────────────────────────────────
export const studentsApi = {
  getAll: (params) => api.get('/students', { params }),
  getById: (id) => api.get(`/students/${id}`),
  create: (data) => api.post('/students', data),
  update: (id, data) => api.put(`/students/${id}`, data),
  delete: (id) => api.delete(`/students/${id}`),
};

// ─── Companies ────────────────────────────────────────────────────────────────
export const companiesApi = {
  getAll: (params) => api.get('/companies', { params }),
  getById: (id) => api.get(`/companies/${id}`),
  create: (data) => api.post('/companies', data),
  update: (id, data) => api.put(`/companies/${id}`, data),
  delete: (id) => api.delete(`/companies/${id}`),
  getHiringStats: () => api.get('/companies/stats/hiring'),
};

// ─── Jobs ─────────────────────────────────────────────────────────────────────
export const jobsApi = {
  getAll: (params) => api.get('/jobs', { params }),
  getById: (id) => api.get(`/jobs/${id}`),
  create: (data) => api.post('/jobs', data),
  update: (id, data) => api.put(`/jobs/${id}`, data),
  delete: (id) => api.delete(`/jobs/${id}`),
};

// ─── Applications ─────────────────────────────────────────────────────────────
export const applicationsApi = {
  apply: (jobId) => api.post('/applications/apply', { job_id: jobId }),
  getAll: (params) => api.get('/applications', { params }),
  getMine: () => api.get('/applications/mine'),
  updateStatus: (id, status) => api.patch(`/applications/${id}/status`, { status }),
  getHistory: (id) => api.get(`/applications/${id}/history`),
};

// ─── Placements ───────────────────────────────────────────────────────────────
export const placementsApi = {
  getAll: (params) => api.get('/placements', { params }),
  getMine: () => api.get('/placements/mine'),
  getDashboardStats: () => api.get('/placements/dashboard/stats'),
  getTrend: () => api.get('/placements/trend'),
};

export default api;
