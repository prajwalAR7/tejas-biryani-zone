import axios from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('tbz_auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const serverMessage =
      error?.response?.data?.message ||
      error?.response?.data?.error ||
      error?.message ||
      'Network error while communicating with Tejas Biryani Zone backend';
    const normalizedError = new Error(serverMessage);
    normalizedError.status = error?.response?.status || 0;
    normalizedError.details = error?.response?.data?.details || null;
    normalizedError.isNetworkError = !error?.response;
    return Promise.reject(normalizedError);
  }
);

export default apiClient;
