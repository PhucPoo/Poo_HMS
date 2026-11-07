import { Link } from 'react-router-dom'
import AutoDismissMessage from '@/components/common/AutoDismissMessage'
import { ROUTES } from '@/constants/routes'
import { useAuth } from '@/contexts/AuthContext'
import ProfileSidebar from '../components/ProfileSidebar'
import ChangePasswordCard from '../components/ChangePasswordCard'
import type { UserProfile } from '../profile/ProfilePage'
import styles from '../profile/ProfilePage.module.css'

export default function ChangePasswordPage() {
  const { user, isAuthenticated } = useAuth()

  if (!isAuthenticated || !user) {
    return (
      <div className={styles.pageWrapper}>
        <div className={styles.container}>
          <AutoDismissMessage resetKey="password-login-required">
            <div className={styles.errorBanner}>Vui lòng đăng nhập để đổi mật khẩu.</div>
          </AutoDismissMessage>
        </div>
      </div>
    )
  }

  const fullName = user.fullName.trim().split(/\s+/)
  const profileSummary: UserProfile = {
    firstName: fullName[0] ?? '',
    lastName: fullName.slice(1).join(' '),
    email: user.email,
    avatar: user.avatar ?? '',
    phone: '',
    gender: '',
    dateOfBirth: '',
    height: '',
    weight: '',
    activityLevel: '',
    targetWeight: '',
    healthGoal: '',
    dietType: '',
    foodPreferences: [],
    allergies: [],
  }

  return (
    <div className={styles.pageWrapper}>
      <div className={styles.container}>
        <div className={styles.topBar}>
          <div>
            <h1 className={styles.pageTitle}>Đổi mật khẩu</h1>
            <p className={styles.pageSubtitle}>Cập nhật mật khẩu để bảo vệ tài khoản của bạn.</p>
          </div>
          <Link className={styles.btnCancel} to={ROUTES.profile}>← Về hồ sơ</Link>
        </div>

        <div className={styles.layout}>
          <ProfileSidebar profile={profileSummary} avatar={profileSummary.avatar} />
          <div className={styles.main}>
            <ChangePasswordCard />
          </div>
        </div>
      </div>
    </div>
  )
}
