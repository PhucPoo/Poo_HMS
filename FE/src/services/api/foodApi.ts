import apiClient from './apiClient';
import type { FoodResultDto } from '@/types/mealPlan';

export const foodApi = {
  getAll: (params?: { page?: number; pageSize?: number }) =>
    apiClient.get<FoodResultDto>('/foods', { params }),
  getById: (id: string) => apiClient.get<FoodResultDto>(`/foods/${id}`),
  create: (payload: unknown) => apiClient.post('/foods', payload),
  update: (id: string, payload: unknown) => apiClient.put(`/foods/${id}`, payload),
  getRecommended: (userId: number) =>
    apiClient.get<FoodResultDto>(`/foods/recommended/${userId}`),
  getFavorites: (userId: number) =>
    apiClient.get<FoodResultDto>(`/foods/favorites/${userId}`),
  addFavorite: (userId: number, foodId: number) =>
    apiClient.post<FoodResultDto>(`/foods/${foodId}/favorites/${userId}`),
  removeFavorite: (userId: number, foodId: number) =>
    apiClient.delete<FoodResultDto>(`/foods/${foodId}/favorites/${userId}`),
};
