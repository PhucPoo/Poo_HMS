export const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'https://localhost:7249/api';

export const API_ENDPOINTS = {
  auth: {
    login: '/auth/login',
    register: '/auth/register',
    verifyEmail: '/auth/verify-email',
    resendOtp: '/auth/resend-otp',
    forgotPassword: '/auth/forgot-password',
    verifyResetPasswordOtp: '/auth/verify-reset-password-otp',
    resetPassword: '/auth/reset-password',
    changePassword: '/auth/change-password',
    refresh: '/auth/refresh',
  },
  users: '/users',
  healthProfiles: '/health-profiles',
  healthRecords: '/health-records',
  goals: '/goals',
  foods: '/foods',
  nutrition: '/nutrition',
  exercises: '/exercises',
  workouts: '/workouts',
  mealPlans: '/meal-plans',
  recommendations: '/recommendations',
  notifications: '/notifications',
  admin: '/admin',
} as const;
