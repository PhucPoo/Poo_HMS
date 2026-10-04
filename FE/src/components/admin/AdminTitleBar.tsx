import React from 'react';

export interface AdminTitleBarProps {
  title?: string;
  subtitle?: string;
  onFilterDateClick?: () => void;
  onExportClick?: () => void;
}

export const AdminTitleBar: React.FC<AdminTitleBarProps> = ({
  title = 'Tổng quan hệ thống',
  subtitle = 'Theo dõi hoạt động và tăng trưởng của nền tảng ĂN KHỎE',
  onFilterDateClick,
  onExportClick,
}) => {
  return (
    <div className="admin-title-bar">
      <div className="admin-title-group">
        <h1 className="admin-page-title">{title}</h1>
        <p className="admin-page-subtitle">{subtitle}</p>
      </div>

      <div className="admin-action-group">
        {/* Date Filter Button */}
        <button
          type="button"
          className="admin-btn-date-filter"
          onClick={onFilterDateClick}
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
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
          <span>30 ngày qua</span>
        </button>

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
