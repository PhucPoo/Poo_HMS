import React from 'react';

export interface AdminTitleBarProps {
  title?: string;
  subtitle?: string;
  onExportClick?: () => void;
}

export const AdminTitleBar: React.FC<AdminTitleBarProps> = ({
  title = 'Tổng quan hệ thống',
  subtitle = 'Theo dõi hoạt động và tăng trưởng của nền tảng ĂN KHỎE',
  onExportClick,
}) => {
  return (
    <div className="admin-title-bar">
      <div className="admin-title-group">
        <h1 className="admin-page-title">{title}</h1>
        <p className="admin-page-subtitle">{subtitle}</p>
      </div>

      <div className="admin-action-group">
        {/* Export Button */}
        <button
          type="button"
          className="admin-btn-export"
          onClick={onExportClick}
        >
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
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          <span>Xuất báo cáo</span>
        </button>
      </div>
    </div>
  );
};

export default AdminTitleBar;
