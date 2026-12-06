import axios from 'axios';

function resolveApiBaseUrl() {
  const raw = (import.meta.env.VITE_API_URL || '/api').trim();
  const normalized = raw.replace(/\/+$/, '') || '/api';

  if (/^https?:\/\//i.test(normalized)) {
    try {
      const parsed = new URL(normalized);
      const path = parsed.pathname.replace(/\/+$/, '');
      if (!path.endsWith('/api')) {
        parsed.pathname = `${path}/api`;
      }
      return parsed.toString().replace(/\/+$/, '');
    } catch {
      return normalized;
    }
  }

  return normalized;
}

const API_BASE_URL = resolveApiBaseUrl();

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('solar_portal_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isNetworkError = !error.response && error.message === 'Network Error';
    const message = isNetworkError
      ? 'Cannot reach the backend server (port 5000). Please run "npm run dev" or "npm run dev:backend" in VS Code.'
      : error.response?.data?.message ||
        error.message ||
        'Unable to connect to server. Please try again.';
    return Promise.reject({ ...error, friendlyMessage: message });
  }
);

export function getDocumentStreamUrl(docId) {
  const token = localStorage.getItem('solar_portal_token') || '';
  return `${API_BASE_URL}/applications/documents/${docId}?token=${encodeURIComponent(token)}`;
}

export default api;
