import apiClient from './apiClient';

export const healthRecordApi = {
  getAll: () => apiClient.get('/health-records'),
  getById: (id: string) => apiClient.get(`/health-records/${id}`),
  create: (payload: unknown) => apiClient.post('/health-records', payload),
  update: (id: string, payload: unknown) => apiClient.put(`/health-records/${id}`, payload),
};
