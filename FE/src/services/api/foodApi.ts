import apiClient from './apiClient';
import type { FoodResultDto } from '@/types/mealPlan';

export const foodApi = {
  getAll: () => apiClient.get('/foods'),
  getById: (id: string) => apiClient.get(`/foods/${id}`),
  create: (payload: unknown) => apiClient.post('/foods', payload),
  update: (id: string, payload: unknown) => apiClient.put(`/foods/${id}`, payload),
  getRecommended: (userId: number) =>
    apiClient.get<FoodResultDto>(`/foods/recommended/${userId}`),
};
