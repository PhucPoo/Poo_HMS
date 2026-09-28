import apiClient from './apiClient';

export const authApi = {
  login: (payload: unknown) => apiClient.post('/auth/login', payload),
  register: (payload: unknown) => apiClient.post('/auth/register', payload),
  refreshToken: () => apiClient.post('/auth/refresh'),
};
