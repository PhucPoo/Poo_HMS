import React from 'react';

import SocialAuthButtons from './SocialAuthButtons';
import PasswordInput from './PasswordInput';
import AuthSubmitButton from './AuthSubmitButton';

export interface LoginFormData {
  email: string;
  password?: string;
  rememberMe?: boolean;
}

export interface LoginFormErrors {
  email?: string;
  password?: string;
}

export interface LoginFormProps {
  formData: LoginFormData;
  errors?: LoginFormErrors;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit?: (e: React.FormEvent) => void;
  onGoogleClick?: () => void;
  onAppleClick?: () => void;
  onForgotPassword?: () => void;
  generalError?: string;
  successMessage?: string;
  loading?: boolean;
  disabled?: boolean;
  children?: React.ReactNode;
}

export const LoginForm: React.FC<LoginFormProps> = ({
  formData,
  errors = {},
  onChange,
  onSubmit,
  onGoogleClick,
  onAppleClick,
  onForgotPassword,
  generalError,
  successMessage,
  loading = false,
  disabled = false,
  children,
}) => {
  return (
    <form
      className="auth-form-card"
      onSubmit={onSubmit}
      noValidate
    >
      {/* Form Title & Subtitle */}
      <div className="auth-form-heading">
        <h1 className="auth-form-title">
          Chào mừng bạn trở lại
        </h1>

        <p className="auth-form-subtitle">
          Đăng nhập để tiếp tục hành trình sống khỏe cùng ĂN KHỎE.
        </p>
      </div>

      {successMessage && (
        <div
          role="status"
          style={{
            padding: '0.75rem 1rem',
            marginBottom: '1rem',
            borderRadius: '0.5rem',
            backgroundColor: '#f0fdf4',
            border: '1px solid #bbf7d0',
            color: '#15803d',
            fontSize: '0.875rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
          </svg>
          <span>{successMessage}</span>
        </div>
      )}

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

      {/* Social Login */}
      <SocialAuthButtons
        onGoogleClick={onGoogleClick}
        onAppleClick={onAppleClick}
      />

      {/* Form Content */}
      <div className="auth-form-body">

        {/* Email */}
        <div className="auth-form-group">
          <label
            htmlFor="email"
            className="auth-form-label"
          >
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
                <rect
                  x="2"
                  y="4"
                  width="20"
                  height="16"
                  rx="2"
                />

                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
              </svg>
            </span>

            <input
              id="email"
              name="email"
              type="email"
              className={`auth-input has-left-icon ${
                errors.email ? 'has-error' : ''
              }`}
              placeholder="vananh.nguyen@gmail.com"
              value={formData.email}
              onChange={onChange}
              autoComplete="email"
            />
          </div>

          {errors.email && (
            <span className="auth-field-error">
              {errors.email}
            </span>
          )}
        </div>

        {/* Password */}
        <PasswordInput
          value={formData.password}
          error={errors.password}
          onChange={onChange}
        />

        {/* Remember me + Forgot password */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginTop: '-0.25rem',
            marginBottom: '0.5rem',
          }}
        >
          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              cursor: disabled ? 'default' : 'pointer',
              fontSize: '0.8rem',
              color: '#64748b',
            }}
          >
            <input
              type="checkbox"
              name="rememberMe"
              checked={formData.rememberMe}
              onChange={onChange}
              disabled={disabled}
            />

            <span>Ghi nhớ đăng nhập</span>
          </label>

          <button
            type="button"
            onClick={onForgotPassword}
            disabled={disabled}
            style={{
              border: 'none',
              background: 'transparent',
              padding: 0,
              cursor: disabled ? 'default' : 'pointer',
              color: '#2e7d4f',
              fontSize: '0.8rem',
              fontWeight: 500,
            }}
          >
            Quên mật khẩu?
          </button>
        </div>

        {/* Submit */}
        <AuthSubmitButton
          isRegister={false}
          loading={loading}
          disabled={disabled}
        />

        {/* Dynamic child slots */}
        {children}
      </div>
    </form>
  );
};

export default LoginForm;

