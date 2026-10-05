// src/pages/user/components/BasicInfoCard.tsx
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
  email?: string
  height?: string
  weight?: string
}

export default function BasicInfoCard({ profile, onChange }: Props) {
  const [errors, setErrors] = useState<Errors>({})

  const validate = (field: keyof Errors, value: string) => {
    let msg = ''
    if (field === 'firstName' && !value.trim()) msg = 'Họ không được rỗng.'
    if (field === 'lastName' && !value.trim()) msg = 'Tên không được rỗng.'
    if (field === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) msg = 'Email không hợp lệ.'
    if (field === 'height' && (isNaN(Number(value)) || Number(value) <= 0)) msg = 'Chiều cao không hợp lệ.'
    if (field === 'weight' && (isNaN(Number(value)) || Number(value) <= 0)) msg = 'Cân nặng không hợp lệ.'
    setErrors(prev => ({ ...prev, [field]: msg }))
  }

  const handleField = (field: keyof UserProfile & keyof Errors, value: string) => {
    validate(field, value)
    if (field === 'height' || field === 'weight') {
      onChange(field, value === '' ? '' : Number(value))
    } else {
      onChange(field, value)
    }
  }

  return (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        <div className={styles.cardIconWrap}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2e7d4f" strokeWidth="2">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
            <circle cx="12" cy="7" r="4"/>
          </svg>
        </div>
        <div>
          <h2 className={styles.cardTitle}>Thông tin cơ bản</h2>
          <p className={styles.cardSubtitle}>Thông tin này giúp chúng tôi hiểu rõ hơn về bạn.</p>
        </div>
      </div>

      <div className={styles.cardBody}>
        {/* Họ + Tên */}
        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label className={styles.label}>Họ</label>
            <input
              className={`${styles.input} ${errors.firstName ? styles.inputError : ''}`}
              value={profile.firstName}
              onChange={e => handleField('firstName', e.target.value)}
              placeholder="Nguyễn"
            />
            {errors.firstName && <span className={styles.errorText}>{errors.firstName}</span>}
          </div>
          <div className={styles.formGroup}>
            <label className={styles.label}>Tên</label>
            <input
              className={`${styles.input} ${errors.lastName ? styles.inputError : ''}`}
              value={profile.lastName}
              onChange={e => handleField('lastName', e.target.value)}
              placeholder="Văn Anh"
            />
            {errors.lastName && <span className={styles.errorText}>{errors.lastName}</span>}
          </div>
        </div>

        {/* Email */}
        <div className={styles.formGroup}>
          <label className={styles.label}>Email</label>
          <div className={styles.inputWrapper}>
            <svg className={styles.inputIcon} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 7L2 7"/>
            </svg>
            <input
              className={`${styles.input} ${styles.inputWithIcon} ${errors.email ? styles.inputError : ''}`}
              type="email"
              value={profile.email}
              onChange={e => handleField('email', e.target.value)}
            />
          </div>
          {errors.email
            ? <span className={styles.errorText}>{errors.email}</span>
            : <span className={styles.hintText}>✓ Email đã được xác minh</span>
          }
        </div>

        {/* Giới tính + Ngày sinh */}
        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label className={styles.label}>Giới tính</label>
            <select
              className={styles.select}
              value={profile.gender}
              onChange={e => onChange('gender', e.target.value)}
            >
              <option value="male">Nam</option>
              <option value="female">Nữ</option>
              <option value="other">Khác</option>
            </select>
          </div>
          <div className={styles.formGroup}>
            <label className={styles.label}>Ngày sinh</label>
            <input
              className={styles.input}
              type="date"
              value={profile.dateOfBirth}
              onChange={e => onChange('dateOfBirth', e.target.value)}
            />
          </div>
        </div>

        {/* Chiều cao + Cân nặng */}
        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label className={styles.label}>Chiều cao</label>
            <div className={styles.inputWrapper}>
              <input
                className={`${styles.input} ${styles.inputUnit} ${errors.height ? styles.inputError : ''}`}
                type="number"
                value={profile.height}
                onChange={e => handleField('height', e.target.value)}
                placeholder="162"
              />
              <span className={styles.unit}>cm</span>
            </div>
            {errors.height && <span className={styles.errorText}>{errors.height}</span>}
          </div>
          <div className={styles.formGroup}>
            <label className={styles.label}>Cân nặng</label>
            <div className={styles.inputWrapper}>
              <input
                className={`${styles.input} ${styles.inputUnit} ${errors.weight ? styles.inputError : ''}`}
                type="number"
                value={profile.weight}
                onChange={e => handleField('weight', e.target.value)}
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