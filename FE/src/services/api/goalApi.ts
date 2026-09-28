import apiClient from './apiClient';

export const goalApi = {
  getAll: () => apiClient.get('/goals'),
  getById: (id: string) => apiClient.get(`/goals/${id}`),
  create: (payload: unknown) => apiClient.post('/goals', payload),
  update: (id: string, payload: unknown) => apiClient.put(`/goals/${id}`, payload),
};
