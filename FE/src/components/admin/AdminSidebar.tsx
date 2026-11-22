import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { adminApi } from '@/services/api/adminApi';
import { exerciseApi } from '@/services/api/exerciseApi';
import defaultAvatar from '@/assets/images/avatar_basic.png';

export interface AdminSidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  isOpen = true,
  onClose,
}) => {
  const location = useLocation();
  const { user } = useAuth();
  const isDashboardActive =
    location.pathname === '/admin' || location.pathname === '/admin/dashboard';
  const [showUserMenu, setShowUserMenu] = useState(false);
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [metrics, setMetrics] = useState<{ users?: number; foods?: number; ingredients?: number; exercises?: number; mealPlans?: number; pendingMealPlans?: number }>({});

  useEffect(() => {
    adminApi
      .getIngredients()
      .then((res) => {
        if (res.data.success) {
          setMetrics((currentMetrics) => ({
            ...currentMetrics,
            ingredients: res.data.ingredientCatalog?.length ?? 0,
          }));
        }
      })
      .catch((err) => {
        console.error('Failed to load sidebar ingredient count:', err);
      });

    adminApi
      .getDashboardMetrics()
      .then((res) => {
        const dashboardMetrics = res.data.metrics;
        if (res.data.success && dashboardMetrics) {
          setMetrics((currentMetrics) => ({
            ...currentMetrics,
            users: dashboardMetrics.totalUsers,
            foods: dashboardMetrics.totalFoods,
            mealPlans: dashboardMetrics.totalMealPlans,
          }));
        }
      })
      .catch((err) => {
        console.error('Failed to load sidebar metrics:', err);
      });

    adminApi
      .getMealPlans({ status: 'Pending' })
      .then((res) => {
        if (res.data.success) {
          setMetrics((currentMetrics) => ({
            ...currentMetrics,
            pendingMealPlans: res.data.items?.length ?? 0,
          }));
        }
      })
      .catch((err) => {
        console.error('Failed to load pending meal plan count:', err);
      });

    exerciseApi
      .getAll()
      .then((res) => {
        setMetrics((currentMetrics) => ({
          ...currentMetrics,
          exercises: res.data.length,
        }));
      })
      .catch((err) => {
        console.error('Failed to load sidebar exercise count:', err);
      });
  }, [location.pathname]);
  const handleLogout = () => {
    logout();
    setShowUserMenu(false);
    navigate('/login');
  };

  return (
    <aside
      id="admin-sidebar"
      className={`admin-sidebar ${isOpen ? 'open' : 'closed'}`}
      aria-label="Admin Navigation"
    >
      <div className="admin-sidebar-top">
        {/* Logo */}
        <div className="admin-sidebar-brand">
          <Link to="/admin" className="admin-sidebar-logo" onClick={onClose}>
            <div className="admin-sidebar-logo-badge">
              <svg
                width="18"
                height="18"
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
            <span className="admin-sidebar-logo-text">ĂN KHỎE</span>
          </Link>
          <button
            id="admin-sidebar-close"
            type="button"
            className="admin-sidebar-close"
            aria-label="Đóng menu điều hướng"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        {/* Navigation Sections */}
        {/* 1. TỔNG QUAN */}
        <div className="admin-nav-group">
          <span className="admin-nav-label">TỔNG QUAN</span>
          <ul className="admin-nav-list">
            <li>
              <Link
                to="/admin"
                className={`admin-nav-item ${isDashboardActive ? 'active' : ''}`}
                onClick={onClose}
              >
                <div className="admin-nav-item-left">
                  <span className="admin-nav-icon">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="3" y="3" width="7" height="7" rx="1.5" />
                      <rect x="14" y="3" width="7" height="7" rx="1.5" />
                      <rect x="14" y="14" width="7" height="7" rx="1.5" />
                      <rect x="3" y="14" width="7" height="7" rx="1.5" />
                    </svg>
                  </span>
                  <span>Bảng điều khiển</span>
                </div>
              </Link>
            </li>
          </ul>
        </div>

        {/* 2. QUẢN LÝ */}
        <div className="admin-nav-group">
          <span className="admin-nav-label">QUẢN LÝ</span>
          <ul className="admin-nav-list">
            <li>
              <Link
                to="/admin/users"
                className={`admin-nav-item ${location.pathname === '/admin/users' ? 'active' : ''}`}
                onClick={onClose}
              >
                <div className="admin-nav-item-left">
                  <span className="admin-nav-icon">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                      <circle cx="9" cy="7" r="4" />
                      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                    </svg>
                  </span>
                  <span>Người dùng</span>
                </div>
                {metrics.users !== undefined && (
                  <span className="admin-nav-badge">{metrics.users}</span>
                )}
              </Link>
            </li>

            <li>
              <Link
                to="/admin/foods"
                className={`admin-nav-item ${location.pathname === '/admin/foods' ? 'active' : ''}`}
                onClick={onClose}
              >
                <div className="admin-nav-item-left">
                  <span className="admin-nav-icon">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M18 2v6a3 3 0 0 1-3 3 3 3 0 0 1-3-3V2" />
                      <path d="M15 2v18" />
                      <path d="M6 2v8a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2V2" />
                      <path d="M8 12v8" />
                    </svg>
                  </span>
                  <span>Món ăn</span>
                </div>
                {metrics.foods !== undefined && (
                  <span className="admin-nav-badge">{metrics.foods}</span>
                )}
              </Link>
            </li>

            <li>
              <Link
                to="/admin/ingredients"
                className={`admin-nav-item ${location.pathname === '/admin/ingredients' ? 'active' : ''}`}
                onClick={onClose}
              >
                <div className="admin-nav-item-left">
                  <span className="admin-nav-icon">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
                      <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
                    </svg>
                  </span>
                  <span>Nguyên liệu</span>
                </div>
                {metrics.ingredients !== undefined && (
                  <span className="admin-nav-badge">{metrics.ingredients}</span>
                )}
              </Link>
            </li>

            <li>
              <Link
                to="/admin/food-categories"
                className={`admin-nav-item ${location.pathname === '/admin/food-categories' ? 'active' : ''}`}
                onClick={onClose}
              >
                <div className="admin-nav-item-left">
                  <span className="admin-nav-icon">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M4 5h16M4 12h16M4 19h16" />
                      <circle cx="7" cy="5" r="1" fill="currentColor" />
                      <circle cx="12" cy="12" r="1" fill="currentColor" />
                      <circle cx="17" cy="19" r="1" fill="currentColor" />
                    </svg>
                  </span>
                  <span>Danh mục bữa ăn</span>
                </div>
              </Link>
            </li>

            <li>
              <Link
                to="/admin/exercises"
                className={`admin-nav-item ${location.pathname === '/admin/exercises' ? 'active' : ''}`}
                onClick={onClose}
              >
                <div className="admin-nav-item-left">
                  <span className="admin-nav-icon">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M6.5 6.5h11v11h-11z" />
                      <path d="M4 9V5h4m8 0h4v4m0 6v4h-4m-8 0H4v-4" />
                      <path d="m9 12 2 2 4-4" />
                    </svg>
                  </span>
                  <span>Bài tập</span>
                </div>
                {metrics.exercises !== undefined && (
                  <span className="admin-nav-badge">{metrics.exercises}</span>
                )}
              </Link>
            </li>

            <li>
              <Link
                to="/admin/meal-plans"
                className={`admin-nav-item ${location.pathname === '/admin/meal-plans' ? 'active' : ''}`}
                onClick={onClose}
              >
                <div className="admin-nav-item-left">
                  <span className="admin-nav-icon">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                      <line x1="16" y1="2" x2="16" y2="6" />
                      <line x1="8" y1="2" x2="8" y2="6" />
                      <line x1="3" y1="10" x2="21" y2="10" />
                    </svg>
                  </span>
                  <span>Thực đơn</span>
                </div>
                {metrics.mealPlans !== undefined && (
                  <span className="admin-nav-badge">
                    {metrics.mealPlans}
                  </span>
                )}
              </Link>
            </li>

            <li>
              <Link
                to="/admin/meal-plan-approvals"
                className={`admin-nav-item ${location.pathname === '/admin/meal-plan-approvals' ? 'active' : ''}`}
                onClick={onClose}
              >
                <div className="admin-nav-item-left">
                  <span className="admin-nav-icon">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M9 12l2 2 4-4" />
                      <circle cx="12" cy="12" r="10" />
                    </svg>
                  </span>
                  <span>Duyệt thực đơn</span>
                </div>
                {metrics.pendingMealPlans !== undefined && (
                  <span className="admin-nav-badge" aria-label={`${metrics.pendingMealPlans} thực đơn chờ duyệt`}>
                    {metrics.pendingMealPlans}
                  </span>
                )}
              </Link>
            </li>

            <li>
              <Link
                to="/admin/health-conditions"
                className={`admin-nav-item ${location.pathname === '/admin/health-conditions' ? 'active' : ''}`}
                onClick={onClose}
              >
                <div className="admin-nav-item-left">
                  <span className="admin-nav-icon">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M12 3v18M3 12h18" />
                      <rect x="4" y="4" width="16" height="16" rx="4" />
                    </svg>
                  </span>
                  <span>Bệnh lý & dị ứng</span>
                </div>
              </Link>
            </li>
          </ul>
        </div>

      </div>

      {/* User Card Bottom */}
      <div className="admin-sidebar-footer">
        <button
          type="button"
          className="admin-user-card"
          title="Thông tin quản trị viên"
          aria-expanded={showUserMenu}
          aria-haspopup="menu"
          onClick={() => setShowUserMenu((isOpen) => !isOpen)}
        >
          <div className="admin-user-info">
            <div className="admin-user-avatar">
              <img
                src={user?.avatar || defaultAvatar}
                alt={user?.fullName || 'Admin'} />
            </div>
            <div className="admin-user-meta">
              <span className="admin-user-name">{user?.fullName || 'Admin'}</span>
              <span className="admin-user-role">{user?.role || 'Admin'}</span>
            </div>
          </div>
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#7ba38c"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{
              transform: showUserMenu ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 0.2s ease',
            }}
          >
            <polyline points="7 15 12 20 17 15" />
            <polyline points="7 9 12 4 17 9" />
          </svg>
        </button>
        {showUserMenu && (
          <div className="admin-user-dropdown" role="menu">
            <Link
              to="/admin/profile"
              className="admin-user-menu-item"
              role="menuitem"
              onClick={() => {
                setShowUserMenu(false);
                onClose?.();
              }}
            >
              Hồ sơ cá nhân
            </Link>
            <button
              type="button"
              className="admin-user-menu-item"
              role="menuitem"
              onClick={handleLogout}
            >
              Đăng xuất
            </button>
          </div>
        )}
      </div>
    </aside>
  );
};

export default AdminSidebar;
