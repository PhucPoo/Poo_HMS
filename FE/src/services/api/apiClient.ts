import axios from 'axios';
import { API_BASE_URL } from '@/constants/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('poo_hms_token');

  if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
    config.headers.setContentType('multipart/form-data');
  }

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('poo_hms_token');
      sessionStorage.removeItem('auth_user');
      window.location.href = '/login';
    }

    return Promise.reject(error);
  },
);

export default apiClient;
