// src/pages/user/components/ProfileSidebar.tsx
import { Link, useLocation } from 'react-router-dom'
import { ROUTES } from '@/constants/routes'
import type { UserProfile } from '../profile/ProfilePage'
import styles from './ProfileSidebar.module.css'

const menuItems = [
  { key: 'info', icon: '👤', label: 'Thông tin cá nhân', path: ROUTES.profile },
  { key: 'diet', icon: '🥗', label: 'Chế độ ăn', path: ROUTES.diet },
]

interface Props {
  profile: UserProfile
}

export default function ProfileSidebar({ profile }: Props) {
  const { pathname } = useLocation()
  const initials = `${profile.firstName.charAt(0)}${profile.lastName.charAt(0)}`
  const completedFields = [
    profile.firstName,
    profile.lastName,
    profile.email,
    profile.phone,
    profile.gender,
    profile.height,
    profile.weight,
    profile.activityLevel,
  ].filter(value => value !== '' && value !== null && value !== undefined).length
  const completion = Math.round((completedFields / 8) * 100)

  return (
    <aside className={styles.sidebar}>
      {/* Avatar + info */}
      <div className={styles.userCard}>
        <div className={styles.avatar}>{initials || '?'}</div>
        <div className={styles.userName}>{`${profile.firstName} ${profile.lastName}`.trim()}</div>
        <div className={styles.userEmail}>{profile.email}</div>
      </div>

      {/* Menu */}
      <nav className={styles.menu}>
        {menuItems.map(item => (
          <Link
            key={item.key}
            to={item.path}
            className={`${styles.menuItem} ${pathname === item.path ? styles.active : ''}`}
            aria-current={pathname === item.path ? 'page' : undefined}
          >
            <span className={styles.menuIcon}>{item.icon}</span>
            <span className={styles.menuLabel}>{item.label}</span>
            {pathname === item.path && <span className={styles.indicator} />}
          </Link>
        ))}
      </nav>

      {/* Profile completion card */}
      <div className={styles.completionCard}>
        <div className={styles.completionTitle}>Hồ sơ của bạn</div>
        <div className={styles.completionPercent}>{completion}%</div>
        <div className={styles.progressBar}>
          <div className={styles.progressFill} style={{ width: `${completion}%` }} />
        </div>
        <p className={styles.completionText}>
          Thiết lập đầy đủ thông tin để nhận gợi ý chính xác hơn.
        </p>
      </div>
    </aside>
  )
}