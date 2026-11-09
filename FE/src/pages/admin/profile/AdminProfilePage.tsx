import FeedbackToast from '@/components/common/FeedbackToast';
import { toast } from 'sonner';
import { useEffect, useState, type FormEvent } from 'react';
import AdminLayout from '@/layouts/AdminLayout';
import { useAuth } from '@/contexts/AuthContext';
import { userProfileApi } from '@/services/api/userApi';
import { useAutoDismiss } from '@/hooks/useAutoDismiss';
import AutoDismissMessage from '@/components/common/AutoDismissMessage';
import ChangePasswordCard from '@/pages/user/components/ChangePasswordCard';
import styles from './AdminProfilePage.module.css';

interface AdminProfile {
  fullName: string;
  email: string;
  phone: string;
}

interface ProfileResponse {
  success?: boolean;
  message?: string;
  data?: {
    fullName?: string;
    email?: string;
    phone?: string | null;
  };
}

function getErrorMessage(error: unknown): string {
  if (
    typeof error === 'object' &&
    error !== null &&
    'response' in error &&
    typeof error.response === 'object' &&
    error.response !== null &&
    'data' in error.response &&
    typeof error.response.data === 'object' &&
    error.response.data !== null &&
    'message' in error.response.data &&
    typeof error.response.data.message === 'string'
  ) {
    return error.response.data.message;
  }
  return error instanceof Error ? error.message : 'Vui lòng thử lại sau.';
}

export default function AdminProfilePage() {
  const { user, updateUser } = useAuth();
  const [profile, setProfile] = useState<AdminProfile | null>(null);
  const [originalProfile, setOriginalProfile] = useState<AdminProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  useAutoDismiss(Boolean(successMessage), () => setSuccessMessage(''), successMessage);

  useEffect(() => {
    let active = true;

    const loadProfile = async () => {
      if (!user || !/^\d+$/.test(user.id)) {
        setErrorMessage('Không xác định được tài khoản quản trị viên.');
        setLoading(false);
        return;
      }

      try {
        const response = await userProfileApi.getProfile(user.id);
        const result = response.data as ProfileResponse;
        if (!result.data) {
          throw new Error(result.message || 'Không tìm thấy thông tin hồ sơ.');
        }
        const loadedProfile = {
          fullName: result.data.fullName ?? user.fullName,
          email: result.data.email ?? user.email,
          phone: result.data.phone ?? '',
        };
        if (!active) return;
        setProfile(loadedProfile);
        setOriginalProfile(loadedProfile);
      } catch (error) {
        if (active) setErrorMessage(`Không thể tải hồ sơ. ${getErrorMessage(error)}`);
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadProfile();
    return () => {
      active = false;
    };
  }, [user]);

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!profile || !user) return;

    if (!profile.fullName.trim()) {
      setErrorMessage('Vui lòng nhập họ và tên.');
      return;
    }

    try {
      setSaving(true);
      setErrorMessage('');
      setSuccessMessage('');
      const response = await userProfileApi.updateProfile(user.id, {
        fullName: profile.fullName.trim(),
        phone: profile.phone.trim() || null,
      });
      const result = response.data as ProfileResponse;
      if (result.success === false) {
        throw new Error(result.message || 'Không thể cập nhật thông tin.');
      }

      const savedProfile = {
        ...profile,
        fullName: profile.fullName.trim(),
        phone: profile.phone.trim(),
      };
      setProfile(savedProfile);
      setOriginalProfile(savedProfile);
      updateUser({ fullName: savedProfile.fullName });
      setSuccessMessage('Cập nhật thông tin cơ bản thành công.');
    } catch (error) {
      toast.error(`Cập nhật hồ sơ thất bại. ${getErrorMessage(error)}`);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    if (!originalProfile) return;
    setProfile(originalProfile);
    setErrorMessage('');
    setSuccessMessage('');
  };

  return (
    <AdminLayout>
      <main className={`admin-page-content ${styles.page}`}>
        <div className={styles.heading}>
          <div>
            <h1 className={styles.title}>Hồ sơ quản trị viên</h1>
            <p className={styles.subtitle}>Quản lý thông tin cơ bản và bảo mật tài khoản.</p>
          </div>
        </div>

        {successMessage && <FeedbackToast message={successMessage} type={'success'} />}
        {errorMessage && (
          <AutoDismissMessage resetKey={errorMessage}>
            <div className={styles.error} role="alert">{errorMessage}</div>
          </AutoDismissMessage>
        )}

        {loading ? (
          <div className={styles.notice}>Đang tải thông tin hồ sơ...</div>
        ) : profile ? (
          <div className={styles.sections}>
            <section className={styles.card}>
              <header className={styles.cardHeader}>
                <div className={styles.icon} aria-hidden="true">👤</div>
                <div>
                  <h2 className={styles.cardTitle}>Thông tin cơ bản</h2>
                  <p className={styles.cardSubtitle}>Cập nhật tên và số điện thoại liên hệ.</p>
                </div>
              </header>
              <form className={styles.form} onSubmit={handleSave}>
                <label className={styles.field}>
                  <span>Họ và tên</span>
                  <input
                    type="text"
                    value={profile.fullName}
                    onChange={(event) => {
                      setProfile({ ...profile, fullName: event.target.value });
                      setSuccessMessage('');
                      setErrorMessage('');
                    }}
                    required
                  />
                </label>
                <label className={styles.field}>
                  <span>Email</span>
                  <input type="email" value={profile.email} readOnly />
                  <small>Email được quản lý trong thông tin tài khoản.</small>
                </label>
                <label className={styles.field}>
                  <span>Số điện thoại</span>
                  <input
                    type="tel"
                    value={profile.phone}
                    onChange={(event) => {
                      setProfile({ ...profile, phone: event.target.value });
                      setSuccessMessage('');
                      setErrorMessage('');
                    }}
                    placeholder="Nhập số điện thoại"
                  />
                </label>
                <div className={styles.actions}>
                  <button
                    type="button"
                    className={styles.secondaryButton}
                    onClick={handleCancel}
                    disabled={saving}
                  >
                    Hủy thay đổi
                  </button>
                  <button type="submit" className={styles.primaryButton} disabled={saving}>
                    {saving ? 'Đang lưu...' : 'Lưu thông tin'}
                  </button>
                </div>
              </form>
            </section>

            <ChangePasswordCard />
          </div>
        ) : (
          <div className={styles.notice}>Không thể hiển thị thông tin hồ sơ.</div>
        )}
      </main>
    </AdminLayout>
  );
}
