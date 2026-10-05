// src/pages/user/ProfilePage.tsx
import { useState } from 'react'
import ProfileSidebar from '../components/ProfileSidebar'
import BasicInfoCard from '../components/BasicInfoCard'
import ChangePasswordCard from '../components/ChangePasswordCard'
import HealthGoalCard from '../components/HealthGoalCard'
import DietPreferenceCard from '../components/DietPreferenceCard'
import styles from './ProfilePage.module.css'

export interface UserProfile {
  firstName: string
  lastName: string
  email: string
  gender: string
  dateOfBirth: string
  height: number | ''
  weight: number | ''
  targetWeight: number | ''
  activityLevel: string
  healthGoal: string
  dietType: string
  foodPreferences: string[]
  allergies: string[]
}

const initialProfile: UserProfile = {
  firstName: 'Nguyễn',
  lastName: 'Văn Anh',
  email: 'nguyenvananh@gmail.com',
  gender: 'female',
  dateOfBirth: '1994-08-18',
  height: 162,
  weight: 56,
  targetWeight: 52,
  activityLevel: 'moderate',
  healthGoal: 'lose_fat',
  dietType: 'balanced',
  foodPreferences: ['Món Việt', 'Ít cay', 'Giàu protein', 'Nhiều rau'],
  allergies: ['Đậu phộng'],
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<UserProfile>(initialProfile)
  const [saving, setSaving] = useState(false)
  const [successMsg, setSuccessMsg] = useState('')

  const handleChange = (field: keyof UserProfile, value: UserProfile[keyof UserProfile]) => {
    setProfile(prev => ({ ...prev, [field]: value }))
  }

  const handleCancel = () => {
    setProfile(initialProfile)
    setSuccessMsg('')
  }

  const handleSave = async () => {
    setSaving(true)
    setSuccessMsg('')
    // TODO: gọi service khi API sẵn sàng
    await new Promise(r => setTimeout(r, 1000))
    setSaving(false)
    setSuccessMsg('Cập nhật hồ sơ thành công!')
    setTimeout(() => setSuccessMsg(''), 3000)
  }

  return (
    <div className={styles.pageWrapper}>
      <div className={styles.container}>
        {/* Header actions */}
        <div className={styles.topBar}>
          <div>
            <h1 className={styles.pageTitle}>Chỉnh sửa hồ sơ</h1>
            <p className={styles.pageSubtitle}>
              Cập nhật thông tin để <strong>ĂN KHỎE</strong> cá nhân hóa hơn cho bạn.
            </p>
          </div>
          <div className={styles.topActions}>
            <button className={styles.btnCancel} onClick={handleCancel}>
              Hủy thay đổi
            </button>
            <button className={styles.btnSave} onClick={handleSave} disabled={saving}>
              {saving ? (
                <span className={styles.loadingDot}>...</span>
              ) : (
                <>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                  Lưu thay đổi
                </>
              )}
            </button>
          </div>
        </div>

        {successMsg && (
          <div className={styles.successBanner}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
            {successMsg}
          </div>
        )}

        {/* Layout */}
        <div className={styles.layout}>
          {/* Sidebar */}
          <ProfileSidebar profile={profile} />

          {/* Main */}
          <div className={styles.main}>
            <div className={styles.row}>
              <BasicInfoCard profile={profile} onChange={handleChange} />
              <HealthGoalCard profile={profile} onChange={handleChange} />
            </div>
            <div className={styles.row}>
              <ChangePasswordCard />
              <DietPreferenceCard profile={profile} onChange={handleChange} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}