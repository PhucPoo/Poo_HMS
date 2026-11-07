import React, { useState } from 'react';
import { isAxiosError } from 'axios';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';
import AutoDismissMessage from '@/components/common/AutoDismissMessage';
import { authApi } from '@/services/api/authApi';
import AuthHeader from './components/AuthHeader';
import AuthHero from './components/AuthHero';
import './auth.css';

type RecoveryStep = 'email' | 'otp' | 'password';

interface ApiErrorPayload {
  message?: string;
  error?: string;
}

const getErrorMessage = (error: unknown, fallback: string) => {
  if (isAxiosError<ApiErrorPayload>(error)) {
    return error.response?.data?.message ?? error.response?.data?.error ?? fallback;
  }

  return fallback;
};

const isInvalidOtpMessage = (message: string) =>
  /(invalid|expired|không hợp lệ|hết hạn)/i.test(message) && /(otp|mã)/i.test(message);

export const ForgotPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState<RecoveryStep>('email');
  const [email, setEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<string>();
  const [successMessage, setSuccessMessage] = useState<string>();
  const [loading, setLoading] = useState(false);

  const sendOtp = async () => {
    const normalizedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setErrorMessage('Vui lòng nhập địa chỉ email hợp lệ.');
      return;
    }

    setErrorMessage(undefined);
    setSuccessMessage(undefined);
    setLoading(true);
    try {
      await authApi.forgotPassword({ email: normalizedEmail });
      setEmail(normalizedEmail);
      setStep('otp');
      setSuccessMessage(`Mã xác thực đã được gửi đến ${normalizedEmail}.`);
    } catch (error) {
      setErrorMessage(getErrorMessage(error, 'Không thể gửi mã xác thực. Vui lòng thử lại.'));
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async () => {
    setErrorMessage(undefined);
    setSuccessMessage(undefined);
    setLoading(true);
    try {
      await authApi.verifyPasswordResetOtp({ email, otpCode: otpCode.trim() });
      setStep('password');
      setSuccessMessage('Mã xác thực hợp lệ. Hãy tạo mật khẩu mới.');
    } catch (error) {
      const message = getErrorMessage(
        error,
        'Không thể kết nối để xác minh mã OTP. Vui lòng thử lại.',
      );
      if (isAxiosError(error) && error.response && isInvalidOtpMessage(message)) {
        navigate(ROUTES.login, {
          replace: true,
          state: {
            alertErrorMessage: 'Mã OTP không chính xác hoặc đã hết hạn. Vui lòng đăng nhập lại.',
          },
        });
      } else {
        setErrorMessage(message);
      }
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async () => {
    setErrorMessage(undefined);
    setSuccessMessage(undefined);

    if (newPassword.length < 6) {
      setErrorMessage('Mật khẩu phải có ít nhất 6 ký tự.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage('Mật khẩu xác nhận không khớp.');
      return;
    }

    setLoading(true);
    try {
      await authApi.resetPassword({ email, otpCode: otpCode.trim(), newPassword });
      navigate(ROUTES.login, {
        replace: true,
        state: { alertMessage: 'Đặt lại mật khẩu thành công. Vui lòng đăng nhập.' },
      });
    } catch (error) {
      const message = getErrorMessage(
        error,
        'Không thể đặt lại mật khẩu. Vui lòng thử lại.',
      );
      if (isAxiosError(error) && error.response && isInvalidOtpMessage(message)) {
        navigate(ROUTES.login, {
          replace: true,
          state: {
            alertErrorMessage: 'Mã OTP không chính xác hoặc đã hết hạn. Vui lòng đăng nhập lại.',
          },
        });
      } else {
        setErrorMessage(message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (step === 'email') {
      void sendOtp();
    } else if (step === 'otp') {
      if (!/^\d{6}$/.test(otpCode.trim())) {
        setErrorMessage('Vui lòng nhập mã OTP gồm 6 chữ số.');
        return;
      }
      void verifyOtp();
    } else {
      void resetPassword();
    }
  };

  return (
    <div className="auth-page-container">
      <AuthHero />
      <main className="auth-content-pane">
        <AuthHeader
          badgeText="KHÔI PHỤC TÀI KHOẢN"
          loginPromptText="Nhớ mật khẩu?"
          loginLinkText="Đăng nhập"
          loginPath={ROUTES.login}
        />

        <form className="auth-form-card" onSubmit={handleSubmit} noValidate>
          <div className="auth-form-heading">
            <h1 className="auth-form-title">
              {step === 'email'
                ? 'Quên mật khẩu?'
                : step === 'otp'
                  ? 'Xác minh email'
                  : 'Tạo mật khẩu mới'}
            </h1>
            <p className="auth-form-subtitle">
              {step === 'email'
                ? 'Nhập email đã đăng ký. Chúng tôi sẽ gửi mã xác thực cho bạn.'
                : step === 'otp'
                  ? `Nhập mã 6 chữ số đã gửi đến ${email}.`
                  : 'Mật khẩu mới cần có ít nhất 6 ký tự.'}
            </p>
          </div>

          {errorMessage && (
            <AutoDismissMessage resetKey={errorMessage}>
            <div className="auth-recovery-message auth-recovery-error" role="alert">
              {errorMessage}
            </div>
            </AutoDismissMessage>
          )}
          {successMessage && (
            <div className="auth-recovery-message auth-recovery-success" role="status">
              {successMessage}
            </div>
          )}

          <div className="auth-form-body">
            {step === 'email' && (
              <div className="auth-form-group">
                <label htmlFor="recovery-email" className="auth-form-label">Email</label>
                <input
                  id="recovery-email"
                  className="auth-input"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="vananh.nguyen@gmail.com"
                  required
                />
              </div>
            )}

            {step === 'otp' && (
              <>
                <div className="auth-form-group">
                  <label htmlFor="recovery-otp" className="auth-form-label">Mã OTP</label>
                  <input
                    id="recovery-otp"
                    className="auth-input"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    value={otpCode}
                    onChange={(event) => setOtpCode(event.target.value.replace(/\D/g, ''))}
                    placeholder="Nhập mã 6 chữ số"
                    required
                  />
                </div>
                <button
                  type="button"
                  className="auth-recovery-link"
                  disabled={loading}
                  onClick={() => {
                    void sendOtp();
                  }}
                >
                  Gửi lại mã
                </button>
              </>
            )}

            {step === 'password' && (
              <>
                <div className="auth-form-group">
                  <label htmlFor="new-password" className="auth-form-label">Mật khẩu mới</label>
                  <input
                    id="new-password"
                    className="auth-input"
                    type="password"
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
                    required
                  />
                </div>
                <div className="auth-form-group">
                  <label htmlFor="confirm-password" className="auth-form-label">
                    Nhập lại mật khẩu mới
                  </label>
                  <input
                    id="confirm-password"
                    className="auth-input"
                    type="password"
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    required
                  />
                </div>
              </>
            )}

            <button className="auth-submit-btn" type="submit" disabled={loading}>
              {loading ? (
                <span className="auth-btn-spinner" />
              ) : step === 'email' ? (
                'Gửi mã xác thực'
              ) : step === 'otp' ? (
                'Xác nhận mã OTP'
              ) : (
                'Đặt lại mật khẩu'
              )}
            </button>

            {step !== 'email' && (
              <button
                type="button"
                className="auth-recovery-link"
                disabled={loading}
                onClick={() => {
                  setStep('email');
                  setOtpCode('');
                  setNewPassword('');
                  setConfirmPassword('');
                  setErrorMessage(undefined);
                  setSuccessMessage(undefined);
                }}
              >
                Dùng email khác
              </button>
            )}
          </div>
        </form>

        <footer
          style={{
            textAlign: 'center',
            fontSize: '0.75rem',
            color: '#94a3b8',
            marginTop: '1.75rem',
          }}
        >
          © {new Date().getFullYear()} ĂN KHỎE - Đồng hành cùng sức khỏe Việt
        </footer>
      </main>
    </div>
  );
};

export default ForgotPasswordPage;
