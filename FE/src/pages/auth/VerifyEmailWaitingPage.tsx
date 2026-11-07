import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import AuthHero from './components/AuthHero';
import AuthHeader from './components/AuthHeader';
import { authApi } from '@/services/api/authApi';
import { ROUTES } from '@/constants/routes';
import AutoDismissMessage from '@/components/common/AutoDismissMessage';
import './auth.css';

interface LocationState {
  email?: string;
}

export const VerifyEmailWaitingPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Email passed from registration
  const stateEmail = (location.state as LocationState | null)?.email;
  const email = stateEmail || '';

  // 60-second interface timer state
  const [timeLeft, setTimeLeft] = useState<number>(60);
  const [isExpired, setIsExpired] = useState<boolean>(false);

  // OTP form state
  const [otpCode, setOtpCode] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [resending, setResending] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Guard to ensure expiration redirect executes exactly once
  const hasExpiredRef = useRef<boolean>(false);
  const isVerifiedRef = useRef<boolean>(false);

  // If page is accessed directly with no email, prompt user to register
  useEffect(() => {
    if (!email) {
      navigate(ROUTES.register, {
        state: { alertMessage: 'Vui lòng đăng ký tài khoản trước khi xác thực email.' },
        replace: true,
      });
    }
  }, [email, navigate]);

  // 60-second countdown timer effect with single interval and cleanup
  useEffect(() => {
    if (!email || isVerifiedRef.current) return;

    const intervalId = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(intervalId);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [email]);

  // Handle timeout at 00:00 (triggered exactly once)
  useEffect(() => {
    if (timeLeft === 0 && !hasExpiredRef.current && !isVerifiedRef.current) {
      hasExpiredRef.current = true;
      setIsExpired(true);

      // Redirect to /register with notification via React Router state
      navigate(ROUTES.register, {
        state: {
          alertMessage: 'Bạn chưa xác thực tài khoản. Vui lòng đăng ký lại để tiếp tục.',
        },
        replace: true,
      });
    }
  }, [timeLeft, navigate]);

  // Format seconds into MM:SS format
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Handle OTP verification submit
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isExpired || timeLeft === 0) return;

    const trimmedOtp = otpCode.trim();
    if (!trimmedOtp) {
      setErrorMessage('Vui lòng nhập mã OTP.');
      return;
    }

    if (!/^\d{6}$/.test(trimmedOtp)) {
      setErrorMessage('Mã OTP gồm 6 chữ số.');
      return;
    }

    setLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const response = await authApi.verifyEmail({
        email,
        otpCode: trimmedOtp,
      });

      console.log('OTP verify response:', response.data);
      isVerifiedRef.current = true;
      setSuccessMessage('Xác thực email thành công! Đang chuyển hướng đến trang đăng nhập...');

      // Notify and redirect to /login
      setTimeout(() => {
        navigate(ROUTES.login, {
          state: { alertMessage: 'Xác thực tài khoản thành công! Bạn có thể đăng nhập ngay bây giờ.' },
          replace: true,
        });
      }, 1500);
    } catch (error: any) {
      console.error('OTP verify error:', error);
      const msg =
        error.response?.data?.message ||
        error.response?.data?.error ||
        'Mã OTP không chính xác hoặc đã hết hạn. Vui lòng thử lại.';
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  // Handle Resend OTP request
  const handleResendOtp = async () => {
    if (isExpired || loading || resending) return;

    setResending(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const response = await authApi.resendOtp({ email });
      setSuccessMessage(response.data?.message || 'Mã OTP mới đã được gửi đến email của bạn.');
      // Reset timer to 60s when user requests a new code
      setTimeLeft(60);
    } catch (error: any) {
      console.error('Resend OTP error:', error);
      const msg =
        error.response?.data?.message ||
        error.response?.data?.error ||
        'Không thể gửi lại mã OTP. Vui lòng thử lại sau.';
      setErrorMessage(msg);
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="auth-page-container">
      {/* Hero section */}
      <AuthHero />

      {/* Main Content Pane */}
      <main className="auth-content-pane">
        <AuthHeader
          badgeText="XÁC THỰC BẢO MẬT"
          loginPromptText="Đã có tài khoản?"
          loginLinkText="Đăng nhập"
          loginPath={ROUTES.login}
        />

        <div className="auth-form-card">
          <div className="auth-form-heading">
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '56px',
                height: '56px',
                borderRadius: '50%',
                backgroundColor: '#e6f4ea',
                color: '#134e38',
                marginBottom: '1rem',
              }}
            >
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <rect x="2" y="4" width="20" height="16" rx="2" />
                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
              </svg>
            </div>
            <h1 className="auth-form-title">Xác thực email của bạn</h1>
            <p className="auth-form-subtitle">
              Chúng tôi đã gửi mã xác thực OTP gồm 6 chữ số đến địa chỉ email:
            </p>
            <div
              style={{
                marginTop: '0.5rem',
                fontWeight: 600,
                color: '#134e38',
                backgroundColor: '#f1f5f9',
                padding: '0.4rem 0.8rem',
                borderRadius: '6px',
                display: 'inline-block',
                fontSize: '0.95rem',
                wordBreak: 'break-all',
              }}
            >
              {email}
            </div>
          </div>

          <div
            style={{
              margin: '1.25rem 0',
              padding: '0.75rem 1rem',
              backgroundColor: '#eff6ff',
              borderRadius: '8px',
              border: '1px solid #bfdbfe',
              color: '#1e40af',
              fontSize: '0.85rem',
              lineHeight: 1.5,
              display: 'flex',
              gap: '0.6rem',
              alignItems: 'flex-start',
            }}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              style={{ flexShrink: 0, marginTop: '2px' }}
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="16" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12.01" y2="8" />
            </svg>
            <div>
              <strong>Lưu ý:</strong> Vui lòng kiểm tra kỹ cả <strong>hộp thư đến (Inbox)</strong> và thư mục <strong>Spam / Thư rác</strong> nếu bạn chưa nhận được thư.
            </div>
          </div>

          {/* 60s Countdown Display */}
          <div
            style={{
              textAlign: 'center',
              padding: '1rem',
              margin: '1rem 0',
              borderRadius: '8px',
              backgroundColor: timeLeft <= 15 ? '#fef2f2' : '#f0fdf4',
              border: `1px solid ${timeLeft <= 15 ? '#fecaca' : '#bbf7d0'}`,
            }}
          >
            <div style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '0.25rem' }}>
              Thời gian xác thực còn lại:
            </div>
            <div
              style={{
                fontSize: '1.85rem',
                fontWeight: 700,
                fontFamily: 'monospace',
                color: timeLeft <= 15 ? '#dc2626' : '#134e38',
                letterSpacing: '2px',
              }}
            >
              {formatTime(timeLeft)}
            </div>
          </div>

          {/* Error Message Alert */}
          {errorMessage && (
            <AutoDismissMessage resetKey={errorMessage}>
            <div
              role="alert"
              style={{
                padding: '0.75rem 1rem',
                marginBottom: '1rem',
                borderRadius: '8px',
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
              <span>{errorMessage}</span>
            </div>
            </AutoDismissMessage>
          )}

          {/* Success Message Alert */}
          {successMessage && (
            <div
              role="status"
              style={{
                padding: '0.75rem 1rem',
                marginBottom: '1rem',
                borderRadius: '8px',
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

          {/* OTP Input Form */}
          <form onSubmit={handleVerifyOtp} noValidate>
            <div className="auth-form-group">
              <label htmlFor="otpCode" className="auth-form-label">
                Mã xác thực OTP
              </label>
              <div className="auth-input-wrapper">
                <input
                  id="otpCode"
                  name="otpCode"
                  type="text"
                  maxLength={6}
                  placeholder="Nhập mã 6 chữ số"
                  value={otpCode}
                  onChange={(e) => {
                    setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6));
                    if (errorMessage) setErrorMessage(null);
                  }}
                  disabled={loading || timeLeft === 0}
                  className="auth-input"
                  style={{
                    textAlign: 'center',
                    fontSize: '1.4rem',
                    letterSpacing: '6px',
                    fontWeight: 700,
                  }}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !otpCode.trim() || timeLeft === 0}
              className="auth-submit-btn"
              style={{ marginTop: '1rem' }}
            >
              {loading ? 'Đang xác thực...' : 'Xác thực tài khoản'}
            </button>
          </form>

          {/* Resend OTP button */}
          <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.875rem', color: '#64748b' }}>
            <span>Không nhận được mã? </span>
            <button
              type="button"
              onClick={handleResendOtp}
              disabled={resending || loading || timeLeft === 0}
              style={{
                background: 'none',
                border: 'none',
                color: '#134e38',
                fontWeight: 600,
                cursor: resending || loading || timeLeft === 0 ? 'not-allowed' : 'pointer',
                textDecoration: 'underline',
                padding: '0.2rem 0.4rem',
              }}
            >
              {resending ? 'Đang gửi lại...' : 'Gửi lại mã OTP'}
            </button>
          </div>
        </div>

        <footer style={{ textAlign: 'center', fontSize: '0.75rem', color: '#94a3b8', marginTop: '1.75rem' }}>
          © {new Date().getFullYear()} ĂN KHỎE - Đồng hành cùng sức khỏe Việt
        </footer>
      </main>
    </div>
  );
};

export default VerifyEmailWaitingPage;
