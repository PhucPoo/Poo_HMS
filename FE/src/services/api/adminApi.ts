import apiClient from './apiClient';

export const adminApi = {
  getDashboardSummary: () => apiClient.get('/admin/dashboard'),
  getUsers: () => apiClient.get('/admin/users'),
  getReports: () => apiClient.get('/admin/reports'),
};
