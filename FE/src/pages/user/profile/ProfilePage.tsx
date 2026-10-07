import { useEffect, useState } from 'react'
import ProfileSidebar from '../components/ProfileSidebar'
import BasicInfoCard from '../components/BasicInfoCard'
import ChangePasswordCard from '../components/ChangePasswordCard'
import HealthGoalCard from '../components/HealthGoalCard'
import DietPreferenceCard from '../components/DietPreferenceCard'
import styles from './ProfilePage.module.css'

import { useAuth } from '@/contexts/AuthContext'
import { userProfileApi } from '@/services/api/userApi'
import { healthProfileApi } from '@/services/api/healthProfileApi'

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

export default function ProfilePage() {
  const { user, isAuthenticated } = useAuth()

  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [originalProfile, setOriginalProfile] = useState<UserProfile | null>(null)

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [errorMsg, setErrorMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  // =========================
  // GET PROFILE
  // =========================

  useEffect(() => {
    const loadProfile = async () => {
      if (!isAuthenticated || !user) {
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        setErrorMsg('')

        const userId = user.id

        const [userResponse, healthResponse] = await Promise.all([
          userProfileApi.getProfile(userId),
          healthProfileApi.getById(userId),
          ])

        const userData = userResponse.data.data
        const healthData = healthResponse.data.data

        const profileData: UserProfile = {
          firstName: userData.firstName ?? '',
          lastName: userData.lastName ?? '',
          email: userData.email ?? '',
          gender: userData.gender ?? '',
          dateOfBirth: userData.dateOfBirth
            ? userData.dateOfBirth.substring(0, 10)
            : '',

          height: userData.height ?? '',
          weight: userData.weight ?? '',
          targetWeight: userData.targetWeight ?? '',

          activityLevel: healthData.activityLevel ?? '',
          healthGoal: healthData.healthGoal ?? '',
          dietType: healthData.dietType ?? '',

          foodPreferences: healthData.foodPreferences ?? [],
          allergies: healthData.allergies ?? [],
        }

        setProfile(profileData)
        setOriginalProfile(profileData)
      } catch (error) {
        console.error('Failed to load profile:', error)
        setErrorMsg('Không thể tải thông tin hồ sơ.')
      } finally {
        setLoading(false)
      }
    }

    loadProfile()
  }, [user, isAuthenticated])

  // =========================
  // CHANGE PROFILE
  // =========================

  const handleChange = (
    field: keyof UserProfile,
    value: UserProfile[keyof UserProfile]
  ) => {
    setProfile(prev => {
      if (!prev) return prev

      return {
        ...prev,
        [field]: value,
      }
    })
  }

  // =========================
  // CANCEL
  // =========================

  const handleCancel = () => {
    if (!originalProfile) return

    setProfile(originalProfile)
    setSuccessMsg('')
    setErrorMsg('')
  }

  // =========================
  // SAVE PROFILE
  // =========================

  const handleSave = async () => {
    if (!profile || !user) return

    try {
      setSaving(true)
      setSuccessMsg('')
      setErrorMsg('')

      const userId = user.id

      const payload = {
        firstName: profile.firstName,
        lastName: profile.lastName,
        email: profile.email,
        gender: profile.gender,
        dateOfBirth: profile.dateOfBirth || null,
        height: profile.height === '' ? null : profile.height,
        weight: profile.weight === '' ? null : profile.weight,
        targetWeight:
          profile.targetWeight === ''
            ? null
            : profile.targetWeight,
        activityLevel: profile.activityLevel,
        healthGoal: profile.healthGoal,
        dietType: profile.dietType,
        foodPreferences: profile.foodPreferences,
        allergies: profile.allergies,
      }

      const response = await userProfileApi.updateProfile(
        String(userId),
        payload
      )

      const updatedData = response.data

      const updatedProfile: UserProfile = {
        firstName: updatedData.firstName ?? profile.firstName,
        lastName: updatedData.lastName ?? profile.lastName,
        email: updatedData.email ?? profile.email,
        gender: updatedData.gender ?? profile.gender,

        dateOfBirth: updatedData.dateOfBirth
          ? updatedData.dateOfBirth.substring(0, 10)
          : profile.dateOfBirth,

        height: updatedData.height ?? profile.height,
        weight: updatedData.weight ?? profile.weight,
        targetWeight:
          updatedData.targetWeight ?? profile.targetWeight,

        activityLevel:
          updatedData.activityLevel ?? profile.activityLevel,

        healthGoal:
          updatedData.healthGoal ?? profile.healthGoal,

        dietType:
          updatedData.dietType ?? profile.dietType,

        foodPreferences:
          updatedData.foodPreferences ?? profile.foodPreferences,

        allergies:
          updatedData.allergies ?? profile.allergies,
      }

      setProfile(updatedProfile)
      setOriginalProfile(updatedProfile)

      setSuccessMsg('Cập nhật hồ sơ thành công!')

      setTimeout(() => {
        setSuccessMsg('')
      }, 3000)
    } catch (error) {
      console.error('Failed to update profile:', error)
      setErrorMsg('Cập nhật hồ sơ thất bại. Vui lòng thử lại.')
    } finally {
      setSaving(false)
    }
  }

  // =========================
  // NOT AUTHENTICATED
  // =========================

  if (!isAuthenticated || !user) {
    return (
      <div className={styles.pageWrapper}>
        <div className={styles.container}>
          <div className={styles.successBanner}>
            Vui lòng đăng nhập để xem hồ sơ.
          </div>
        </div>
      </div>
    )
  }

  // =========================
  // LOADING
  // =========================

  if (loading) {
    return (
      <div className={styles.pageWrapper}>
        <div className={styles.container}>
          <div className={styles.successBanner}>
            Đang tải thông tin hồ sơ...
          </div>
        </div>
      </div>
    )
  }

  // =========================
  // ERROR / NO PROFILE
  // =========================

  if (!profile) {
    return (
      <div className={styles.pageWrapper}>
        <div className={styles.container}>
          <div className={styles.successBanner}>
            {errorMsg || 'Không tìm thấy thông tin hồ sơ.'}
          </div>
        </div>
      </div>
    )
  }

  // =========================
  // UI
  // =========================

  return (
    <div className={styles.pageWrapper}>
      <div className={styles.container}>

        {/* Header actions */}
        <div className={styles.topBar}>
          <div>
            <h1 className={styles.pageTitle}>
              Chỉnh sửa hồ sơ
            </h1>

            <p className={styles.pageSubtitle}>
              Cập nhật thông tin để{' '}
              <strong>ĂN KHỎE</strong>{' '}
              cá nhân hóa hơn cho bạn.
            </p>
          </div>

          <div className={styles.topActions}>
            <button
              className={styles.btnCancel}
              onClick={handleCancel}
              disabled={saving}
            >
              Hủy thay đổi
            </button>

            <button
              className={styles.btnSave}
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? (
                <span className={styles.loadingDot}>
                  ...
                </span>
              ) : (
                <>
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>

                  Lưu thay đổi
                </>
              )}
            </button>
          </div>
        </div>

        {/* Success */}
        {successMsg && (
          <div className={styles.successBanner}>
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>

            {successMsg}
          </div>
        )}

        {/* Error */}
        {errorMsg && (
          <div className={styles.successBanner}>
            {errorMsg}
          </div>
        )}

        {/* Layout */}
        <div className={styles.layout}>

          {/* Sidebar */}
          <ProfileSidebar profile={profile} />

          {/* Main */}
          <div className={styles.main}>

            <div className={styles.row}>
              <BasicInfoCard
                profile={profile}
                onChange={handleChange}
              />

              <HealthGoalCard
                profile={profile}
                onChange={handleChange}
              />
            </div>

            <div className={styles.row}>
              <ChangePasswordCard />

              <DietPreferenceCard
                profile={profile}
                onChange={handleChange}
              />
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}