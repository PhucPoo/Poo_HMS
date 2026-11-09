import FeedbackToast from '@/components/common/FeedbackToast';
import { toast } from 'sonner';
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ProfileSidebar from '../components/ProfileSidebar'
import BasicInfoCard from '../components/BasicInfoCard'
import HealthGoalCard from '../components/HealthGoalCard'
import styles from './ProfilePage.module.css'

import { useAuth } from '@/contexts/AuthContext'
import { userProfileApi } from '@/services/api/userApi'
import { healthProfileApi, type HealthProfilePayload } from '@/services/api/healthProfileApi'
import { goalApi, type GoalOption, type UserGoal } from '@/services/api/goalApi'
import { ROUTES } from '@/constants/routes'
import { useAutoDismiss } from '@/hooks/useAutoDismiss'
import AutoDismissMessage from '@/components/common/AutoDismissMessage'

export interface UserProfile {
  firstName: string
  lastName: string
  email: string
  avatar?: string
  phone: string
  gender: string
  dateOfBirth: string
  height: number | ''
  weight: number | ''
  activityLevel: string
  targetWeight: number | ''
  healthGoal: string
  dietType: string
  foodPreferences: string[]
  allergies: string[]
}

interface UserProfileData {
  fullName?: string
  email?: string
  phone?: string | null
  dateOfBirth?: string | null
  avatar?: string | null
}

interface HealthProfileData {
  gender?: string
  height?: number
  weight?: number
  activityLevel?: string
  dietType?: string | null
  foodPreferences?: string[]
  avoidedIngredients?: string[]
}

function isNotFound(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'response' in error &&
    typeof error.response === 'object' &&
    error.response !== null &&
    'status' in error.response &&
    error.response.status === 404
  )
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
    return error.response.data.message
  }
  return 'Vui lòng thử lại sau.'
}

