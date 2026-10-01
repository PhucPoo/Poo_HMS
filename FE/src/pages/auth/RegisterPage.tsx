import React, { useState } from 'react';
import AuthHero from './components/AuthHero';
import AuthHeader from './components/AuthHeader';
import RegisterForm, { type RegisterFormData } from './components/RegisterForm';
import './auth.css';

export const RegisterPage: React.FC = () => {
  const [formData, setFormData] = useState<RegisterFormData>({
    lastName: '',
    firstName: '',
    email: '',
    password: '',
    agreeTerms: false,
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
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

        {/* 3. Register Form Layout */}
        <RegisterForm formData={formData} onChange={handleInputChange}>
          {/* Slots for Social Login, Password, Terms, Button will follow */}
        </RegisterForm>

        {/* Footer info */}
        <footer style={{ textAlign: 'center', fontSize: '0.75rem', color: '#94a3b8', marginTop: '2rem' }}>
          © {new Date().getFullYear()} ĂN KHỎE - Đồng hành cùng sức khỏe Việt
        </footer>
      </main>
    </div>
  );
};

export default RegisterPage;
