import React from 'react';
import AuthHero from './components/AuthHero';
import AuthHeader from './components/AuthHeader';
import './auth.css';

export const RegisterPage: React.FC = () => {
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

        {/* Placeholder ready for Register Form steps */}
        <div className="auth-form-wrapper">
          {/* Will contain Form, Social Login, Password, Terms, Button, etc. */}
        </div>

        {/* Footer info placeholder */}
        <footer style={{ textAlign: 'center', fontSize: '0.75rem', color: '#94a3b8', marginTop: '1.5rem' }}>
          © {new Date().getFullYear()} ĂN KHỎE - Đồng hành cùng sức khỏe Việt
        </footer>
      </main>
    </div>
  );
};

export default RegisterPage;
