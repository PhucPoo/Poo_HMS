import React, { useEffect, useState } from 'react';
import { isAxiosError } from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { ROUTES } from '@/constants/routes';
import { notificationApi } from '@/services/api/notificationApi';
import type { NotificationItem } from '@/types/notification';

export interface AdminHeaderProps {
  onToggleSidebar?: () => void;
  searchValue?: string;
  onSearchChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const AdminHeader: React.FC<AdminHeaderProps> = ({
  onToggleSidebar,
  searchValue = '',
  onSearchChange,
}) => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notificationsError, setNotificationsError] = useState<string | null>(null);
  const isAdmin = isAuthenticated && user?.role.toLocaleLowerCase() === 'admin';

  useEffect(() => {
    if (!isAdmin || !user) {
      setNotifications([]);
      return;
    }

    let active = true;
    const loadNotifications = async () => {
      try {
        const response = await notificationApi.getAll();
        if (!response.data.success) {
          throw new Error(response.data.message || 'Không thể tải thông báo.');
        }
        if (active) {
          setNotifications(response.data.items ?? []);
          setNotificationsError(null);
        }
      } catch (error) {
        console.error('Failed to load Admin notifications:', error);
        if (active) {
          setNotificationsError(
            isAxiosError<{ message?: string }>(error)
              ? error.response?.data?.message || error.message
              : error instanceof Error ? error.message : 'Không thể tải thông báo.',
          );
        }
      }
    };

    void loadNotifications();
    const intervalId = window.setInterval(() => void loadNotifications(), 30_000);
    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, [isAdmin, user]);

  const unreadNotifications = notifications.filter((notification) => !notification.isRead).length;

  const handleNotificationClick = async (notification: NotificationItem) => {
    try {
      if (!notification.isRead) {
        const response = await notificationApi.markAsRead(notification.notificationID);
        if (!response.data.success) {
          throw new Error(response.data.message || 'Không thể đánh dấu thông báo đã đọc.');
        }
        const readAt = response.data.data?.readAt ?? new Date().toISOString();
        setNotifications((current) => current.map((item) =>
          item.notificationID === notification.notificationID
            ? { ...item, isRead: true, readAt }
            : item,
        ));
      }
      if (notification.type === 'MealPlanPending') {
        setNotificationsOpen(false);
        navigate(ROUTES.admin.mealPlanApprovals);
      }
    } catch (error) {
      console.error('Failed to mark Admin notification as read:', error);
      setNotificationsError(
        isAxiosError<{ message?: string }>(error)
          ? error.response?.data?.message || error.message
          : error instanceof Error ? error.message : 'Không thể đánh dấu thông báo đã đọc.',
      );
    }
  };

  return (
    <header className="admin-header">
      <div className="admin-header-container">
        {/* Left Search Bar */}
        <div className="admin-search-wrap">
          <span className="admin-search-icon">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </span>
          <input
            type="text"
            className="admin-search-input"
            placeholder="Tìm người dùng, công thức..."
            value={searchValue}
            onChange={onSearchChange}
          />
          <span className="admin-search-kbd">⌘ K</span>
        </div>

        {/* Right Area: Notifications & Date */}
        <div className="admin-header-right">
          <div className="admin-notification-control">
            <button
              type="button"
              className="admin-header-notif-btn"
              aria-label={`Thông báo${unreadNotifications ? `, ${unreadNotifications} chưa đọc` : ''}`}
              title="Thông báo"
              aria-expanded={notificationsOpen}
              aria-haspopup="dialog"
              onClick={() => setNotificationsOpen((open) => !open)}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
                <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
              </svg>
              {unreadNotifications > 0 && <span className="admin-notif-dot" />}
            </button>
            {notificationsOpen && (
              <section className="admin-notification-panel" role="dialog" aria-label="Danh sách thông báo">
                <div className="admin-notification-panel-heading">
                  <strong>Thông báo</strong>
                  <button type="button" onClick={() => setNotificationsOpen(false)} aria-label="Đóng thông báo">×</button>
                </div>
                {notificationsError ? (
                  <p className="admin-notification-state is-error" role="alert">{notificationsError}</p>
                ) : notifications.length === 0 ? (
                  <p className="admin-notification-state">Bạn chưa có thông báo nào.</p>
                ) : (
                  <ul className="admin-notification-list">
                    {notifications.map((notification) => (
                      <li key={notification.notificationID}>
                        <button
                          type="button"
                          className={`admin-notification-item${notification.isRead ? ' is-read' : ' is-unread'}`}
                          onClick={() => void handleNotificationClick(notification)}
                        >
                          <strong>{notification.title}</strong>
                          <span>{notification.message}</span>
                          <time dateTime={notification.createdAt}>
                            {new Date(notification.createdAt).toLocaleString('vi-VN')}
                          </time>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            )}
          </div>

          <span className="admin-header-date">{new Date().toLocaleDateString('vi-VN', {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
          })}</span>

          {/* Mobile menu toggle */}
          <button
            type="button"
            className="admin-mobile-toggle-btn"
            onClick={onToggleSidebar}
            aria-label="Toggle Sidebar"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
};

export default AdminHeader;
