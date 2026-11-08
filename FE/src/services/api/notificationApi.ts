import apiClient from './apiClient';
import type { NotificationResult } from '@/types/notification';

export const notificationApi = {
  getAll: () => apiClient.get<NotificationResult>('/notifications'),
  markAsRead: (id: number) => apiClient.patch<NotificationResult>(`/notifications/${id}/read`),
};
