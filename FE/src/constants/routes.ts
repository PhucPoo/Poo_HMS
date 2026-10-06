export const ROUTES = {
  home: '/',
  login: '/auth/login',
  register: '/auth/register',
  forgotPassword: '/auth/forgot-password',
  dashboard: '/dashboard',
  profile: '/profile',
  health: '/health',
  foods: '/foods',
  mealPlans: '/meal-plans',
  workouts: '/workouts',
  notifications: '/notifications',
  admin: {
    dashboard: '/admin',
    users: '/admin/users',
    foods: '/admin/foods',
    reports: '/admin/reports',
  },
} as const;
