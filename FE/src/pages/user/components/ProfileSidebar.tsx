// src/pages/user/components/ProfileSidebar.tsx
import { UserProfile } from '../profile/ProfilePage'
import styles from './ProfileSidebar.module.css'

const menuItems = [
  { key: 'info',     icon: '👤', label: 'Thông tin cá nhân' },
  { key: 'goal',     icon: '🎯', label: 'Mục tiêu sức khỏe' },
  { key: 'diet',     icon: '🥗', label: 'Chế độ ăn' },
  { key: 'notify',   icon: '🔔', label: 'Thông báo' },
  { key: 'security', icon: '🔒', label: 'Bảo mật' },
]

interface Props {
  profile: UserProfile
}

export default function ProfileSidebar({ profile }: Props) {
  const activeKey = 'info'
  const fullName = `${profile.firstName} ${profile.lastName}`

  return (
    <aside className={styles.sidebar}>
      {/* Avatar + info */}
      <div className={styles.userCard}>
        <div className={styles.avatar}>
          {profile.firstName.charAt(0)}{profile.lastName.charAt(0)}
        </div>
        <div className={styles.userName}>{fullName}</div>
        <div className={styles.userEmail}>{profile.email}</div>
        <span className={styles.badge}>GÓI PLUS</span>
      </div>

      {/* Menu */}
      <nav className={styles.menu}>
        {menuItems.map(item => (
          <button
            key={item.key}
            className={`${styles.menuItem} ${item.key === activeKey ? styles.active : ''}`}
          >
            <span className={styles.menuIcon}>{item.icon}</span>
            <span className={styles.menuLabel}>{item.label}</span>
            {item.key === activeKey && <span className={styles.indicator} />}
          </button>
        ))}
      </nav>

      {/* Profile completion card */}
      <div className={styles.completionCard}>
        <div className={styles.completionTitle}>Hồ sơ của bạn</div>
        <div className={styles.completionPercent}>85%</div>
        <div className={styles.progressBar}>
          <div className={styles.progressFill} style={{ width: '85%' }} />
        </div>
        <p className={styles.completionText}>
          Thiết lập đầy đủ thông tin để nhận gợi ý chính xác hơn.
        </p>
      </div>
    </aside>
  )
}