export default function ProfilePage() {
  const { user, isAuthenticated, updateUser } = useAuth()
  const navigate = useNavigate()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [originalProfile, setOriginalProfile] = useState<UserProfile | null>(null)
  const [hasHealthProfile, setHasHealthProfile] = useState(false)
  const [goalOptions, setGoalOptions] = useState<GoalOption[]>([])
  const [loadingGoals, setLoadingGoals] = useState(true)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState('')
  useAutoDismiss(Boolean(successMsg), () => setSuccessMsg(''), successMsg)

  useEffect(() => {
    let active = true

    const loadProfile = async () => {
      if (!isAuthenticated || !user) {
        setLoading(false)
        setLoadingGoals(false)
        return
      }

      if (!/^\d+$/.test(user.id)) {
        setErrorMsg('Không xác định được tài khoản để tải hồ sơ.')
        setLoading(false)
        setLoadingGoals(false)
        return
      }

      setLoading(true)
      setErrorMsg('')

      try {
        const userResponse = await userProfileApi.getProfile(user.id)
        const userData = userResponse.data?.data as UserProfileData | undefined

        if (!userData) {
          throw new Error('API không trả về thông tin người dùng.')
        }

        let healthData: HealthProfileData = {}
        let healthProfileExists = false

        try {
          const healthResponse = await healthProfileApi.getById(user.id)
          healthData = (healthResponse.data?.data ?? {}) as HealthProfileData
          healthProfileExists = true
        } catch (error) {
          if (!isNotFound(error)) {
            throw error
          }
        }

        const goalsResponse = await goalApi.getOptions()
        if (!goalsResponse.data.success) {
          throw new Error('Không thể tải mục tiêu sức khỏe từ máy chủ.')
        }

        let savedGoal: UserGoal | null = null
        try {
          const userGoalResponse = await goalApi.getUserGoal(user.id)
          if (!userGoalResponse.data.success) {
            throw new Error('Không thể tải mục tiêu sức khỏe từ máy chủ.')
          }
          savedGoal = userGoalResponse.data.data
        } catch (error) {
          if (!isNotFound(error)) {
            throw error
          }
        }

        if (!active) return

        const goals = goalsResponse.data.items ?? []
        const profileData: UserProfile = {
          firstName: (userData.fullName ?? user.fullName).trim().split(/\s+/)[0] ?? '',
          lastName: (userData.fullName ?? user.fullName).trim().split(/\s+/).slice(1).join(' '),
          email: userData.email ?? user.email,
          avatar: userData.avatar ?? user.avatar ?? '',
          phone: userData.phone ?? '',
          gender: healthData.gender?.toLowerCase() ?? '',
          dateOfBirth: userData.dateOfBirth?.slice(0, 10) ?? '',
          height: healthData.height ?? '',
          weight: healthData.weight ?? '',
          activityLevel: healthData.activityLevel?.toLowerCase() ?? '',
          targetWeight: savedGoal?.targetWeightKg ?? '',
          healthGoal: savedGoal ? String(savedGoal.goalID) : '',
          dietType: healthData.dietType ?? '',
          foodPreferences: healthData.foodPreferences ?? [],
          allergies: healthData.avoidedIngredients ?? [],
        }

        setProfile(profileData)
        setOriginalProfile(profileData)
        setHasHealthProfile(healthProfileExists)
        setGoalOptions(goals)
      } catch (error) {
        if (!active) return
        console.error('Failed to load profile:', error)
        setErrorMsg(`Không thể tải thông tin hồ sơ. ${getErrorMessage(error)}`)
      } finally {
        if (active) {
          setLoading(false)
          setLoadingGoals(false)
        }
      }
    }

    void loadProfile()
    return () => {
      active = false
    }
  }, [user, isAuthenticated])

  const handleChange = (
    field: keyof UserProfile,
    value: UserProfile[keyof UserProfile]
  ) => {
    setProfile(prev => prev ? { ...prev, [field]: value } : prev)
    setSuccessMsg('')
    setErrorMsg('')
  }

  const handleCancel = () => {
    if (!originalProfile) return
    setProfile(originalProfile)
    setSuccessMsg('')
    setErrorMsg('')
  }

  const handleAvatarSave = async (image: File): Promise<boolean> => {
    if (!user) return false
    try {
      const response = await userProfileApi.updateAvatar(user.id, image)
      const avatar = response.data?.data?.avatar
      if (!response.data?.success || typeof avatar !== 'string' || !avatar.startsWith('data:image/')) {
        throw new Error(response.data?.message || 'Máy chủ không trả về ảnh đại diện đã lưu.')
      }

      setProfile((current) => current ? { ...current, avatar } : current)
      setOriginalProfile((current) => current ? { ...current, avatar } : current)
      updateUser({ avatar })
      setErrorMsg('')
      setSuccessMsg('Cập nhật ảnh đại diện thành công.')
      return true
    } catch (error) {
      console.error('Failed to update avatar:', error)
      toast.error(`Cập nhật ảnh đại diện thất bại. ${getErrorMessage(error)}`)
      return false
    }
  }

  const handleSave = async () => {
    if (!profile || !user) return

    const fullName = `${profile.firstName.trim()} ${profile.lastName.trim()}`.trim()
    if (!fullName) {
      setErrorMsg('Vui lòng nhập họ tên.')
      return
    }
    if (
      profile.height !== '' &&
      (!Number.isFinite(profile.height) || profile.height < 80 || profile.height > 250)
    ) {
      setErrorMsg('Chiều cao cần nằm trong khoảng từ 80 đến 250 cm.')
      return
    }
    if (
      profile.weight !== '' &&
      (!Number.isFinite(profile.weight) || profile.weight < 20 || profile.weight > 300)
    ) {
      setErrorMsg('Cân nặng cần nằm trong khoảng từ 20 đến 300 kg.')
      return
    }
    if (
      profile.targetWeight !== '' &&
      (!Number.isFinite(profile.targetWeight) || profile.targetWeight < 20 || profile.targetWeight > 300)
    ) {
      setErrorMsg('Cân nặng mục tiêu cần nằm trong khoảng từ 20 đến 300 kg.')
      return
    }
    if (profile.targetWeight !== '') {
      if (profile.weight === '') {
        setErrorMsg('Vui lòng cập nhật cân nặng hiện tại trong hồ sơ sức khỏe trước.')
        return
      }
      const monthlyChange = profile.targetWeight - profile.weight
      if (monthlyChange < -5 || monthlyChange > 5) {
        setProfile((current) => current && originalProfile
          ? { ...current, targetWeight: originalProfile.targetWeight }
          : current)
        setErrorMsg('')
        toast.error(
          `Mục tiêu không khả dụng: cân nặng mục tiêu tháng tới chỉ được chênh lệch từ -5 đến +5 kg so với cân nặng hiện tại.`
        )
        return
      }
    }
    if (profile.targetWeight !== '' && !profile.healthGoal) {
      setErrorMsg('Vui lòng chọn mục tiêu sức khỏe trước khi nhập cân nặng mục tiêu.')
      return
    }
    try {
      setSaving(true)
      setSuccessMsg('')
      setErrorMsg('')

      const healthPayload: HealthProfilePayload = {
        gender: profile.gender || undefined,
        height: profile.height === '' ? undefined : profile.height,
        weight: profile.weight === '' ? undefined : profile.weight,
        activityLevel: profile.activityLevel || undefined,
        dietType: profile.dietType,
        foodPreferences: profile.foodPreferences,
        avoidedIngredients: profile.allergies,
      }

      if (hasHealthProfile) {
        await healthProfileApi.update(user.id, healthPayload)
      }

      if (profile.healthGoal) {
        const goalID = Number(profile.healthGoal)
        if (!Number.isInteger(goalID) || !goalOptions.some((goal) => goal.goalID === goalID)) {
          throw new Error('Mục tiêu sức khỏe không hợp lệ. Vui lòng tải lại trang.')
        }
        await goalApi.saveUserGoal(user.id, {
          goalID,
          targetWeightKg: profile.targetWeight === '' ? null : profile.targetWeight,
        })
      }

      await userProfileApi.updateProfile(user.id, {
        fullName,
        phone: profile.phone.trim() || null,
        dateOfBirth: profile.dateOfBirth || null,
      })

      const savedProfile = {
        ...profile,
        firstName: profile.firstName.trim(),
        lastName: profile.lastName.trim(),
      }
      setProfile(savedProfile)
      setOriginalProfile(savedProfile)
      setSuccessMsg(
        hasHealthProfile
          ? 'Cập nhật hồ sơ thành công!'
          : 'Thông tin cá nhân đã được lưu. Hồ sơ sức khỏe chưa được tạo.'
      )
    } catch (error) {
      console.error('Failed to update profile:', error)
      toast.error(`Cập nhật hồ sơ thất bại. ${getErrorMessage(error)}`)
    } finally {
      setSaving(false)
    }
  }

  if (!isAuthenticated || !user) {
    return (
      <div className={styles.pageWrapper}>
        <div className={styles.container}>
          <div className={styles.successBanner}>Vui lòng đăng nhập để xem hồ sơ.</div>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className={styles.pageWrapper}>
        <div className={styles.container}>
          <div className={styles.successBanner}>Đang tải thông tin hồ sơ...</div>
        </div>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className={styles.pageWrapper}>
        <div className={styles.container}>
          <AutoDismissMessage resetKey={errorMsg || 'profile-not-found'}>
            <div className={styles.successBanner}>{errorMsg || 'Không tìm thấy thông tin hồ sơ.'}</div>
          </AutoDismissMessage>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.pageWrapper}>
      <div className={styles.container}>
        <div className={styles.topBar}>
          <div>
            <h1 className={styles.pageTitle}>Chỉnh sửa hồ sơ</h1>
            <p className={styles.pageSubtitle}>
              Cập nhật thông tin cá nhân và sức khỏe của bạn.
            </p>
          </div>

          <div className={styles.topActions}>
            <button
              type="button"
              className={styles.btnCancel}
              onClick={() => navigate(ROUTES.dashboard)}
            >
              ← Về màn hình chính
            </button>
            <button className={styles.btnCancel} onClick={handleCancel} disabled={saving}>
              Hủy thay đổi
            </button>
            <button className={styles.btnSave} onClick={handleSave} disabled={saving}>
              {saving ? <span className={styles.loadingDot}>...</span> : 'Lưu thay đổi'}
            </button>
          </div>
        </div>

        {successMsg && <FeedbackToast message={successMsg} type={'success'} />}
        {errorMsg && (
          <AutoDismissMessage resetKey={errorMsg}>
            <div className={styles.errorBanner} role="alert">{errorMsg}</div>
          </AutoDismissMessage>
        )}

        <div className={styles.layout}>
          <ProfileSidebar
            profile={profile}
            avatar={profile.avatar}
            onAvatarSave={handleAvatarSave}
          />
          <div className={styles.main}>
            <div className={styles.row}>
              <BasicInfoCard profile={profile} onChange={handleChange} />
              <HealthGoalCard
                profile={profile}
                goals={goalOptions}
                loadingGoals={loadingGoals}
                onChange={handleChange}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
