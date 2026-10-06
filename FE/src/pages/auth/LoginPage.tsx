import React, { useState } from 'react';

import AuthHero from './components/AuthHero';

import AuthHeader from './components/AuthHeader';

import LoginForm, {
  type LoginFormData,
  type LoginFormErrors,
} from './components/LoginForm';

import './auth.css';

export const LoginPage: React.FC = () => {
  const [formData, setFormData] = useState<LoginFormData>({
    email: '',
    password: '',
    rememberMe: false,
  });

  const [errors, setErrors] = useState<LoginFormErrors>({});

  const [loading, setLoading] = useState(false);

  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Validate login form
  const validateForm = (): boolean => {
    const nextErrors: LoginFormErrors = {};

    // 1. Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!formData.email.trim()) {
      nextErrors.email = 'Vui lòng nhập email';
    } else if (!emailRegex.test(formData.email.trim())) {
      nextErrors.email = 'Địa chỉ email không hợp lệ';
    }

    // 2. Password validation
    if (!formData.password) {
      nextErrors.password = 'Vui lòng nhập mật khẩu';
    } else if (formData.password.length < 8) {
      nextErrors.password = 'Mật khẩu phải có tối thiểu 8 ký tự';
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  // Handle input change
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));

    // Clear field error when user starts typing
    if (errors[name as keyof LoginFormErrors]) {
      setErrors((prev) => ({
        ...prev,
        [name]: undefined,
      }));
    }
  };

  // Handle login
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);

    // Mock login process
    setTimeout(() => {
      setLoading(false);
      setSubmitSuccess(true);

      alert(
        'Đăng nhập ĂN KHỎE thành công! Chào mừng bạn quay trở lại.'
      );

      // Sau này có thể chuyển hướng:
      // navigate('/');

    }, 1200);
  };

  // Handle Google / Apple login
  const handleSocialLogin = (
    provider: 'google' | 'apple'
  ) => {
    alert(
      `Đăng nhập nhanh với ${
        provider === 'google' ? 'Google' : 'Apple'
      } đang được kích hoạt.`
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
          loginPath="/register"
        />

        {/* 4. Login Form */}
        <LoginForm
          formData={formData}
          errors={errors}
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

