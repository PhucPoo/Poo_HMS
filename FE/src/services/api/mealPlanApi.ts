import apiClient from './apiClient';

export const mealPlanApi = {
  getAll: () => apiClient.get('/meal-plans'),
  getById: (id: string) => apiClient.get(`/meal-plans/${id}`),
  create: (payload: unknown) => apiClient.post('/meal-plans', payload),
};
