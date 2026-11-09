import apiClient from './apiClient';
import type { NotificationResult } from '@/types/notification';

export const notificationApi = {
  getAll: (signal?: AbortSignal) => apiClient.get<NotificationResult>('/notifications', { signal }),
  markAsRead: (id: number) => apiClient.patch<NotificationResult>(`/notifications/${id}/read`),
};
