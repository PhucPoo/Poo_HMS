import apiClient from './apiClient';

export const exerciseApi = {
  getAll: () => apiClient.get('/exercises'),
  getById: (id: string) => apiClient.get(`/exercises/${id}`),
  create: (payload: unknown) => apiClient.post('/exercises', payload),
};
