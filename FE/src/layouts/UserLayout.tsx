import React, { type ReactNode } from 'react';
import Header from '@/components/common/Header/Header';
import Footer from '@/components/common/Footer/Footer';

interface UserLayoutProps {
  children?: ReactNode;
}

export const UserLayout: React.FC<UserLayoutProps> = ({ children }) => {
  return (
    <div className="user-layout" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Header />
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>{children}</main>
      <Footer />
    </div>
  );
};

export default UserLayout;
