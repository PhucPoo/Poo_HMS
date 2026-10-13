import React from 'react';

export interface AuthSubmitButtonProps {
  label?: string;
  label2?: string;
  isRegister?: boolean;
  loading?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  showTrustBadges?: boolean;
}

export const AuthSubmitButton: React.FC<AuthSubmitButtonProps> = ({
  label = 'Tạo tài khoản ',
  label2 = 'Đăng nhập',
  isRegister = true,
  loading = false,
  disabled = false,
  onClick,
  showTrustBadges = true,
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

      {showTrustBadges && (
        <div className="auth-trust-badges">
          <div className="auth-trust-item">
            <span className="auth-trust-icon">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
            </span>
            <span>Dữ liệu được bảo mật</span>
          </div>

          <div className="auth-trust-item">
            <span className="auth-trust-icon">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
            </span>
            <span>Hơn 25.000 thành viên</span>
          </div>

          <div className="auth-trust-item">
            <span className="auth-trust-icon">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
              </svg>
            </span>
            <span>Hủy bất cứ lúc nào</span>
          </div>
        </div>
      )}
    </>
  );
};

export default AuthSubmitButton;
