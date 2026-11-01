import { useState } from 'react'
import { UserProfile } from '../profile/ProfilePage'
import styles from './Card.module.css'

interface Props {
  profile: UserProfile
  onChange: (field: keyof UserProfile, value: UserProfile[keyof UserProfile]) => void
}

interface Errors {
  firstName?: string
  lastName?: string
  height?: string
  weight?: string
}

export default function BasicInfoCard({ profile, onChange }: Props) {
  const [errors, setErrors] = useState<Errors>({})

  const handleField = (field: keyof Errors, value: string) => {
    let message = ''
    if (field === 'firstName' && !value.trim()) message = 'Họ không được rỗng.'
    if (field === 'lastName' && !value.trim()) message = 'Tên không được rỗng.'
    if (field === 'height' && value && (!Number.isFinite(Number(value)) || Number(value) <= 0)) {
      message = 'Chiều cao không hợp lệ.'
    }
    if (field === 'weight' && value && (!Number.isFinite(Number(value)) || Number(value) <= 0)) {
      message = 'Cân nặng không hợp lệ.'
    }
    setErrors(previous => ({ ...previous, [field]: message }))
    onChange(
      field,
      field === 'height' || field === 'weight'
        ? value === '' ? '' : Number(value)
        : value
    )
  }

  return (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        <div className={styles.cardIconWrap}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2e7d4f" strokeWidth="2">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
          </svg>
        </div>
        <div>
          <h2 className={styles.cardTitle}>Thông tin cơ bản</h2>
          <p className={styles.cardSubtitle}>Thông tin này giúp chúng tôi hiểu rõ hơn về bạn.</p>
        </div>
      </div>

      <div className={styles.cardBody}>
        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label className={styles.label} htmlFor="profile-first-name">Họ</label>
            <input
              id="profile-first-name"
              className={`${styles.input} ${errors.firstName ? styles.inputError : ''}`}
              value={profile.firstName}
              onChange={event => handleField('firstName', event.target.value)}
              placeholder="Nguyễn"
            />
            {errors.firstName && <span className={styles.errorText}>{errors.firstName}</span>}
          </div>
          <div className={styles.formGroup}>
            <label className={styles.label} htmlFor="profile-last-name">Tên</label>
            <input
              id="profile-last-name"
              className={`${styles.input} ${errors.lastName ? styles.inputError : ''}`}
              value={profile.lastName}
              onChange={event => handleField('lastName', event.target.value)}
              placeholder="Văn Anh"
            />
            {errors.lastName && <span className={styles.errorText}>{errors.lastName}</span>}
          </div>
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label} htmlFor="profile-email">Email</label>
          <div className={styles.inputWrapper}>
            <svg className={styles.inputIcon} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="2" y="4" width="20" height="16" rx="2" />
              <path d="m22 7-10 7L2 7" />
            </svg>
            <input
              id="profile-email"
              className={`${styles.input} ${styles.inputWithIcon}`}
              type="email"
              value={profile.email}
              readOnly
            />
          </div>
          <span className={styles.hintText}>Email được quản lý trong thông tin tài khoản.</span>
        </div>

        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label className={styles.label} htmlFor="profile-gender">Giới tính</label>
            <select
              id="profile-gender"
              className={styles.select}
              value={profile.gender}
              onChange={event => onChange('gender', event.target.value)}
            >
              <option value="">Chưa cập nhật</option>
              <option value="male">Nam</option>
              <option value="female">Nữ</option>
              <option value="other">Khác</option>
            </select>
          </div>
          <div className={styles.formGroup}>
            <label className={styles.label} htmlFor="profile-date-of-birth">Ngày sinh</label>
            <input
              id="profile-date-of-birth"
              className={styles.input}
              type="date"
              value={profile.dateOfBirth}
              max={new Date().toISOString().slice(0, 10)}
              onChange={event => onChange('dateOfBirth', event.target.value)}
            />
          </div>
        </div>

        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label className={styles.label} htmlFor="profile-height">Chiều cao</label>
            <div className={styles.inputWrapper}>
              <input
                id="profile-height"
                className={`${styles.input} ${styles.inputUnit} ${errors.height ? styles.inputError : ''}`}
                type="number"
                value={profile.height}
                onChange={event => handleField('height', event.target.value)}
                placeholder="162"
              />
              <span className={styles.unit}>cm</span>
            </div>
            {errors.height && <span className={styles.errorText}>{errors.height}</span>}
          </div>
          <div className={styles.formGroup}>
            <label className={styles.label} htmlFor="profile-weight">Cân nặng</label>
            <div className={styles.inputWrapper}>
              <input
                id="profile-weight"
                className={`${styles.input} ${styles.inputUnit} ${errors.weight ? styles.inputError : ''}`}
                type="number"
                value={profile.weight}
                onChange={event => handleField('weight', event.target.value)}
                placeholder="56"
              />
              <span className={styles.unit}>kg</span>
            </div>
            {errors.weight && <span className={styles.errorText}>{errors.weight}</span>}
          </div>
        </div>
      </div>
    </div>
  )
}
