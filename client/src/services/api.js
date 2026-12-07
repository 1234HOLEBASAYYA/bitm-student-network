import axios from 'axios';

const resolveUrls = () => {
  const rawEnvUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
  if (rawEnvUrl) {
    if (rawEnvUrl.endsWith('/api')) {
      return {
        apiBaseUrl: rawEnvUrl,
        serverBaseUrl: rawEnvUrl.slice(0, -4)
      };
    }
    return {
      apiBaseUrl: `${rawEnvUrl}/api`,
      serverBaseUrl: rawEnvUrl
    };
  }

  // Local development fallback when VITE_API_URL is omitted
  if (import.meta.env.DEV || (typeof window !== 'undefined' && ['localhost', '127.0.0.1'].includes(window.location.hostname))) {
    return {
      apiBaseUrl: 'http://localhost:5000/api',
      serverBaseUrl: 'http://localhost:5000'
    };
  }

  // Same-origin fallback if reverse-proxied in production
  if (typeof window !== 'undefined') {
    return {
      apiBaseUrl: `${window.location.origin}/api`,
      serverBaseUrl: window.location.origin
    };
  }

  return {
    apiBaseUrl: '/api',
    serverBaseUrl: ''
  };
};

const { apiBaseUrl: API_BASE_URL, serverBaseUrl: SERVER_BASE_URL } = resolveUrls();

/**
 * Resolves relative `/uploads/...` media paths to the backend server origin
 * while permitting safe http(s) or image data URLs.
 */
const resolveMediaUrl = (url) => {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('data:image/')) {
    return trimmed;
  }
  if (trimmed.startsWith('/uploads')) {
    return `${SERVER_BASE_URL}${trimmed}`;
  }
  if (trimmed.startsWith('uploads/')) {
    return `${SERVER_BASE_URL}/${trimmed}`;
  }
  return '';
};

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor to add JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('bitm_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for session expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear token if expired or invalid
      if (window.location.pathname !== '/login' && window.location.pathname !== '/register') {
        localStorage.removeItem('bitm_token');
        localStorage.removeItem('bitm_user');
      }
    }
    return Promise.reject(error);
  }
);

export default api;
export { API_BASE_URL, SERVER_BASE_URL, resolveMediaUrl };
