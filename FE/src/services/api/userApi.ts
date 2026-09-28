import apiClient from './apiClient';

export const userApi = {
  getAll: () => apiClient.get('/users'),
  getById: (id: string) => apiClient.get(`/users/${id}`),
  update: (id: string, payload: unknown) => apiClient.put(`/users/${id}`, payload),
  remove: (id: string) => apiClient.delete(`/users/${id}`),
};
