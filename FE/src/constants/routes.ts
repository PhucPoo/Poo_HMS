export const ROUTES = {
  home: '/',
  login: '/login',
  register: '/register',
  forgotPassword: '/forgot-password',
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
