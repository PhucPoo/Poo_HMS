import React from 'react';
import { Link } from 'react-router-dom';
import AdminLayout from '@/layouts/AdminLayout';
import AdminTitleBar from '@/components/admin/AdminTitleBar';
import AdminMetricCards from '@/components/admin/AdminMetricCards';
import TopUsedFoodsWidget from '@/components/admin/TopUsedFoodsWidget';
import { ROUTES } from '@/constants/routes';
import '@/pages/admin/admin.css';

export const AdminDashboardPage: React.FC = () => {
  const handleExport = () => {
    alert('Tính năng xuất báo cáo hệ thống (.CSV / .PDF) đang được xử lý!');
  };

  const handleFilterDate = () => {
    alert('Bộ lọc thời gian: 30 ngày qua');
  };

  return (
    <AdminLayout>
      <div className="admin-page-content">
        {/* Title and Action Bar */}
        <AdminTitleBar
          title="Tổng quan hệ thống"
          subtitle="Theo dõi hoạt động và tăng trưởng của nền tảng ĂN KHỎE"
          onExportClick={handleExport}
          onFilterDateClick={handleFilterDate}
        />

        {/* 1. Thẻ thống kê từ API Backend */}
        <AdminMetricCards />

        {/* 2. Khu vực Widget chính: Món ăn được yêu thích nhất + Phím tắt quản trị */}
        <div className="admin-widgets-grid">
          {/* Món ăn được yêu thích nhất (Top 3 món ăn được sử dụng nhiều nhất) */}
          <TopUsedFoodsWidget />

          {/* Lối tắt quản lý hệ thống */}
          <div className="admin-widget-card">
            <div className="admin-widget-header">
              <div>
                <h3 className="admin-widget-title">Truy cập nhanh</h3>
                <p className="admin-widget-subtitle">
                  Các trang quản lý nghiệp vụ chính
                </p>
              </div>
            </div>

            <div className="admin-widget-body" style={{ gap: '0.75rem' }}>
              <Link
                to={ROUTES.admin.users}
                className="admin-nav-item"
                style={{
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  color: '#1e293b',
                  padding: '0.85rem 1rem',
                }}
              >
                <div className="admin-nav-item-left">
                  <span className="admin-metric-icon-wrap admin-metric-icon-users" style={{ width: 32, height: 32 }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                      <circle cx="9" cy="7" r="4" />
                      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                    </svg>
                  </span>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>Quản lý Người dùng</div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Phân quyền, khóa/mở khóa tài khoản</div>
                  </div>
                </div>
                <span>→</span>
              </Link>

              <Link
                to={ROUTES.admin.foods}
                className="admin-nav-item"
                style={{
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  color: '#1e293b',
                  padding: '0.85rem 1rem',
                }}
              >
                <div className="admin-nav-item-left">
                  <span className="admin-metric-icon-wrap admin-metric-icon-recipes" style={{ width: 32, height: 32 }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M18 2v6a3 3 0 0 1-3 3 3 3 0 0 1-3-3V2" />
                      <path d="M15 2v18" />
                      <path d="M6 2v8a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2V2" />
                      <path d="M8 12v8" />
                    </svg>
                  </span>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>Món ăn & Công thức</div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Thêm, sửa, định lượng dinh dưỡng</div>
                  </div>
                </div>
                <span>→</span>
              </Link>

              <Link
                to="/admin/meal-plans"
                className="admin-nav-item"
                style={{
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  color: '#1e293b',
                  padding: '0.85rem 1rem',
                }}
              >
                <div className="admin-nav-item-left">
                  <span className="admin-metric-icon-wrap admin-metric-icon-mealPlans" style={{ width: 32, height: 32 }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                      <line x1="16" y1="2" x2="16" y2="6" />
                      <line x1="8" y1="2" x2="8" y2="6" />
                      <line x1="3" y1="10" x2="21" y2="10" />
                    </svg>
                  </span>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>Quản lý Thực đơn</div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Kế hoạch bữa ăn, khẩu phần</div>
                  </div>
                </div>
                <span>→</span>
              </Link>

              <Link
                to={ROUTES.admin.exercises}
                className="admin-nav-item"
                style={{
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  color: '#1e293b',
                  padding: '0.85rem 1rem',
                }}
              >
                <div className="admin-nav-item-left">
                  <span
                    className="admin-metric-icon-wrap"
                    style={{ width: 32, height: 32, background: '#f0fdf4', color: '#15803d' }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M6.5 6.5h11v11h-11z" />
                      <path d="M4 9V5h4m8 0h4v4m0 6v4h-4m-8 0H4v-4" />
                      <path d="m9 12 2 2 4-4" />
                    </svg>
                  </span>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>Quản lý Bài tập</div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Thêm, sửa, ẩn và quản lý bài tập</div>
                  </div>
                </div>
                <span>→</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboardPage;
