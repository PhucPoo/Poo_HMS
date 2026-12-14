import apiClient from './apiClient';
import {
  AdminDashboardResponse,
  AdminUserResultDto,
  AdminFoodResultDto,
  AdminMealPlanResultDto,
} from '@/types/admin';

export type HealthConditionCatalogType = 'allergies' | 'diseases';

export interface AdminHealthConditionItem {
  id: number;
  name: string;
  description?: string | null;
}

export interface AdminHealthConditionResponse {
  success: boolean;
  message: string;
  items?: AdminHealthConditionItem[];
  item?: AdminHealthConditionItem;
}

export interface AdminHealthConditionPayload {
  name: string;
  description?: string;
}

export const adminApi = {
  // Dashboard
  getDashboardMetrics: () =>
    apiClient.get<AdminDashboardResponse>('/admin/dashboard/metrics'),
  getTopUsedFoods: (count: number = 3) =>
    apiClient.get<AdminDashboardResponse>(`/admin/dashboard/top-foods?count=${count}`),

  // Users
  getUsers: (params?: { keyword?: string; roleId?: number; status?: string; isEmailVerified?: boolean }) =>
    apiClient.get<AdminUserResultDto>('/admin/users', { params }),
  getUserDetail: (userId: number) =>
    apiClient.get<AdminUserResultDto>(`/admin/users/${userId}`),
  lockUser: (userId: number) =>
    apiClient.patch<AdminUserResultDto>(`/admin/users/${userId}/lock`),
  unlockUser: (userId: number) =>
    apiClient.patch<AdminUserResultDto>(`/admin/users/${userId}/unlock`),
  deactivateUser: (userId: number) =>
    apiClient.patch<AdminUserResultDto>(`/admin/users/${userId}/deactivate`),
  deleteUser: (userId: number) =>
    apiClient.delete<AdminUserResultDto>(`/admin/users/${userId}`),
  changeUserRole: (userId: number, roleId: number) =>
    apiClient.patch<AdminUserResultDto>(`/admin/users/${userId}/role`, { roleID: roleId }),
  getUserActivities: (userId: number) =>
    apiClient.get<AdminUserResultDto>(`/admin/users/${userId}/activities`),

  // Health condition catalogs
  getHealthConditionCatalog: (catalogType: HealthConditionCatalogType) =>
    apiClient.get<AdminHealthConditionResponse>(`/admin/health-conditions/${catalogType}`),
  createHealthCondition: (
    catalogType: HealthConditionCatalogType,
    payload: AdminHealthConditionPayload,
  ) => apiClient.post<AdminHealthConditionResponse>(`/admin/health-conditions/${catalogType}`, payload),
  updateHealthCondition: (
    catalogType: HealthConditionCatalogType,
    id: number,
    payload: AdminHealthConditionPayload,
  ) => apiClient.put<AdminHealthConditionResponse>(`/admin/health-conditions/${catalogType}/${id}`, payload),
  deleteHealthCondition: (catalogType: HealthConditionCatalogType, id: number) =>
    apiClient.delete<AdminHealthConditionResponse>(`/admin/health-conditions/${catalogType}/${id}`),

  // Foods
  getFoods: (params?: {
    keyword?: string;
    categoryId?: number;
    isActive?: boolean;
    page?: number;
    pageSize?: number;
  }) =>
    apiClient.get<AdminFoodResultDto>('/admin/foods', { params }),
  getFoodById: (foodId: number) =>
    apiClient.get<AdminFoodResultDto>(`/admin/foods/${foodId}`),
  getIngredients: () =>
    apiClient.get<AdminFoodResultDto>('/admin/foods/ingredients'),
  createIngredient: (payload: {
    ingredientName: string;
    caloriesPer100g: number;
  }) => apiClient.post<AdminFoodResultDto>('/admin/foods/ingredients', payload),
  updateIngredient: (ingredientId: number, payload: {
    ingredientName: string;
    caloriesPer100g: number;
  }) => apiClient.put<AdminFoodResultDto>(`/admin/foods/ingredients/${ingredientId}`, payload),
  deleteIngredient: (ingredientId: number) =>
    apiClient.delete<AdminFoodResultDto>(`/admin/foods/ingredients/${ingredientId}`),
  backfillFoodIngredients: () =>
    apiClient.post<AdminFoodResultDto>('/admin/foods/backfill-ingredients'),
  createFood: (payload: unknown) =>
    apiClient.post<AdminFoodResultDto>('/admin/foods', payload),
  updateFood: (foodId: number, payload: unknown) =>
    apiClient.put<AdminFoodResultDto>(`/admin/foods/${foodId}`, payload),
  deleteFood: (foodId: number) =>
    apiClient.delete<AdminFoodResultDto>(`/admin/foods/${foodId}`),
  toggleFoodStatus: (foodId: number, isActive: boolean) =>
    apiClient.patch<AdminFoodResultDto>(`/admin/foods/${foodId}/status`, { isActive }),
  getCategories: () =>
    apiClient.get<AdminFoodResultDto>('/admin/foods/categories'),
  createCategory: (payload: { categoryName: string; description?: string }) =>
    apiClient.post<AdminFoodResultDto>('/admin/foods/categories', payload),
  updateCategory: (categoryId: number, payload: { categoryName: string; description?: string }) =>
    apiClient.put<AdminFoodResultDto>(`/admin/foods/categories/${categoryId}`, payload),
  deleteCategory: (categoryId: number) =>
    apiClient.delete<AdminFoodResultDto>(`/admin/foods/categories/${categoryId}`),

  // Meal Plans
  getMealPlans: (params?: { keyword?: string; status?: string }) =>
    apiClient.get<AdminMealPlanResultDto>('/admin/meal-plans', { params }),
  cleanupPendingMealPlanDuplicates: () =>
    apiClient.post<AdminMealPlanResultDto>('/admin/meal-plans/cleanup-pending-duplicates'),
  getMealPlanDetail: (mealPlanId: number) =>
    apiClient.get<AdminMealPlanResultDto>(`/admin/meal-plans/${mealPlanId}`),
  deleteMealPlan: (mealPlanId: number) =>
    apiClient.delete<AdminMealPlanResultDto>(`/admin/meal-plans/${mealPlanId}`),
  approveMealPlan: (mealPlanId: number) =>
    apiClient.patch<AdminMealPlanResultDto>(`/admin/meal-plans/${mealPlanId}/approve`),
  rejectMealPlan: (mealPlanId: number, reason: string) =>
    apiClient.patch<AdminMealPlanResultDto>(`/admin/meal-plans/${mealPlanId}/reject`, { reason }),
  createMealPlan: (userId: number, payload: unknown) =>
    apiClient.post<AdminMealPlanResultDto>(`/admin/meal-plans/user/${userId}`, payload),
  updateMealPlan: (mealPlanId: number, payload: unknown) =>
    apiClient.put<AdminMealPlanResultDto>(`/admin/meal-plans/${mealPlanId}`, payload),
};

export default adminApi;
