import apiClient from './apiClient';

export const workoutApi = {
  getAll: () => apiClient.get('/workouts'),
  getById: (id: string) => apiClient.get(`/workouts/${id}`),
  create: (payload: unknown) => apiClient.post('/workouts', payload),
};
