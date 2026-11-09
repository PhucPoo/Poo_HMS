import FeedbackToast from '@/components/common/FeedbackToast';
import React from 'react';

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

      {successMessage && <FeedbackToast message={successMessage} type={'success'} />}

      {generalError && <FeedbackToast message={generalError} type={'error'} />}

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
