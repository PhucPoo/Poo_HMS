import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useNotifications } from '@/contexts/NotificationContext';
import { ROUTES } from '@/constants/routes';
import { userProfileApi } from '@/services/api/userApi';
import type { NotificationItem } from '@/types/notification';
import defaultAvatar from '../../../assets/images/avatar_basic.png';
import './Header.css';

export const Header: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const { notifications, notificationsError, markAsRead } = useNotifications();

  const location = useLocation();
  const navigate = useNavigate();

  const { user, isAuthenticated, logout, updateUser } = useAuth();

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    const handlePointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !headerRef.current?.contains(event.target)) {
        setMobileMenuOpen(false);
      }
    };
    const handleResize = () => {
      if (!window.matchMedia('(max-width: 900px)').matches) setMobileMenuOpen(false);
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('resize', handleResize);
    };
  }, [mobileMenuOpen]);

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

  const unreadNotifications = notifications.filter((notification) => !notification.isRead).length;

  const handleNotificationClick = async (notification: NotificationItem) => {
    await markAsRead(notification);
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
  const isNavActive = (path: string) =>
    path === ROUTES.dashboard ? isHomeActive : location.pathname.startsWith(path);

  return (
    <header className="site-header" ref={headerRef}>
      <div className="header-container">

        {/* Logo */}
        <Link
          to={ROUTES.dashboard}
          className="header-logo"
          aria-label="Ăn Khỏe Trang Chủ"
          onClick={() => setMobileMenuOpen(false)}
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
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`nav-link ${isNavActive(item.path) ? 'active' : ''}`}
            >
              {item.label}
            </Link>
          ))}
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
                onClick={() => {
                  setMobileMenuOpen(false);
                  setNotificationsOpen((open) => !open);
                }}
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
                onClick={() => {
                  setMobileMenuOpen(false);
                  setIsProfileMenuOpen((prev) => !prev);
                }}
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

          <button
            ref={menuButtonRef}
            type="button"
            className="mobile-menu-toggle"
            aria-label={mobileMenuOpen ? 'Đóng menu điều hướng' : 'Mở menu điều hướng'}
            aria-expanded={mobileMenuOpen}
            aria-controls="user-mobile-navigation"
            onClick={() => {
              setIsProfileMenuOpen(false);
              setNotificationsOpen(false);
              setMobileMenuOpen((open) => !open);
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              {mobileMenuOpen ? (
                <path d="M6 6l12 12M18 6 6 18" />
              ) : (
                <path d="M3 6h18M3 12h18M3 18h18" />
              )}
            </svg>
          </button>
        </div>
      </div>
      {mobileMenuOpen && (
        <nav className="mobile-nav-drawer" id="user-mobile-navigation" aria-label="Điều hướng trên điện thoại">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`mobile-nav-link ${isNavActive(item.path) ? 'active' : ''}`}
              aria-current={isNavActive(item.path) ? 'page' : undefined}
              onClick={() => setMobileMenuOpen(false)}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
};

export default Header;