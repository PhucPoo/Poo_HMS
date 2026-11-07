// src/pages/user/components/ProfileSidebar.tsx
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ROUTES } from '@/constants/routes'
import AutoDismissMessage from '@/components/common/AutoDismissMessage'
import type { UserProfile } from '../profile/ProfilePage'
import styles from './ProfileSidebar.module.css'

const menuItems = [
  { key: 'info', icon: '👤', label: 'Thông tin cá nhân', path: ROUTES.profile },
  { key: 'diet', icon: '🥗', label: 'Chế độ ăn', path: ROUTES.diet },
  { key: 'password', icon: '🔒', label: 'Đổi mật khẩu', path: ROUTES.password },
]

interface Props {
  profile: UserProfile
  avatar?: string
  onAvatarSave?: (image: File) => Promise<boolean>
}

export default function ProfileSidebar({ profile, avatar, onAvatarSave }: Props) {
  const { pathname } = useLocation()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [selectedImage, setSelectedImage] = useState<File | null>(null)
  const [imageError, setImageError] = useState('')
  const [savingImage, setSavingImage] = useState(false)
  const [previewUrl, setPreviewUrl] = useState('')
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

  useEffect(() => {
    if (!selectedImage) {
      setPreviewUrl('')
      return
    }

    const url = URL.createObjectURL(selectedImage)
    setPreviewUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [selectedImage])

  const handleImageChange = (image: File | undefined) => {
    setImageError('')
    if (!image) return
    if (!['image/jpeg', 'image/png', 'image/gif', 'image/webp'].includes(image.type)) {
      setSelectedImage(null)
      setImageError('Chỉ hỗ trợ ảnh JPEG, PNG, GIF hoặc WebP.')
      return
    }
    if (image.size > 5 * 1024 * 1024) {
      setSelectedImage(null)
      setImageError('Ảnh đại diện không được vượt quá 5 MB.')
      return
    }
    setSelectedImage(image)
  }

  const saveImage = async () => {
    if (!selectedImage || !onAvatarSave) return
    setSavingImage(true)
    try {
      if (await onAvatarSave(selectedImage)) {
        setSelectedImage(null)
        setImageError('')
      }
    } finally {
      setSavingImage(false)
    }
  }

  return (
    <aside className={styles.sidebar}>
      {/* Avatar + info */}
      <div className={styles.userCard}>
        {onAvatarSave ? (
          <>
            <button
              type="button"
              className={styles.avatarButton}
              onClick={() => fileInputRef.current?.click()}
              aria-label="Chọn ảnh đại diện"
              title="Chọn ảnh đại diện"
            >
              {previewUrl || avatar ? (
                <img className={styles.avatarImage} src={previewUrl || avatar} alt="Ảnh đại diện" />
              ) : (
                <span className={styles.avatar}>{initials || '?'}</span>
              )}
              <span className={styles.avatarOverlay}>Đổi ảnh</span>
            </button>
            <input
              ref={fileInputRef}
              className={styles.fileInput}
              type="file"
              accept="image/jpeg,image/png,image/gif,image/webp"
              onChange={(event) => {
                handleImageChange(event.target.files?.[0])
                event.target.value = ''
              }}
              aria-label="Chọn tệp ảnh đại diện"
            />
            {selectedImage && (
              <button
                type="button"
                className={styles.saveAvatarButton}
                onClick={() => void saveImage()}
                disabled={savingImage}
              >
                {savingImage ? 'Đang lưu...' : 'Lưu ảnh'}
              </button>
            )}
            {imageError && (
              <AutoDismissMessage resetKey={imageError}>
                <span className={styles.avatarError} role="alert">{imageError}</span>
              </AutoDismissMessage>
            )}
          </>
        ) : avatar ? (
          <img className={styles.avatarImage} src={avatar} alt="Ảnh đại diện" />
        ) : (
          <div className={styles.avatar}>{initials || '?'}</div>
        )}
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