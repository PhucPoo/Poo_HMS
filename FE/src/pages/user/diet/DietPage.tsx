import FeedbackToast from '@/components/common/FeedbackToast';
import { toast } from 'sonner';
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { ROUTES } from '@/constants/routes'
import {
  healthProfileApi,
  type HealthConditionOption,
} from '@/services/api/healthProfileApi'
import { userProfileApi } from '@/services/api/userApi'
import { favoritePreferencesApi } from '@/services/api/favoritePreferencesApi'
import { useAutoDismiss } from '@/hooks/useAutoDismiss'
import AutoDismissMessage from '@/components/common/AutoDismissMessage'
import { type UserProfile } from '../profile/ProfilePage'
import ProfileSidebar from '../components/ProfileSidebar'
import DietPreferenceCard from '../components/DietPreferenceCard'
import styles from '../profile/ProfilePage.module.css'

interface DietSettings {
  selectedAllergyIds: number[]
  selectedDiseaseIds: number[]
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
  const { user, isAuthenticated, updateUser } = useAuth()
  const [settings, setSettings] = useState<DietSettings>({
    selectedAllergyIds: [],
    selectedDiseaseIds: [],
  })
  const [selectedAllergies, setSelectedAllergies] = useState<HealthConditionOption[]>([])
  const [selectedDiseases, setSelectedDiseases] = useState<HealthConditionOption[]>([])
  const [allergies, setAllergies] = useState<HealthConditionOption[]>([])
  const [diseases, setDiseases] = useState<HealthConditionOption[]>([])
  const [loadingCatalog, setLoadingCatalog] = useState<'allergies' | 'diseases' | null>(null)
  const [catalogErrors, setCatalogErrors] = useState<Partial<Record<'allergies' | 'diseases', string>>>({})
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [conditionsLoadFailed, setConditionsLoadFailed] = useState(false)
  const [favoriteNames, setFavoriteNames] = useState<string[]>([])
  const [favoritesLoadFailed, setFavoritesLoadFailed] = useState(false)
  const [favoritesSaving, setFavoritesSaving] = useState(false)
  const [activeTab, setActiveTab] = useState<'conditions' | 'favorites'>('conditions')
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  useAutoDismiss(Boolean(successMessage), () => setSuccessMessage(''), successMessage)

  useEffect(() => {
    let active = true
    const loadDietSettings = async () => {
      if (!user || !isAuthenticated || !/^\d+$/.test(user.id)) {
        setErrorMessage('Không xác định được tài khoản để tải dị ứng và bệnh lý.')
        setLoading(false)
        return
      }

      const nameParts = user.fullName.trim().split(/\s+/)
      setProfile({
        firstName: nameParts[0] ?? '',
        lastName: nameParts.slice(1).join(' '),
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
      })

      try {
        const userResponse = await userProfileApi.getProfile(user.id)
        const userData = userResponse.data?.data as UserProfileData | undefined
        if (!userData) throw new Error('API không trả về thông tin người dùng.')

        let healthData: HealthProfileData = {}
        try {
          const healthResponse = await healthProfileApi.getById(user.id)
          healthData = (healthResponse.data?.data ?? {}) as HealthProfileData
        } catch (error) {
          if (!isNotFound(error)) throw error
        }

        if (active) {
          const fullName = (userData.fullName ?? user.fullName).trim()
          const profileNameParts = fullName.split(/\s+/)
          setProfile((current) => current ? {
            ...current,
            firstName: profileNameParts[0] ?? '',
            lastName: profileNameParts.slice(1).join(' '),
            email: userData.email ?? user.email,
            avatar: userData.avatar ?? user.avatar ?? '',
            phone: userData.phone ?? '',
            gender: healthData.gender?.toLowerCase() ?? '',
            dateOfBirth: userData.dateOfBirth?.slice(0, 10) ?? '',
            height: healthData.height ?? '',
            weight: healthData.weight ?? '',
            activityLevel: healthData.activityLevel?.toLowerCase() ?? '',
          } : current)
        }
      } catch (error) {
        if (!active) return
        console.error('Failed to load profile details for diet page:', error)
        setErrorMessage(`Không thể tải một số thông tin hồ sơ. ${getErrorMessage(error)}`)
      }

      try {
        const response = await favoritePreferencesApi.get()
        if (!response.data.success || !Array.isArray(response.data.data)) throw new Error('Dữ liệu sở thích không hợp lệ.')
        if (active) {
          setFavoriteNames(response.data.data.map((item) => item.name))
          setFavoritesLoadFailed(false)
        }
      } catch (error) {
        if (!active) return
        console.error('Failed to load favorites:', error)
        setFavoritesLoadFailed(true)
      }

      try {
        const conditionsResponse = await healthProfileApi.getConditions(user.id)
        const conditions = conditionsResponse.data?.data
        if (!conditionsResponse.data.success || !conditions) {
          throw new Error(conditionsResponse.data.message || 'Không thể tải danh sách dị ứng và bệnh lý.')
        }

        if (active) {
          setSettings({
            selectedAllergyIds: conditions.selectedAllergyIds ?? [],
            selectedDiseaseIds: conditions.selectedDiseaseIds ?? [],
          })
          setSelectedAllergies(conditions.selectedAllergies ?? [])
          setSelectedDiseases(conditions.selectedDiseases ?? [])
          setConditionsLoadFailed(false)
        }
      } catch (error) {
        if (!active) return
        console.error('Failed to load health conditions:', error)
        setSettings({ selectedAllergyIds: [], selectedDiseaseIds: [] })
        setSelectedAllergies([])
        setSelectedDiseases([])
        setConditionsLoadFailed(true)
      } finally {
        if (active) setLoading(false)
      }
    }

    void loadDietSettings()
    return () => {
      active = false
    }
  }, [isAuthenticated, user])

