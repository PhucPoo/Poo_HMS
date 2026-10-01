import React, { useState } from 'react';
import AuthHero from './components/AuthHero';
import AuthHeader from './components/AuthHeader';
import RegisterForm, {
  type RegisterFormData,
  type RegisterFormErrors,
} from './components/RegisterForm';
import './auth.css';

export const RegisterPage: React.FC = () => {
  const [formData, setFormData] = useState<RegisterFormData>({
    lastName: '',
    firstName: '',
    email: '',
    password: '',
    agreeTerms: false,
  });

  const [errors, setErrors] = useState<RegisterFormErrors>({});
  const [loading, setLoading] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const validateForm = (): boolean => {
    const nextErrors: RegisterFormErrors = {};

    // 1. Last name validation
    if (!formData.lastName.trim()) {
      nextErrors.lastName = 'Vui lòng nhập họ';
    }

    // 2. First name validation
    if (!formData.firstName.trim()) {
      nextErrors.firstName = 'Vui lòng nhập tên';
    }

    // 3. Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      nextErrors.email = 'Vui lòng nhập email';
    } else if (!emailRegex.test(formData.email.trim())) {
      nextErrors.email = 'Địa chỉ email không hợp lệ';
    }

    // 4. Password validation (>= 8 chars, 1 uppercase, 1 digit)
    const password = formData.password || '';
    if (!password) {
      nextErrors.password = 'Vui lòng nhập mật khẩu';
    } else if (password.length < 8) {
      nextErrors.password = 'Mật khẩu phải có tối thiểu 8 ký tự';
    } else if (!/[A-Z]/.test(password)) {
      nextErrors.password = 'Mật khẩu phải chứa ít nhất 1 chữ in hoa';
    } else if (!/[0-9]/.test(password)) {
      nextErrors.password = 'Mật khẩu phải chứa ít nhất 1 chữ số';
    }

    // 5. Terms agreement validation
    if (!formData.agreeTerms) {
      nextErrors.agreeTerms = 'Bạn cần đồng ý với điều khoản sử dụng';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));

    // Clear single field error on change
    if (errors[name as keyof RegisterFormErrors]) {
      setErrors((prev) => ({
        ...prev,
        [name]: undefined,
      }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    // Mock submit process
    setTimeout(() => {
      setLoading(false);
      setSubmitSuccess(true);
      alert('Đăng ký tài khoản ĂN KHỎE thành công! Bắt đầu hành trình sống khỏe.');
    }, 1200);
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
          loginPath="/login"
        />

        {/* 3-8. Register Form with Validation */}
        <RegisterForm
          formData={formData}
          errors={errors}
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
