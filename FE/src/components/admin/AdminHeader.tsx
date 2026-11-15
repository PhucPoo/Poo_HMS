import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotifications } from '@/contexts/NotificationContext';
import { ROUTES } from '@/constants/routes';
import type { NotificationItem } from '@/types/notification';

export interface AdminHeaderProps {
  onToggleSidebar?: () => void;
  sidebarOpen?: boolean;
  menuButtonRef?: React.RefObject<HTMLButtonElement>;
  searchValue?: string;
  onSearchChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const AdminHeader: React.FC<AdminHeaderProps> = ({
  onToggleSidebar,
  sidebarOpen = false,
  menuButtonRef,
  searchValue = '',
  onSearchChange,
}) => {
  const navigate = useNavigate();
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const { notifications, notificationsError, markAsRead } = useNotifications();

  const unreadNotifications = notifications.filter((notification) => !notification.isRead).length;

  const handleNotificationClick = async (notification: NotificationItem) => {
    if (await markAsRead(notification)) {
      if (notification.type === 'MealPlanPending') {
        setNotificationsOpen(false);
        navigate(ROUTES.admin.mealPlanApprovals);
      }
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
            ref={menuButtonRef}
            onClick={onToggleSidebar}
            aria-label={sidebarOpen ? 'Đóng menu điều hướng' : 'Mở menu điều hướng'}
            aria-expanded={sidebarOpen}
            aria-controls="admin-sidebar"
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
