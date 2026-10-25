import apiClient from './apiClient';

export const userApi = {
  getAll: () => apiClient.get('/users'),
  getById: (id: string) => apiClient.get(`/user/${id}`),
  update: (id: string, payload: unknown) => apiClient.put(`/user/${id}`, payload),
  remove: (id: string) => apiClient.delete(`/user/${id}`),
};
export const userProfileApi = {
  getProfile: (id: string) => apiClient.get(`/user/${id}/profile`),
  updateProfile: (id: string, payload: unknown) => apiClient.put(`/user/${id}/profile`, payload),
  changePassword: (id: string, payload: { currentPassword: string; newPassword: string }) =>
    apiClient.patch(`/user/${id}/password`, payload),
};
