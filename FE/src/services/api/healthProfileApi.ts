import apiClient from './apiClient';

export interface HealthProfilePayload {
  age?: number;
  gender?: string;
  height?: number;
  weight?: number;
  activityLevel?: string;
  dietaryConditions?: string[];
  avoidedIngredients?: string[];
  dietType?: string | null;
  foodPreferences?: string[];
}

export const healthProfileApi = {
  getAll: () => apiClient.get('/health-profiles'),
  getById: (id: string) => apiClient.get(`/health-profiles/${id}`),
  create: (userId: string, payload: HealthProfilePayload) =>
    apiClient.post(`/health-profiles/${userId}`, payload),
  update: (userId: string, payload: HealthProfilePayload) =>
    apiClient.put(`/health-profiles/${userId}`, payload),
};
