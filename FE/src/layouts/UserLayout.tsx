import React, { type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import Header from '@/components/common/Header/Header';
import Footer from '@/components/common/Footer/Footer';
import AIChatWidget from '@/components/common/AIChatWidget';

interface UserLayoutProps {
  children?: ReactNode;
}

export const UserLayout: React.FC<UserLayoutProps> = ({ children }) => {
  const { pathname } = useLocation();
  const isCommunityPage = pathname === '/community';

  return (
    <div
      className={`user-layout${isCommunityPage ? ' community-layout' : ''}`}
      style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}
    >
      <Header />
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>{children}</main>
      <Footer />
      <AIChatWidget />
    </div>
  );
};

export default UserLayout;
