import apiClient from './apiClient';

export const progressApi = {
  getAll: () => apiClient.get('/progress'),
  getById: (id: string) => apiClient.get(`/progress/${id}`),
  create: (payload: unknown) => apiClient.post('/progress', payload),
};
