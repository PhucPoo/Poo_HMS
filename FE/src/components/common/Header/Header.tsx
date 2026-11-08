import React, { useEffect, useState } from 'react';
import { isAxiosError } from 'axios';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { ROUTES } from '@/constants/routes';
import { notificationApi } from '@/services/api/notificationApi';
import { userProfileApi } from '@/services/api/userApi';
import type { NotificationItem } from '@/types/notification';
import defaultAvatar from '../../../assets/images/avatar_basic.png';
import './Header.css';

function getNotificationError(error: unknown, fallback = 'Không thể tải thông báo.') {
  if (isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message || error.message || fallback;
  }
  return error instanceof Error ? error.message : fallback;
}

export const Header: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notificationsError, setNotificationsError] = useState<string | null>(null);

  const location = useLocation();
  const navigate = useNavigate();

  const { user, isAuthenticated, logout, updateUser } = useAuth();

  useEffect(() => {
    if (!isAuthenticated || !user || user.avatar || !/^\d+$/.test(user.id)) return;

    let active = true;
    const loadAvatar = async () => {
      try {
        const response = await userProfileApi.getProfile(user.id);
        if (!response.data?.success) {
          throw new Error(response.data?.message || 'Không thể tải ảnh đại diện.');
        }

        const avatar = response.data?.data?.avatar;
        if (active && typeof avatar === 'string' && avatar.length > 0) {
          updateUser({ avatar });
        }
      } catch (error) {
        console.error('Failed to load user avatar for the header:', error);
      }
    };

    void loadAvatar();
    return () => {
      active = false;
    };
  }, [isAuthenticated, user, updateUser]);

  useEffect(() => {
    if (!isAuthenticated || !user) {
      setNotifications([]);
      return;
    }

    let active = true;
    const loadNotifications = async () => {
      try {
        const response = await notificationApi.getAll();
        if (!response.data.success) throw new Error(response.data.message || 'Không thể tải thông báo.');
        if (active) {
          setNotifications(response.data.items ?? []);
          setNotificationsError(null);
        }
      } catch (error) {
        console.error('Failed to load notifications:', error);
        if (active) {
          setNotificationsError(getNotificationError(error));
        }
      }
    };

    void loadNotifications();
    const intervalId = window.setInterval(() => void loadNotifications(), 30_000);
    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, [isAuthenticated, user]);

  const unreadNotifications = notifications.filter((notification) => !notification.isRead).length;

  const handleNotificationClick = async (notification: NotificationItem) => {
    if (notification.isRead) return;
    try {
      const response = await notificationApi.markAsRead(notification.notificationID);
      if (!response.data.success) throw new Error(response.data.message || 'Không thể đánh dấu thông báo đã đọc.');
      const readAt = response.data.data?.readAt ?? new Date().toISOString();
      setNotifications((current) => current.map((item) =>
        item.notificationID === notification.notificationID
          ? { ...item, isRead: true, readAt }
          : item,
      ));
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
      setNotificationsError(getNotificationError(error, 'Không thể đánh dấu thông báo đã đọc.'));
    }
  };

  const navItems = [
    { label: 'Trang chủ', path: ROUTES.dashboard },
    { label: 'Thực đơn', path: '/meal-plans' },
    { label: 'Dinh dưỡng', path: '/nutrition' },
    { label: 'Bài tập', path: ROUTES.workouts },
    { label: 'Cộng đồng', path: ROUTES.community },
  ];

  const isHomeActive =
    location.pathname === ROUTES.home || location.pathname === ROUTES.dashboard;

  return (
    <header className="site-header">
      <div className="header-container">

        {/* Logo */}
        <Link
          to={ROUTES.dashboard}
          className="header-logo"
          aria-label="Ăn Khỏe Trang Chủ"
        >
          <div className="logo-badge">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
              <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
            </svg>
          </div>

          <span className="logo-text">ĂN KHỎE</span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="header-nav" aria-label="Main Navigation">
          {navItems.map((item) => {
            const isActive =
              item.path === ROUTES.dashboard
                ? isHomeActive
                : location.pathname.startsWith(item.path);

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`nav-link ${isActive ? 'active' : ''}`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="header-actions">

          {isAuthenticated && user && (
            <div className="notification-control">
              <button
                type="button"
                className="notification-btn"
                aria-label={`Thông báo${unreadNotifications ? `, ${unreadNotifications} chưa đọc` : ''}`}
                title="Thông báo"
                aria-expanded={notificationsOpen}
                aria-haspopup="dialog"
                onClick={() => setNotificationsOpen((open) => !open)}
              >
                <svg
                  width="19"
                  height="19"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
                  <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
                </svg>
                {unreadNotifications > 0 && <span className="notification-dot" />}
              </button>
              {notificationsOpen && (
                <section className="notification-panel" role="dialog" aria-label="Danh sách thông báo">
                  <div className="notification-panel-heading">
                    <strong>Thông báo</strong>
                    <button type="button" onClick={() => setNotificationsOpen(false)} aria-label="Đóng thông báo">×</button>
                  </div>
                  {notificationsError ? (
                    <p className="notification-panel-state is-error" role="alert">{notificationsError}</p>
                  ) : notifications.length === 0 ? (
                    <p className="notification-panel-state">Bạn chưa có thông báo nào.</p>
                  ) : (
                    <ul className="notification-list">
                      {notifications.map((notification) => (
                        <li key={notification.notificationID}>
                          <button
                            type="button"
                            className={`notification-item${notification.isRead ? ' is-read' : ' is-unread'}`}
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
                  {unreadNotifications > 0 && (
                    <small className="notification-panel-footnote">
                      Thông báo sẽ tự xóa sau một ngày kể từ khi được đọc.
                    </small>
                  )}
                </section>
              )}
            </div>
          )}

          {/* User Profile */}
          {isAuthenticated && user ? (
            <div className="user-profile-container">

              {/* Avatar + User Info + Arrow */}
              <button
                type="button"
                className="user-profile-badge"
                title="Tài khoản cá nhân"
                onClick={() =>
                  setIsProfileMenuOpen((prev) => !prev)
                }
              >
                <div className="user-avatar-wrap">
                  <img
                    src={user.avatar || defaultAvatar}
                    alt={user.fullName}
                    className="user-avatar-img"
                  />
                </div>

                <div className="user-info">
                  <span className="user-name">
                    {user.fullName}
                  </span>

                  <span className="user-role">
                    {user.role}
                  </span>
                </div>

                <svg
                  className={`profile-arrow ${
                    isProfileMenuOpen ? 'open' : ''
                  }`}
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#6b7280"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>

              {/* Dropdown Menu */}
              {isProfileMenuOpen && (
                <div className="profile-dropdown-menu">

                  <button
                    type="button"
                    className="profile-dropdown-item"
                    onClick={() => {
                      setIsProfileMenuOpen(false);
                      navigate('/profile');
                    }}
                  >
                    <span className="dropdown-icon">👤</span>
                    <span>Hồ sơ cá nhân</span>
                  </button>

                  <div className="dropdown-divider" />

                  <button
                    type="button"
                    className="profile-dropdown-item logout"
                    onClick={() => {
                      setIsProfileMenuOpen(false);
                      logout();
                      navigate('/login', { replace: true });
                    }}
                  >
                    <span className="dropdown-icon">🚪</span>
                    <span>Đăng xuất</span>
                  </button>

                </div>
              )}
            </div>
          ) : (
            <Link
              to="/auth/login"
              className="login-button"
            >
              Đăng nhập
            </Link>
          )}

          {/* Mobile Menu Toggle */}
          {/* Giữ nguyên phần này nếu sau này làm responsive */}
        </div>
      </div>
    </header>
  );
};

export default Header;