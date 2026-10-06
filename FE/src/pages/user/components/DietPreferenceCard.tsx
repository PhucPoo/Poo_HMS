// src/pages/user/components/DietPreferenceCard.tsx
import { useState } from 'react'
import { UserProfile } from '../profile/ProfilePage'
import styles from './Card.module.css'

const DIET_TYPES = [
  { value: 'balanced',    label: 'Ăn cân bằng' },
  { value: 'low_carb',    label: 'Ít tinh bột' },
  { value: 'high_protein',label: 'Nhiều protein' },
  { value: 'vegetarian',  label: 'Thuần chay' },
  { value: 'keto',        label: 'Keto' },
]

const PRESET_PREFERENCES = [
  'Món Việt', 'Ít cay', 'Giàu protein', 'Nhiều rau',
  'Ít dầu mỡ', 'Món hấp', 'Đồ biển', 'Không đường',
]

interface Props {
  profile: UserProfile
  onChange: (field: keyof UserProfile, value: UserProfile[keyof UserProfile]) => void
}

export default function DietPreferenceCard({ profile, onChange }: Props) {
  const [allergyInput, setAllergyInput] = useState('')

  const togglePref = (pref: string) => {
    const updated = profile.foodPreferences.includes(pref)
      ? profile.foodPreferences.filter(p => p !== pref)
      : [...profile.foodPreferences, pref]
    onChange('foodPreferences', updated)
  }

  const addAllergy = () => {
    const val = allergyInput.trim()
    if (val && !profile.allergies.includes(val)) {
      onChange('allergies', [...profile.allergies, val])
    }
    setAllergyInput('')
  }

  const removeAllergy = (item: string) => {
    onChange('allergies', profile.allergies.filter(a => a !== item))
  }

  return (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        <div className={styles.cardIconWrap}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2e7d4f" strokeWidth="2">
            <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/>
            <path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zm0 0v7"/>
          </svg>
        </div>
        <div>
          <h2 className={styles.cardTitle}>Chế độ ăn & sở thích</h2>
          <p className={styles.cardSubtitle}>Điều chỉnh thực đơn theo thói quen của bạn</p>
        </div>
      </div>

      <div className={styles.cardBody}>
        {/* Chế độ ăn chính */}
        <div className={styles.formGroup}>
          <label className={styles.label}>Chế độ ăn chính</label>
          <select
            className={styles.select}
            value={profile.dietType}
            onChange={e => onChange('dietType', e.target.value)}
          >
            {DIET_TYPES.map(d => (
              <option key={d.value} value={d.value}>{d.label}</option>
            ))}
          </select>
        </div>

        {/* Sở thích món ăn */}
        <div className={styles.formGroup}>
          <label className={styles.label}>Sở thích món ăn</label>
          <div className={styles.chipGroup}>
            {PRESET_PREFERENCES.map(pref => {
              const active = profile.foodPreferences.includes(pref)
              return (
                <button
                  key={pref}
                  className={`${styles.chip} ${active ? styles.chipActive : ''}`}
                  onClick={() => togglePref(pref)}
                >
                  {active && (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                  )}
                  {pref}
                </button>
              )
            })}
          </div>
        </div>

        {/* Dị ứng */}
        <div className={styles.formGroup}>
          <label className={styles.label}>Dị ứng / cần tránh</label>
          <div className={styles.allergyRow}>
            <input
              className={styles.input}
              value={allergyInput}
              onChange={e => setAllergyInput(e.target.value)}
              placeholder="Nhập thực phẩm cần tránh..."
              onKeyDown={e => e.key === 'Enter' && addAllergy()}
            />
            <button className={styles.addBtn} onClick={addAllergy}>+</button>
          </div>
          <div className={styles.chipGroup} style={{ marginTop: 8 }}>
            {profile.allergies.map(item => (
              <span key={item} className={`${styles.chip} ${styles.chipActive}`}>
                {item}
                <button
                  className={styles.chipRemove}
                  onClick={() => removeAllergy(item)}
                >×</button>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}