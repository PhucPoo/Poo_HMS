import apiClient from './apiClient';
import type {
  CreateMealPlanPayload,
  MealPlanItemPayload,
  MealPlanResultDto,
} from '@/types/mealPlan';

export const mealPlanApi = {
  getById: (id: number) => apiClient.get<MealPlanResultDto>(`/meal-plans/${id}`),
  getByWeek: (userId: number, weekStart: string) =>
    apiClient.get<MealPlanResultDto>(`/meal-plans/user/${userId}/week`, {
      params: { weekStart },
    }),
  getScoreForDate: (userId: number, date: string) =>
    apiClient.get<MealPlanResultDto>(`/meal-plans/user/${userId}/date/${date}/score`),
  previewScore: (userId: number, payload: CreateMealPlanPayload) =>
    apiClient.post<MealPlanResultDto>(`/meal-plans/user/${userId}/score-preview`, payload),
  getTargetCalories: (userId: number, date: string) =>
    apiClient.get<MealPlanResultDto>(`/meal-plans/user/${userId}/date/${date}/target-calories`),
  getPersonalizedRecommendations: (userId: number, planDate: string) =>
    apiClient.get<MealPlanResultDto>(`/meal-plans/user/${userId}/recommendations`, {
      params: { planDate },
    }),
  getWeeklyRecommendations: (userId: number, weekStart: string) =>
    apiClient.get<MealPlanResultDto>(`/meal-plans/user/${userId}/weekly-recommendations`, {
      params: { weekStart },
    }),
  saveWeeklyRecommendations: (userId: number, weekStart: string, plans: CreateMealPlanPayload[]) =>
    apiClient.post<MealPlanResultDto>(`/meal-plans/user/${userId}/weekly-recommendations`, {
      weekStart,
      plans,
    }),
  getFoodWarnings: (userId: number, foodId: number) =>
    apiClient.get<MealPlanResultDto>(`/meal-plans/user/${userId}/foods/${foodId}/warnings`),
  createForUser: (userId: number, payload: CreateMealPlanPayload) =>
    apiClient.post<MealPlanResultDto>(`/meal-plans/user/${userId}`, payload),
  submitForReview: (userId: number, mealPlanId: number, payload: CreateMealPlanPayload) =>
    apiClient.put<MealPlanResultDto>(`/meal-plans/user/${userId}/${mealPlanId}/submit`, payload),
  generatePersonalized: (userId: number, planDate: string) =>
    apiClient.post<MealPlanResultDto>(`/meal-plans/user/${userId}/generate`, null, {
      params: { planDate },
    }),
  addFood: (mealPlanId: number, payload: MealPlanItemPayload) =>
    apiClient.post<MealPlanResultDto>(`/meal-plans/${mealPlanId}/items`, payload),
  deletePlan: (mealPlanId: number) =>
    apiClient.delete<MealPlanResultDto>(`/meal-plans/${mealPlanId}`),
  removeFood: (mealPlanDetailId: number) =>
    apiClient.delete<MealPlanResultDto>(`/meal-plans/items/${mealPlanDetailId}`),
};
