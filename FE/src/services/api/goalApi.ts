import apiClient from './apiClient';

export interface GoalOption {
  goalID: number;
  goalName: string;
  description: string | null;
}

export interface UserGoal {
  userGoalID: number;
  goalID: number;
  goalName: string;
  targetWeightKg: number | null;
  targetCalories: number | null;
  proteinPercent: number | null;
  carbPercent: number | null;
  fatPercent: number | null;
  startDate: string;
}

export interface GoalOptionsResponse {
  success: boolean;
  message: string;
  items: GoalOption[] | null;
}

export interface UserGoalResponse {
  success: boolean;
  message: string;
  data: UserGoal | null;
}

export const goalApi = {
  getAll: () => apiClient.get('/Goal'),
  getById: (id: string) => apiClient.get(`/Goal/${id}`),
  create: (payload: unknown) => apiClient.post('/Goal', payload),
  update: (id: string, payload: unknown) => apiClient.put(`/Goal/${id}`, payload),
  getOptions: () => apiClient.get<GoalOptionsResponse>('/Goal/options'),
  getUserGoal: (userId: string) => apiClient.get<UserGoalResponse>(`/Goal/user/${userId}`),
  saveUserGoal: (userId: string, payload: {
    goalID: number;
    targetWeightKg: number | null;
  }) =>
    apiClient.put<UserGoalResponse>(`/Goal/user/${userId}`, payload),
};
