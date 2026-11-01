import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { ROUTES } from '@/constants/routes'
import { healthProfileApi } from '@/services/api/healthProfileApi'
import type { UserProfile } from '../profile/ProfilePage'
import ProfileSidebar from '../components/ProfileSidebar'
import DietPreferenceCard from '../components/DietPreferenceCard'
import styles from '../profile/ProfilePage.module.css'

type DietSettings = Pick<UserProfile, 'dietType' | 'foodPreferences' | 'allergies'>

interface HealthProfileData {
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

export default function DietPage() {
  const { user, isAuthenticated } = useAuth()
  const [settings, setSettings] = useState<DietSettings>({
    dietType: '',
    foodPreferences: [],
    allergies: [],
  })
  const [profileSummary, setProfileSummary] = useState<UserProfile>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    gender: '',
    dateOfBirth: '',
    height: '',
    weight: '',
    activityLevel: '',
    targetWeight: '',
    healthGoal: '',
    ...settings,
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [hasHealthProfile, setHasHealthProfile] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => {
    let active = true
    const loadDietSettings = async () => {
      if (!user || !isAuthenticated || !/^\d+$/.test(user.id)) {
        setErrorMessage('Không xác định được tài khoản để tải chế độ ăn.')
        setLoading(false)
        return
      }

      try {
        const response = await healthProfileApi.getById(user.id)
        const data = response.data?.data as HealthProfileData | undefined
        if (!data) throw new Error('API không trả về thông tin chế độ ăn.')

        if (active) {
          const nextSettings = {
            dietType: data.dietType ?? '',
            foodPreferences: data.foodPreferences ?? [],
            allergies: data.avoidedIngredients ?? [],
          }
          setSettings(nextSettings)
          setProfileSummary({
            firstName: user.fullName.trim().split(/\s+/)[0] ?? '',
            lastName: user.fullName.trim().split(/\s+/).slice(1).join(' '),
            email: user.email,
            phone: '',
            gender: '',
            dateOfBirth: '',
            height: '',
            weight: '',
            activityLevel: '',
            targetWeight: '',
            healthGoal: '',
            ...nextSettings,
          })
          setHasHealthProfile(true)
        }
      } catch (error) {
        if (!active) return
        if (isNotFound(error)) {
          setErrorMessage('Bạn cần tạo hồ sơ sức khỏe trước khi cập nhật chế độ ăn.')
        } else {
          console.error('Failed to load diet settings:', error)
          setErrorMessage(`Không thể tải chế độ ăn. ${getErrorMessage(error)}`)
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    void loadDietSettings()
    return () => {
      active = false
    }
  }, [isAuthenticated, user])

  const handleChange = (
    field: keyof DietSettings,
    value: DietSettings[keyof DietSettings],
  ) => {
    setSettings((current) => ({ ...current, [field]: value }))
    setSuccessMessage('')
  }

  const handleSave = async () => {
    if (!user || !hasHealthProfile) return
    setSaving(true)
    setErrorMessage('')
    setSuccessMessage('')
    try {
      await healthProfileApi.update(user.id, {
        dietType: settings.dietType,
        foodPreferences: settings.foodPreferences,
        avoidedIngredients: settings.allergies,
      })
      setSuccessMessage('Cập nhật chế độ ăn thành công.')
    } catch (error) {
      console.error('Failed to save diet settings:', error)
      setErrorMessage(`Không thể cập nhật chế độ ăn. ${getErrorMessage(error)}`)
    } finally {
      setSaving(false)
    }
  }

  if (!isAuthenticated || !user) {
    return (
      <div className={styles.pageWrapper}>
        <div className={styles.container}>
          <div className={styles.errorBanner}>Vui lòng đăng nhập để cập nhật chế độ ăn.</div>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.pageWrapper}>
      <div className={styles.container}>
        <div className={styles.topBar}>
          <div>
            <h1 className={styles.pageTitle}>Chế độ ăn</h1>
            <p className={styles.pageSubtitle}>Cập nhật chế độ ăn, sở thích và nguyên liệu cần tránh.</p>
          </div>
          <Link className={styles.btnCancel} to={ROUTES.profile}>← Về hồ sơ</Link>
        </div>

        {successMessage && <div className={styles.successBanner} role="status">{successMessage}</div>}
        {errorMessage && (
          <div className={styles.errorBanner} role="alert">
            {errorMessage}
            {!hasHealthProfile && !loading && (
              <> <Link to={ROUTES.health}>Tạo hồ sơ sức khỏe</Link></>
            )}
          </div>
        )}

        {loading ? (
          <div className={styles.successBanner} role="status">Đang tải chế độ ăn...</div>
        ) : hasHealthProfile ? (
          <div className={styles.layout}>
            <ProfileSidebar profile={profileSummary} />
            <div className={styles.main}>
              <DietPreferenceCard profile={settings} onChange={handleChange} />
              <div className={styles.topActions}>
                <button
                  type="button"
                  className={styles.btnSave}
                  onClick={() => void handleSave()}
                  disabled={saving}
                >
                  {saving ? 'Đang lưu...' : 'Lưu chế độ ăn'}
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}
