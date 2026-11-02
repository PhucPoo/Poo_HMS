import React from 'react';

export interface AdminTitleBarProps {
  title?: string;
  subtitle?: string;
}

export const AdminTitleBar: React.FC<AdminTitleBarProps> = ({
  title = 'Tổng quan hệ thống',
  subtitle = 'Theo dõi hoạt động và tăng trưởng của nền tảng ĂN KHỎE',
}) => {
  return (
    <div className="admin-title-bar">
      <div className="admin-title-group">
        <h1 className="admin-page-title">{title}</h1>
        <p className="admin-page-subtitle">{subtitle}</p>
      </div>

    </div>
  );
};

export default AdminTitleBar;
