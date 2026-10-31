import React from 'react';

export interface AuthSubmitButtonProps {
  label?: string;
  label2?: string;
  isRegister?: boolean;
  loading?: boolean;
  disabled?: boolean;
  onClick?: () => void;
}

export const AuthSubmitButton: React.FC<AuthSubmitButtonProps> = ({
  label = 'Tạo tài khoản ',
  label2 = 'Đăng nhập',
  isRegister = true,
  loading = false,
  disabled = false,
  onClick,
}) => {
  return (
    <>
      <button
        type="submit"
        className="auth-submit-btn"
        disabled={disabled || loading}
        onClick={onClick}
      >
        {loading ? (
          <span className="auth-btn-spinner" />
        ) : (
          <>
            <span className="auth-submit-btn-icon">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </span>
            <span>{isRegister ? label : label2}</span>
          </>
        )}
      </button>

    </>
  );
};

export default AuthSubmitButton;
