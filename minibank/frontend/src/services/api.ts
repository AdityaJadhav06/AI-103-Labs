import axios from 'axios';

const api = axios.create({
  baseURL: '/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Attach JWT Token & Tenant ID
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('minibank_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  const tenantId = localStorage.getItem('minibank_tenant_id') || '1';
  config.headers['x-tenant-id'] = tenantId;

  return config;
}, (error) => {
  return Promise.reject(error);
});

// Response Interceptor: Handle Token Expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear token if unauthorized, but don't redirect if already on auth
      if (!window.location.pathname.includes('/login')) {
        localStorage.removeItem('minibank_token');
        localStorage.removeItem('minibank_user');
      }
    }
    return Promise.reject(error);
  }
);

export default api;
