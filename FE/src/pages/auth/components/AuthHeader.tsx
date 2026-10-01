import React from 'react';
import { Link } from 'react-router-dom';

export interface AuthHeaderProps {
  badgeText?: string;
  loginPromptText?: string;
  loginLinkText?: string;
  loginPath?: string;
}

export const AuthHeader: React.FC<AuthHeaderProps> = ({
  badgeText = 'BẮT ĐẦU HÀNH TRÌNH KHỎE',
  loginPromptText = 'Đã có tài khoản?',
  loginLinkText = 'Đăng nhập',
  loginPath = '/login',
}) => {
  return (
    <header className="auth-header-row">
      {/* Left Badge */}
      <div className="auth-header-badge">
        <span className="auth-header-badge-icon">
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
        </span>
        <span className="auth-header-badge-text">{badgeText}</span>
      </div>

      {/* Right Login Link */}
      <div className="auth-header-login-prompt">
        <span className="auth-header-prompt-text">{loginPromptText}</span>{' '}
        <Link to={loginPath} className="auth-header-login-link">
          {loginLinkText}
        </Link>
      </div>
    </header>
  );
};

export default AuthHeader;
