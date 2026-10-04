import React from 'react';
import AdminLayout from '@/layouts/AdminLayout';
import AdminTitleBar from '@/components/admin/AdminTitleBar';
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

        {/* Placeholder ready for Metrics, Charts, and Tables */}
      </div>
    </AdminLayout>
  );
};

export default AdminDashboardPage;
