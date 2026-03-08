import axios from 'axios';
import Cookies from 'js-cookie';

// All API calls go to this base URL
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// ─── Request Interceptor ───────────────────────────────────────────────────────
// Runs BEFORE every request is sent
// Automatically attaches the JWT token so you don't have to do it manually
api.interceptors.request.use((config) => {
  const token = Cookies.get('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ─── Response Interceptor ─────────────────────────────────────────────────────
// Runs AFTER every response comes back
// If the server says 401 (not logged in), clear cookies and go to login page
api.interceptors.response.use(
  (response) => response, // success — just return it as-is
  (error) => {
    if (error.response?.status === 401) {
      Cookies.remove('token');
      Cookies.remove('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;