  const handleLoadOptions = async (catalog: 'allergies' | 'diseases') => {
    const options = catalog === 'allergies' ? allergies : diseases
    if (options.length > 0 || loadingCatalog === catalog) return

    setLoadingCatalog(catalog)
    setCatalogErrors((current) => ({ ...current, [catalog]: undefined }))
    try {
      const response = catalog === 'allergies'
        ? await healthProfileApi.getAllergies()
        : await healthProfileApi.getDiseases()
      if (!response.data?.success || !Array.isArray(response.data.data)) {
        throw new Error(response.data?.message || `Không thể tải danh sách ${catalog === 'allergies' ? 'dị ứng' : 'bệnh lý'}.`)
      }

      if (catalog === 'allergies') setAllergies(response.data.data)
      else setDiseases(response.data.data)
    } catch (error) {
      console.error(`Failed to load ${catalog} catalog:`, error)
      setCatalogErrors((current) => ({
        ...current,
        [catalog]: getErrorMessage(error),
      }))
    } finally {
      setLoadingCatalog(null)
    }
  }

  const handleChange = (
    field: keyof DietSettings,
    value: DietSettings[keyof DietSettings],
  ) => {
    setSettings((current) => ({ ...current, [field]: value }))
    const optionMap = new Map(
      [...selectedAllergies, ...selectedDiseases, ...allergies, ...diseases]
        .map((option) => [option.id, option] as const),
    )
    const selectedOptions = value
      .map((id) => optionMap.get(id))
      .filter((option): option is HealthConditionOption => option !== undefined)
    if (field === 'selectedAllergyIds') {
      setSelectedAllergies(selectedOptions)
    } else {
      setSelectedDiseases(selectedOptions)
    }
    setSuccessMessage('')
  }

