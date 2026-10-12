import { ROUTES } from '@/constants/routes';

export type RouteConfig = {
  path: string;
  element: string;
  protected?: boolean;
  roles?: string[];
};

export const routeConfig: RouteConfig[] = [
  { path: ROUTES.login, element: 'LoginPage' },
  { path: ROUTES.register, element: 'RegisterPage' },
  { path: ROUTES.verifyEmail, element: 'VerifyEmailWaitingPage' },
  { path: ROUTES.dashboard, element: 'UserDashboardPage', protected: true },
  { path: ROUTES.admin.dashboard, element: 'AdminDashboardPage', protected: true, roles: ['Admin'] },
];
