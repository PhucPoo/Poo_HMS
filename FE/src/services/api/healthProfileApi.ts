import apiClient from './apiClient';

export const healthProfileApi = {
  getAll: () => apiClient.get('/health-profiles'),
  getById: (id: string) => apiClient.get(`/health-profiles/${id}`),
  create: (payload: unknown) => apiClient.post('/health-profiles', payload),
  update: (id: string, payload: unknown) => apiClient.put(`/health-profiles/${id}`, payload),
};
