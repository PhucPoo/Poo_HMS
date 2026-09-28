import type { ReactNode } from 'react';

interface AdminLayoutProps {
  children: ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  return (
    <div>
      <header>Admin Header</header>
      <aside>Admin Sidebar</aside>
      <main>{children}</main>
    </div>
  );
}
