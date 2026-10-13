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

export interface RegisterFormErrors {
  lastName?: string;
  firstName?: string;
  email?: string;
  password?: string;
  agreeTerms?: string;
}

export interface RegisterFormProps {
  formData: RegisterFormData;
  errors?: RegisterFormErrors;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit?: (e: React.FormEvent) => void;
  onGoogleClick?: () => void;
  onAppleClick?: () => void;
  generalError?: string;
  loading?: boolean;
  disabled?: boolean;
  children?: React.ReactNode;
}

export const RegisterForm: React.FC<RegisterFormProps> = ({
  formData,
  errors = {},
  onChange,
  onSubmit,
  onGoogleClick,
  onAppleClick,
  generalError,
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

      {generalError && (
        <div
          role="alert"
          style={{
            padding: '0.75rem 1rem',
            marginBottom: '1rem',
            borderRadius: '0.5rem',
            backgroundColor: '#fef2f2',
            border: '1px solid #fecaca',
            color: '#b91c1c',
            fontSize: '0.875rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <span>{generalError}</span>
        </div>
      )}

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
                className={`auth-input ${errors.lastName ? 'has-error' : ''}`}
                placeholder="Nguyễn"
                value={formData.lastName}
                onChange={onChange}
              />
            </div>
            {errors.lastName && <span className="auth-field-error">{errors.lastName}</span>}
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
                className={`auth-input ${errors.firstName ? 'has-error' : ''}`}
                placeholder="Văn Anh"
                value={formData.firstName}
                onChange={onChange}
              />
            </div>
            {errors.firstName && <span className="auth-field-error">{errors.firstName}</span>}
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
              className={`auth-input has-left-icon ${errors.email ? 'has-error' : ''}`}
              placeholder="vananh.nguyen@gmail.com"
              value={formData.email}
              onChange={onChange}
            />
          </div>
          {errors.email && <span className="auth-field-error">{errors.email}</span>}
        </div>

        {/* 5. Password Input */}
        <PasswordInput
          value={formData.password}
          error={errors.password}
          onChange={onChange}
        />

        {/* 6. Terms Agreement */}
        <TermsAgreement
          checked={formData.agreeTerms}
          error={errors.agreeTerms}
          onChange={onChange}
        />

        {/* 7. Submit Button & Trust Badges */}
        <AuthSubmitButton
          isRegister={true}
          loading={loading}
          disabled={disabled}
        />

        {/* Dynamic child slots */}
        {children}
      </div>
    </form>
  );
};

export default RegisterForm;