  const handleSave = async () => {
    if (!user) return
    setSaving(true)
    setErrorMessage('')
    setSuccessMessage('')
    try {
      const response = await healthProfileApi.updateConditions(user.id, {
        allergyIds: settings.selectedAllergyIds,
        diseaseIds: settings.selectedDiseaseIds,
      })
      if (!response.data.success) {
        throw new Error(response.data.message || 'Không thể lưu dị ứng và bệnh lý.')
      }

      const savedConditions = response.data.data
      if (savedConditions) {
        setSettings({
          selectedAllergyIds: savedConditions.selectedAllergyIds ?? [],
          selectedDiseaseIds: savedConditions.selectedDiseaseIds ?? [],
        })
        setSelectedAllergies(savedConditions.selectedAllergies ?? [])
        setSelectedDiseases(savedConditions.selectedDiseases ?? [])
      }
      setSuccessMessage('Cập nhật dị ứng và bệnh lý thành công.')
    } catch (error) {
      console.error('Failed to save health conditions:', error)
      toast.error(`Không thể cập nhật dị ứng và bệnh lý. ${getErrorMessage(error)}`)
    } finally {
      setSaving(false)
    }
  }

  const handleFavoritesSave = async () => {
    setFavoritesSaving(true)
    try {
      const response = await favoritePreferencesApi.replace(favoriteNames)
      if (!response.data.success || !Array.isArray(response.data.data)) throw new Error('Dữ liệu sở thích không hợp lệ.')
      setFavoriteNames(response.data.data.map((item) => item.name))
      setSuccessMessage('Cập nhật món ăn yêu thích thành công.')
    } catch (error) {
      console.error('Failed to save favorites:', error)
      toast.error(`Không thể lưu món ăn yêu thích. ${getErrorMessage(error)}`)
    } finally {
      setFavoritesSaving(false)
    }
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
      updateUser({ avatar })
      setErrorMessage('')
      setSuccessMessage('Cập nhật ảnh đại diện thành công.')
      return true
    } catch (error) {
      console.error('Failed to update avatar:', error)
      toast.error(`Cập nhật ảnh đại diện thất bại. ${getErrorMessage(error)}`)
      return false
    }
  }

  if (!isAuthenticated || !user) {
    return (
      <div className={styles.pageWrapper}>
        <div className={styles.container}>
          <AutoDismissMessage resetKey="diet-login-required">
            <div className={styles.errorBanner}>Vui lòng đăng nhập để cập nhật chế độ ăn.</div>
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
            <h1 className={styles.pageTitle}>Chế độ ăn</h1>
            <p className={styles.pageSubtitle}>Quản lý dị ứng, bệnh lý và món ăn yêu thích.</p>
          </div>
          <Link className={styles.btnCancel} to={ROUTES.profile}>← Về hồ sơ</Link>
        </div>

        {successMessage && <FeedbackToast message={successMessage} type={'success'} />}
        {errorMessage && (
          <AutoDismissMessage resetKey={errorMessage}>
            <div className={styles.errorBanner} role="alert">{errorMessage}</div>
          </AutoDismissMessage>
        )}

        {loading ? (
          <div className={styles.successBanner} role="status">Đang tải chế độ ăn...</div>
        ) : profile ? (
          <div className={styles.layout}>
            <ProfileSidebar
              profile={profile}
              avatar={profile.avatar}
              onAvatarSave={handleAvatarSave}
            />
            <div className={styles.main}>
              <DietPreferenceCard
                activeTab={activeTab}
                onTabChange={setActiveTab}
                allergies={allergies}
                diseases={diseases}
                selectedAllergies={selectedAllergies}
                selectedDiseases={selectedDiseases}
                selectedAllergyIds={settings.selectedAllergyIds}
                selectedDiseaseIds={settings.selectedDiseaseIds}
                onChange={handleChange}
                onLoadOptions={(catalog) => void handleLoadOptions(catalog)}
                loadingCatalog={loadingCatalog}
                catalogErrors={catalogErrors}
                favoriteNames={favoriteNames}
                onFavoritesChange={setFavoriteNames}
                onFavoritesSave={() => void handleFavoritesSave()}
                favoritesSaving={favoritesSaving}
                favoritesLoadFailed={favoritesLoadFailed}
              />
              {activeTab === 'conditions' && <div className={styles.topActions}>
                <button
                  type="button"
                  className={styles.btnSave}
                  onClick={() => void handleSave()}
                  disabled={saving || conditionsLoadFailed}
                >
                  {saving ? 'Đang lưu...' : 'Lưu dị ứng và bệnh lý'}
                </button>
              </div>}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}
