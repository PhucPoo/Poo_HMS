import type { AxiosResponse } from 'axios';
import apiClient from './apiClient';
import type { FoodResultDto } from '@/types/mealPlan';

type FoodListResponse = AxiosResponse<FoodResultDto>;

const FOOD_CACHE_TTL_MS = 2 * 60 * 1000;
let foodListCache: { response: FoodListResponse; fetchedAt: number } | null = null;
let foodListRequest: Promise<FoodListResponse> | null = null;
const foodDetailCache = new Map<string, FoodListResponse>();
const foodDetailRequests = new Map<string, Promise<FoodListResponse>>();
const detailFetchedAt = new Map<string, number>();

const clearFoodCache = () => {
  foodListCache = null;
  foodDetailCache.clear();
  detailFetchedAt.clear();
};

export const foodApi = {
  getAll: (params?: { page?: number; pageSize?: number }): Promise<FoodListResponse> => {
    if (params) return apiClient.get<FoodResultDto>('/foods', { params });
    if (foodListCache && Date.now() - foodListCache.fetchedAt < FOOD_CACHE_TTL_MS) {
      return Promise.resolve(foodListCache.response);
    }
    if (!foodListRequest) {
      foodListRequest = apiClient.get<FoodResultDto>('/foods')
        .then((response) => {
          if (response.data.success) foodListCache = { response, fetchedAt: Date.now() };
          return response;
        })
        .finally(() => {
          foodListRequest = null;
        });
    }
    return foodListRequest;
  },
  // Dữ liệu đã tải trước đó (kể cả cũ) để hiển thị ngay trong lúc làm mới.
  peekAll: () => foodListCache?.response.data.foods ?? null,
  getById: (id: string): Promise<FoodListResponse> => {
    const cached = foodDetailCache.get(id);
    if (cached && Date.now() - detailFetchedAt.get(id)! < FOOD_CACHE_TTL_MS) {
      return Promise.resolve(cached);
    }
    let request = foodDetailRequests.get(id);
    if (!request) {
      request = apiClient.get<FoodResultDto>(`/foods/${id}`)
        .then((response) => {
          if (response.data.success) {
            foodDetailCache.set(id, response);
            detailFetchedAt.set(id, Date.now());
          }
          return response;
        })
        .finally(() => {
          foodDetailRequests.delete(id);
        });
      foodDetailRequests.set(id, request);
    }
    return request;
  },
  create: (payload: unknown) => apiClient.post('/foods', payload).finally(clearFoodCache),
  update: (id: string, payload: unknown) =>
    apiClient.put(`/foods/${id}`, payload).finally(clearFoodCache),
  getRecommended: (userId: number) =>
    apiClient.get<FoodResultDto>(`/foods/recommended/${userId}`),
  getFavorites: (userId: number) =>
    apiClient.get<FoodResultDto>(`/foods/favorites/${userId}`),
  addFavorite: (userId: number, foodId: number) =>
    apiClient.post<FoodResultDto>(`/foods/${foodId}/favorites/${userId}`),
  removeFavorite: (userId: number, foodId: number) =>
    apiClient.delete<FoodResultDto>(`/foods/${foodId}/favorites/${userId}`),
};
