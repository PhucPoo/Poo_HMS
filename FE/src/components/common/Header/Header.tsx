import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import defaultAvatar from '../../../assets/images/avatar_basic.png';
import './Header.css';

export const Header: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { user, isAuthenticated } = useAuth();

  const navItems = [
    { label: 'Trang chủ', path: '/' },
    { label: 'Thực đơn', path: '/foods' },
    { label: 'Dinh dưỡng', path: '/nutrition' },
    { label: 'Tiến độ', path: '/progress' },
    { label: 'Cộng đồng', path: '/community' },
  ];

  const isHomeActive = location.pathname === '/' || location.pathname === '/dashboard';

  return (
    <header className="site-header">
      <div className="header-container">
        {/* Logo */}
        <Link to="/" className="header-logo" aria-label="Ăn Khỏe Trang Chủ">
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
              item.path === '/' ? isHomeActive : location.pathname.startsWith(item.path);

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
          {/* Notification Button */}
          <button
            type="button"
            className="notification-btn"
            aria-label="Thông báo"
            title="Thông báo"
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
            
              <span className="notification-dot" />
          </button>

          {/* User Profile */}
          {isAuthenticated && user ? (
            <div
              className="user-profile-badge"
              title="Tài khoản cá nhân"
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
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#6b7280"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ marginLeft: 2 }}
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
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
          <button
            type="button"
            className="mobile-menu-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="4" y1="12" x2="20" y2="12" />
                <line x1="4" y1="6" x2="20" y2="6" />
                <line x1="4" y1="18" x2="20" y2="18" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileMenuOpen && (
        <div className="mobile-nav-drawer">
          {navItems.map((item) => {
            const isActive =
              item.path === '/' ? isHomeActive : location.pathname.startsWith(item.path);

            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`mobile-nav-link ${isActive ? 'active' : ''}`}
              >
                <span>{item.label}</span>
                {isActive && (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                )}
              </Link>
            );
          })}
        </div>
      )}
    </header>
  );
};

export default Header;
