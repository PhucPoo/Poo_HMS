import apiClient from './apiClient';
import { API_ENDPOINTS } from '@/constants/api';

export const authApi = {
  login: (payload: unknown) => apiClient.post(API_ENDPOINTS.auth.login, payload),
  register: (payload: { fullName: string; email: string; password?: string; phone?: string }) =>
    apiClient.post(API_ENDPOINTS.auth.register, payload),
  verifyEmail: (payload: { email: string; otpCode: string }) =>
    apiClient.post(API_ENDPOINTS.auth.verifyEmail, payload),
  resendOtp: (payload: { email: string }) =>
    apiClient.post(API_ENDPOINTS.auth.resendOtp, payload),
  forgotPassword: (payload: { email: string }) =>
    apiClient.post(API_ENDPOINTS.auth.forgotPassword, payload),
  verifyPasswordResetOtp: (payload: { email: string; otpCode: string }) =>
    apiClient.post(API_ENDPOINTS.auth.verifyResetPasswordOtp, payload),
  resetPassword: (payload: { email: string; otpCode: string; newPassword: string }) =>
    apiClient.post(API_ENDPOINTS.auth.resetPassword, payload),
  refreshToken: () => apiClient.post(API_ENDPOINTS.auth.refresh),
};
