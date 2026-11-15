import React, { useEffect, useRef, useState, type ReactNode } from 'react';
import AdminSidebar from '@/components/admin/AdminSidebar';
import AdminHeader from '@/components/admin/AdminHeader';
import '@/pages/admin/admin.css';

export interface AdminLayoutProps {
  children?: ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  const closeSidebar = () => {
    setSidebarOpen(false);
    if (window.matchMedia('(max-width: 1024px)').matches) {
      menuButtonRef.current?.focus();
    }
  };

  useEffect(() => {
    if (!sidebarOpen) return;

    document.getElementById('admin-sidebar-close')?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSidebarOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    const handleResize = () => {
      if (!window.matchMedia('(max-width: 1024px)').matches) setSidebarOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, [sidebarOpen]);

  return (
    <div className="admin-layout">
      {/* Sidebar */}
      <AdminSidebar
        isOpen={sidebarOpen}
        onClose={closeSidebar}
      />
      {sidebarOpen && (
        <button
          type="button"
          className="admin-sidebar-backdrop"
          aria-label="Đóng menu điều hướng"
          tabIndex={-1}
          onClick={closeSidebar}
        />
      )}

      {/* Main Content Area */}
      <div className="admin-main-wrapper">
        <AdminHeader
          onToggleSidebar={() => setSidebarOpen((open) => !open)}
          sidebarOpen={sidebarOpen}
          menuButtonRef={menuButtonRef}
        />
        {children}
      </div>
    </div>
  );
};

export default AdminLayout;
