import React from 'react';
import SocialAuthButtons from './SocialAuthButtons';
import PasswordInput from './PasswordInput';
import TermsAgreement from './TermsAgreement';
import AuthSubmitButton from './AuthSubmitButton';

export interface RegisterFormData {
  lastName: string;
  firstName: string;
  email: string;
  password?: string;
  agreeTerms?: boolean;
}

export interface RegisterFormProps {
  formData: RegisterFormData;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit?: (e: React.FormEvent) => void;
  onGoogleClick?: () => void;
  onAppleClick?: () => void;
  loading?: boolean;
  disabled?: boolean;
  children?: React.ReactNode;
}

export const RegisterForm: React.FC<RegisterFormProps> = ({
  formData,
  onChange,
  onSubmit,
  onGoogleClick,
  onAppleClick,
  loading = false,
  disabled = false,
  children,
}) => {
  return (
    <form className="auth-form-card" onSubmit={onSubmit} noValidate>
      {/* Form Title & Subtitle */}
      <div className="auth-form-heading">
        <h1 className="auth-form-title">Tạo tài khoản của bạn</h1>
        <p className="auth-form-subtitle">
          Chỉ mất 2 phút để nhận thực đơn cá nhân hóa theo cơ thể và mục tiêu sức khỏe.
        </p>
      </div>

      {/* 4. Social Auth Buttons & Divider */}
      <SocialAuthButtons
        onGoogleClick={onGoogleClick}
        onAppleClick={onAppleClick}
      />

      {/* Form Content / Inputs */}
      <div className="auth-form-body">
        {/* Name Fields (Họ & Tên) */}
        <div className="auth-form-row">
          <div className="auth-form-group">
            <label htmlFor="lastName" className="auth-form-label">
              Họ
            </label>
            <div className="auth-input-wrapper">
              <input
                id="lastName"
                name="lastName"
                type="text"
                className="auth-input"
                placeholder="Nguyễn"
                value={formData.lastName}
                onChange={onChange}
              />
            </div>
          </div>

          <div className="auth-form-group">
            <label htmlFor="firstName" className="auth-form-label">
              Tên
            </label>
            <div className="auth-input-wrapper">
              <input
                id="firstName"
                name="firstName"
                type="text"
                className="auth-input"
                placeholder="Văn Anh"
                value={formData.firstName}
                onChange={onChange}
              />
            </div>
          </div>
        </div>

        {/* Email Field */}
        <div className="auth-form-group">
          <label htmlFor="email" className="auth-form-label">
            Email
          </label>
          <div className="auth-input-wrapper">
            <span className="auth-input-icon">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="2" y="4" width="20" height="16" rx="2" />
                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
              </svg>
            </span>
            <input
              id="email"
              name="email"
              type="email"
              className="auth-input has-left-icon"
              placeholder="vananh.nguyen@gmail.com"
              value={formData.email}
              onChange={onChange}
            />
          </div>
        </div>

        {/* 5. Password Input */}
        <PasswordInput
          value={formData.password}
          onChange={onChange}
        />

        {/* 6. Terms Agreement */}
        <TermsAgreement
          checked={formData.agreeTerms}
          onChange={onChange}
        />

        {/* 7. Submit Button & Trust Badges */}
        <AuthSubmitButton
          loading={loading}
          disabled={disabled}
        />

        {/* Dynamic child slots (Validation Errors, etc.) */}
        {children}
      </div>
    </form>
  );
};

export default RegisterForm;
