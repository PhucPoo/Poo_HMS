import { useState, type KeyboardEvent } from 'react'
import type { UserProfile } from '../profile/ProfilePage'
import styles from './Card.module.css'

const DIET_TYPES = [
  { value: 'balanced', label: 'Ăn cân bằng' },
  { value: 'low_carb', label: 'Ít tinh bột' },
  { value: 'high_protein', label: 'Nhiều protein' },
  { value: 'vegetarian', label: 'Thuần chay' },
  { value: 'keto', label: 'Keto' },
]

const PRESET_PREFERENCES = [
  'Món Việt', 'Ít cay', 'Giàu protein', 'Nhiều rau',
  'Ít dầu mỡ', 'Món hấp', 'Đồ biển', 'Không đường',
]

interface Props {
  profile: Pick<UserProfile, 'dietType' | 'foodPreferences' | 'allergies'>
  onChange: (
    field: 'dietType' | 'foodPreferences' | 'allergies',
    value: string | string[],
  ) => void
}

export default function DietPreferenceCard({ profile, onChange }: Props) {
  const [allergyInput, setAllergyInput] = useState('')

  const togglePreference = (preference: string) => {
    const updatedPreferences = profile.foodPreferences.includes(preference)
      ? profile.foodPreferences.filter((item) => item !== preference)
      : [...profile.foodPreferences, preference]
    onChange('foodPreferences', updatedPreferences)
  }

  const addAllergy = () => {
    const ingredient = allergyInput.trim()
    if (!ingredient || profile.allergies.some(
      (item) => item.localeCompare(ingredient, 'vi', { sensitivity: 'base' }) === 0,
    )) {
      return
    }

    onChange('allergies', [...profile.allergies, ingredient])
    setAllergyInput('')
  }

  const handleAllergyKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      addAllergy()
    }
  }

  return (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        <div className={styles.cardIconWrap}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2e7d4f" strokeWidth="2">
            <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
            <path d="M7 2v20" />
            <path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zm0 0v7" />
          </svg>
        </div>
        <div>
          <h2 className={styles.cardTitle}>Chế độ ăn &amp; sở thích</h2>
          <p className={styles.cardSubtitle}>Điều chỉnh thực đơn theo thói quen của bạn</p>
        </div>
      </div>

      <div className={styles.cardBody}>
        <div className={styles.formGroup}>
          <label className={styles.label} htmlFor="profile-diet-type">Chế độ ăn chính</label>
          <select
            id="profile-diet-type"
            className={styles.select}
            value={profile.dietType}
            onChange={(event) => onChange('dietType', event.target.value)}
          >
            <option value="">Chưa chọn</option>
            {DIET_TYPES.map((diet) => (
              <option key={diet.value} value={diet.value}>{diet.label}</option>
            ))}
          </select>
        </div>

        <div className={styles.formGroup}>
          <span className={styles.label}>Sở thích món ăn</span>
          <div className={styles.chipGroup}>
            {PRESET_PREFERENCES.map((preference) => {
              const isSelected = profile.foodPreferences.includes(preference)
              return (
                <button
                  key={preference}
                  type="button"
                  className={`${styles.chip} ${isSelected ? styles.chipActive : ''}`}
                  aria-pressed={isSelected}
                  onClick={() => togglePreference(preference)}
                >
                  {isSelected && <span aria-hidden="true">✓</span>}
                  {preference}
                </button>
              )
            })}
          </div>
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label} htmlFor="profile-avoid-ingredient">Dị ứng / cần tránh</label>
          <div className={styles.allergyRow}>
            <input
              id="profile-avoid-ingredient"
              className={styles.input}
              value={allergyInput}
              onChange={(event) => setAllergyInput(event.target.value)}
              onKeyDown={handleAllergyKeyDown}
              placeholder="Ví dụ: đậu phộng, hành lá"
              maxLength={100}
            />
            <button
              className={styles.addBtn}
              type="button"
              onClick={addAllergy}
              disabled={!allergyInput.trim()}
              aria-label="Thêm thành phần cần tránh"
            >
              +
            </button>
          </div>
          {profile.allergies.length > 0 ? (
            <div className={styles.chipGroup} aria-label="Danh sách thành phần cần tránh">
              {profile.allergies.map((item) => (
                <span key={item} className={`${styles.chip} ${styles.chipActive}`}>
                  {item}
                  <button
                    className={styles.chipRemove}
                    type="button"
                    onClick={() => onChange('allergies', profile.allergies.filter((allergy) => allergy !== item))}
                    aria-label={`Xóa ${item} khỏi danh sách cần tránh`}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          ) : (
            <span className={styles.hintText}>Thêm nguyên liệu bạn bị dị ứng hoặc muốn tránh.</span>
          )}
        </div>
        <span className={styles.hintText}>Nhấn nút lưu để áp dụng các lựa chọn.</span>
      </div>
    </div>
  )
}
