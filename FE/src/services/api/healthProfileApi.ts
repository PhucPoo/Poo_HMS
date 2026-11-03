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

export interface HealthConditionOption {
  id: number;
  name: string;
}

export interface HealthConditions {
  selectedAllergies: HealthConditionOption[];
  selectedDiseases: HealthConditionOption[];
  selectedAllergyIds: number[];
  selectedDiseaseIds: number[];
}

export interface HealthConditionsPayload {
  allergyIds: number[];
  diseaseIds: number[];
}

export const healthProfileApi = {
  getAll: () => apiClient.get('/health-profiles'),
  getById: (id: string) => apiClient.get(`/health-profiles/${id}`),
  getConditions: (userId: string) => apiClient.get(`/health-profiles/${userId}/conditions`),
  getAllergies: () => apiClient.get('/health-profiles/allergies'),
  getDiseases: () => apiClient.get('/health-profiles/diseases'),
  updateConditions: (userId: string, payload: HealthConditionsPayload) =>
    apiClient.put(`/health-profiles/${userId}/conditions`, payload),
  create: (userId: string, payload: HealthProfilePayload) =>
    apiClient.post(`/health-profiles/${userId}`, payload),
  update: (userId: string, payload: HealthProfilePayload) =>
    apiClient.put(`/health-profiles/${userId}`, payload),
};
