export interface NotificationItem {
  notificationID: number;
  userID: number;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
  readAt?: string | null;
}

export interface NotificationResult {
  success: boolean;
  message: string;
  items?: NotificationItem[];
  data?: NotificationItem;
}
