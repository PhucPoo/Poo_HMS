import React, { useState } from 'react';
import AuthHero from './components/AuthHero';
import AuthHeader from './components/AuthHeader';
import RegisterForm, {
  type RegisterFormData,
  type RegisterFormErrors,
} from './components/RegisterForm';
import apiClient from '@/services/api/apiClient'; 
import { API_ENDPOINTS } from '@/constants/api';
import './auth.css';
import { useNavigate } from 'react-router-dom';

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});
    try {
      const fullName = `${formData.lastName.trim()} ${formData.firstName.trim()}`.trim();
      const response = await apiClient.post(
        API_ENDPOINTS.auth.register,
        {
          fullName,
          email: formData.email,
          password: formData.password,
        },
      );
      console.log('Register response:', response.data);
      alert( 
        'Đăng ký tài khoản ĂN KHỎE thành công! Vui lòng kiểm tra email để xác thực tài khoản.', 
      );
      navigate('/login');
    } catch (error: any) {
      console.error('Register error:', error);
      const message = error.response?.data?.message || error.response?.data?.error || 'Đăng ký tài khoản thất bại. Vui lòng thử lại.';
      alert(message);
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
