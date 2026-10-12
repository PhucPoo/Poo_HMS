import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import AuthHero from './components/AuthHero';
import AuthHeader from './components/AuthHeader';
import RegisterForm, {
  type RegisterFormData,
  type RegisterFormErrors,
} from './components/RegisterForm';
import { authApi } from '@/services/api/authApi';
import { ROUTES } from '@/constants/routes';
import './auth.css';

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Notification passed via React Router state (e.g., from 60s timeout in verify-email)
  const initialAlert = (location.state as { alertMessage?: string } | null)?.alertMessage;

  const [formData, setFormData] = useState<RegisterFormData>({
    lastName: '',
    firstName: '',
    email: '',
    password: '',
    agreeTerms: false,
  });

  const [errors, setErrors] = useState<RegisterFormErrors>({});
  const [generalError, setGeneralError] = useState<string | undefined>(initialAlert);
  const [loading, setLoading] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));

    if (generalError) {
      setGeneralError(undefined);
    }

    // Clear single field error on change
    if (errors[name as keyof RegisterFormErrors]) {
      setErrors((prev) => ({
        ...prev,
        [name]: undefined,
      }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: RegisterFormErrors = {};
    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Vui lòng nhập họ.';
    }
    if (!formData.firstName.trim()) {
      newErrors.firstName = 'Vui lòng nhập tên.';
    }
    if (!formData.email.trim()) {
      newErrors.email = 'Vui lòng nhập email.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      newErrors.email = 'Email không đúng định dạng.';
    }
    if (!formData.password) {
      newErrors.password = 'Vui lòng nhập mật khẩu.';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Mật khẩu phải có ít nhất 6 ký tự.';
    }
    if (!formData.agreeTerms) {
      newErrors.agreeTerms = 'Bạn cần đồng ý với Điều khoản và Chính sách.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError(undefined);

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      const fullName = `${formData.lastName.trim()} ${formData.firstName.trim()}`.trim();
      const email = formData.email.trim();

      const response = await authApi.register({
        fullName,
        email,
        password: formData.password,
      });

      console.log('Register response:', response.data);
      setSubmitSuccess(true);

      // Chuyển sang trang chờ xác thực email, truyền email qua router state
      navigate(ROUTES.verifyEmail, {
        state: { email },
        replace: true,
      });
    } catch (error: any) {
      console.error('Register error:', error);
      const message =
        error.response?.data?.message ||
        error.response?.data?.error ||
        'Đăng ký tài khoản thất bại. Vui lòng thử lại.';
      setGeneralError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleSocialRegister = (provider: 'google' | 'apple') => {
    alert(`Đăng ký nhanh với ${provider === 'google' ? 'Google' : 'Apple'} đang được kích hoạt.`);
  };

  return (
    <div className="auth-page-container">
      {/* 1. Register Hero Section */}
      <AuthHero />

      {/* Right Content Pane */}
      <main className="auth-content-pane">
        {/* 2. Register Header */}
        <AuthHeader
          badgeText="BẮT ĐẦU HÀNH TRÌNH KHỎE"
          loginPromptText="Đã có tài khoản?"
          loginLinkText="Đăng nhập"
          loginPath={ROUTES.login}
        />

        {/* 3-8. Register Form with Validation */}
        <RegisterForm
          formData={formData}
          errors={errors}
          generalError={generalError}
          loading={loading}
          disabled={loading || submitSuccess}
          onChange={handleInputChange}
          onSubmit={handleSubmit}
          onGoogleClick={() => handleSocialRegister('google')}
          onAppleClick={() => handleSocialRegister('apple')}
        />

        {/* Footer info */}
        <footer style={{ textAlign: 'center', fontSize: '0.75rem', color: '#94a3b8', marginTop: '1.75rem' }}>
          © {new Date().getFullYear()} ĂN KHỎE - Đồng hành cùng sức khỏe Việt
        </footer>
      </main>
    </div>
  );
};

export default RegisterPage;
