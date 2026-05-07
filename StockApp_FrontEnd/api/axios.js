import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:8081/api',
});

// Attach JWT token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 globally
API.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url    = error.config?.url || '';
    const isAuthEndpoint =
      url.includes('/auth/login') ||
      url.includes('/auth/verify-otp') ||
      url.includes('/auth/request-otp') ||
      url.includes('/auth/register');

    const isOnLoginPage = window.location.pathname === '/login';

    if (status === 401 && !isAuthEndpoint && !isOnLoginPage) {
      // Session expired — clear and redirect
      localStorage.clear();
      window.location.href = '/login';
    }

    // For auth endpoints — just reject so the component handles the error
    return Promise.reject(error);
  }
);

export default API;