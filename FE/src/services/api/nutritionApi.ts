import apiClient from './apiClient';

export interface NutritionNeedsDto {
  calories: number;
  proteinGrams: number;
  carbGrams: number;
  fatGrams: number;
}

export interface NutritionResultDto {
  success: boolean;
  message: string;
  dailyNeeds: NutritionNeedsDto | null;
}

export const nutritionApi = {
  getDailyNeeds: (userId: number) =>
    apiClient.get<NutritionResultDto>(`/nutrition/daily-needs/${userId}`),
};
