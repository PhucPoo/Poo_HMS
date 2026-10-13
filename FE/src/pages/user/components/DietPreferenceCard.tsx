import { UserProfile } from '../profile/ProfilePage'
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
  profile: UserProfile
}

export default function DietPreferenceCard({ profile }: Props) {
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
          <h2 className={styles.cardTitle}>Chế độ ăn & sở thích</h2>
          <p className={styles.cardSubtitle}>Điều chỉnh thực đơn theo thói quen của bạn</p>
        </div>
      </div>

      <div className={styles.cardBody}>
        <div className={styles.formGroup}>
          <label className={styles.label}>Chế độ ăn chính</label>
          <select className={styles.select} value={profile.dietType} disabled>
            <option value="">Chưa cập nhật</option>
            {DIET_TYPES.map(diet => (
              <option key={diet.value} value={diet.value}>{diet.label}</option>
            ))}
          </select>
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>Sở thích món ăn</label>
          <div className={styles.chipGroup}>
            {PRESET_PREFERENCES.map(preference => (
              <button key={preference} className={styles.chip} disabled>
                {preference}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>Dị ứng / cần tránh</label>
          <div className={styles.allergyRow}>
            <input className={styles.input} value="" placeholder="" disabled />
            <button className={styles.addBtn} disabled>+</button>
          </div>
          <div className={styles.chipGroup} style={{ marginTop: 8 }}>
            {profile.allergies.map(item => (
              <span key={item} className={`${styles.chip} ${styles.chipActive}`}>{item}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
