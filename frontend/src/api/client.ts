import axios from 'axios';

// All requests go through this single axios instance so the JWT is attached
// automatically (SRS 2.5: Bearer JWT in Authorization header).
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('stazy_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// If the token expires/is invalid, bounce the user back to login.
api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('stazy_token');
      localStorage.removeItem('stazy_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  },
);

export default api;
