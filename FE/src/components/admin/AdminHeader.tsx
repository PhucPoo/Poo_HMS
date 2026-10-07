import React from 'react';

export interface AdminHeaderProps {
  onToggleSidebar?: () => void;
  searchValue?: string;
  onSearchChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const AdminHeader: React.FC<AdminHeaderProps> = ({
  onToggleSidebar,
  searchValue = '',
  onSearchChange,
}) => {
  return (
    <header className="admin-header">
      <div className="admin-header-container">
        {/* Left Search Bar */}
        <div className="admin-search-wrap">
          <span className="admin-search-icon">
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
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </span>
          <input
            type="text"
            className="admin-search-input"
            placeholder="Tìm người dùng, công thức..."
            value={searchValue}
            onChange={onSearchChange}
          />
          <span className="admin-search-kbd">⌘ K</span>
        </div>

        {/* Right Area: Notifications & Date */}
        <div className="admin-header-right">
          <button
            type="button"
            className="admin-header-notif-btn"
            aria-label="Thông báo hệ thống"
            title="Thông báo"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
              <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
            </svg>
            <span className="admin-notif-dot" />
          </button>

          <span className="admin-header-date">{new Date().toLocaleDateString('vi-VN', {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
          })}</span>

          {/* Mobile menu toggle */}
          <button
            type="button"
            className="admin-mobile-toggle-btn"
            onClick={onToggleSidebar}
            aria-label="Toggle Sidebar"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
};

export default AdminHeader;
