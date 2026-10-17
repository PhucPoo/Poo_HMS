import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import AuthHero from './components/AuthHero';

import AuthHeader from './components/AuthHeader';

import LoginForm, {
  type LoginFormData,
  type LoginFormErrors,
} from './components/LoginForm';

import './auth.css';
import { API_ENDPOINTS } from '@/constants/api';
import { ROUTES } from '@/constants/routes';
import { useAuth } from '@/hooks/useAuth';
import apiClient from '@/services/api/apiClient';
import { healthProfileApi } from '@/services/api/healthProfileApi';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, setHealthProfileComplete } = useAuth();

  const initialAlert = (location.state as { alertMessage?: string } | null)?.alertMessage;

  const [formData, setFormData] = useState<LoginFormData>({
    email: '',
    password: '',
    rememberMe: false,
  });

  const [errors, setErrors] = useState<LoginFormErrors>({});
  const [generalError, setGeneralError] = useState<string | undefined>(undefined);
  const [successMessage, setSuccessMessage] = useState<string | undefined>(initialAlert);
  const [loading, setLoading] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Handle input change
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));

    if (generalError) setGeneralError(undefined);
    if (successMessage) setSuccessMessage(undefined);

    // Clear field error when user starts typing
    if (errors[name as keyof LoginFormErrors]) {
      setErrors((prev) => ({
        ...prev,
        [name]: undefined,
      }));
    }
  };

  // Handle login
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});
    setGeneralError(undefined);
    try {
      const response = await apiClient.post(
        API_ENDPOINTS.auth.login,
        {
          email: formData.email.trim(),
          password: formData.password,
        },
      );

      const result = response.data?.data ?? response.data;
      const token = result.token;
      const user = {
        id: String(result.userID),
        email: result.email,
        fullName: result.fullName,
        role: result.role,
        avatar: result.avatarUrl ?? undefined,
      };
      if (!token) {
        throw new Error('Không nhận được access token từ máy chủ.');
      }
      login(token, user);

      if (user.role === 'Admin') {
        navigate('/admin');
      } else {
        try {
          const healthResponse = await healthProfileApi.getById(user.id);
          const healthProfile = healthResponse.data?.data;
          const profileComplete =
            Number(healthProfile?.height) > 0 &&
            Number(healthProfile?.weight) > 0;

          setHealthProfileComplete(profileComplete);
          navigate(profileComplete ? '/dashboard' : ROUTES.health, { replace: true });
        } catch (healthError) {
          const status =
            typeof healthError === 'object' &&
            healthError !== null &&
            'response' in healthError &&
            typeof healthError.response === 'object' &&
            healthError.response !== null &&
            'status' in healthError.response
              ? healthError.response.status
              : undefined;

          if (status !== 404) {
            console.error('Failed to check health profile after login:', healthError);
          }

          setHealthProfileComplete(false);
          navigate(ROUTES.health, { replace: true });
        }
      }
    } catch (error: any) {
      console.error('Login error:', error);
      const message =
        error.response?.data?.message ||
        error.response?.data?.error ||
        'Email hoặc mật khẩu không chính xác. Vui lòng thử lại.';

      setGeneralError(message);
    } finally {
      setLoading(false);
    }
  };

  // Handle Google / Apple login
  const handleSocialLogin = (
    provider: 'google' | 'apple'
  ) => {
    alert(
      `Đăng nhập nhanh với ${
        provider === 'google' ? 'Google' : 'Apple'
      } đang được phát triển.`
    );
  };

  return (
    <div className="auth-page-container">

      {/* 1. Login Hero Section */}
      <AuthHero />

      {/* 2. Right Content Pane */}
      <main className="auth-content-pane">

        {/* 3. Login Header */}
        <AuthHeader
          badgeText="CHÀO MỪNG BẠN TRỞ LẠI"
          loginPromptText="Chưa có tài khoản?"
          loginLinkText="Đăng ký ngay"
          loginPath={ROUTES.register}
        />

        {/* 4. Login Form */}
        <LoginForm
          formData={formData}
          errors={errors}
          generalError={generalError}
          successMessage={successMessage}
          loading={loading}
          disabled={loading || submitSuccess}
          onChange={handleInputChange}
          onSubmit={handleSubmit}
          onGoogleClick={() => handleSocialLogin('google')}
          onAppleClick={() => handleSocialLogin('apple')}
        />

        {/* Footer */}
        <footer
          style={{
            textAlign: 'center',
            fontSize: '0.75rem',
            color: '#94a3b8',
            marginTop: '1.75rem',
          }}
        >
          © {new Date().getFullYear()} ĂN KHỎE - Đồng hành cùng sức khỏe Việt
        </footer>

      </main>
    </div>
  );
};

export default LoginPage;
