import apiClient from './apiClient';

export const nutritionApi = {
  getSummary: () => apiClient.get('/nutrition/summary'),
  getByDate: (date: string) => apiClient.get(`/nutrition/date/${date}`),
};
