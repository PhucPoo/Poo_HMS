import React from 'react';
import AdminLayout from '@/layouts/AdminLayout';
import '@/pages/admin/admin.css';

export const AdminDashboardPage: React.FC = () => {
  return (
    <AdminLayout>
      <div className="admin-page-content">
        {/* Placeholder ready for Header, TitleBar, Metric Cards, Charts, Tables */}
      </div>
    </AdminLayout>
  );
};

export default AdminDashboardPage;
