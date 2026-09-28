import type { ReactNode } from 'react';

interface UserLayoutProps {
  children: ReactNode;
}

export default function UserLayout({ children }: UserLayoutProps) {
  return (
    <div>
      <header>User Header</header>
      <aside>User Sidebar</aside>
      <main>{children}</main>
    </div>
  );
}
