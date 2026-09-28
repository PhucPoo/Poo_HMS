import apiClient from './apiClient';

export const recommendationApi = {
  getAll: () => apiClient.get('/recommendations'),
  getById: (id: string) => apiClient.get(`/recommendations/${id}`),
};
