// src/pages/user/components/HealthGoalCard.tsx
import { UserProfile } from '../profile/ProfilePage'
import styles from './Card.module.css'

const GOALS = [
  { key: 'lose_fat',   title: 'Giảm mỡ bụng rõ ràng', sub: 'Giảm 0,3–0,5 kg mỗi tuần', icon: '🔥' },
  { key: 'maintain',   title: 'Duy trì cân nặng',      sub: 'Ăn cân bằng, không tăng cân định kỳ', icon: '⚖️' },
  { key: 'gain_muscle',title: 'Tăng cơ khỏe mạnh',     sub: 'Ưu tiên protein và xây dựng sức mạnh', icon: '💪' },
]

const ACTIVITY_LEVELS = [
  { value: 'sedentary', label: 'Ít vận động' },
  { value: 'light',     label: 'Nhẹ nhàng' },
  { value: 'moderate',  label: 'Vừa phải' },
  { value: 'active',    label: 'Năng động' },
  { value: 'very_active', label: 'Rất năng động' },
]

interface Props {
  profile: UserProfile
  onChange: (field: keyof UserProfile, value: UserProfile[keyof UserProfile]) => void
}

export default function HealthGoalCard({ profile, onChange }: Props) {
  return (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        <div className={styles.cardIconWrap}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2e7d4f" strokeWidth="2">
            <circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/>
            <line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/>
            <line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/>
          </svg>
        </div>
        <div>
          <h2 className={styles.cardTitle}>Mục tiêu sức khỏe</h2>
          <p className={styles.cardSubtitle}>Chọn một mục tiêu ưu tiên</p>
        </div>
      </div>

      <div className={styles.cardBody}>
        {/* Goal options */}
        <div className={styles.goalList}>
          {GOALS.map(g => (
            <button
              key={g.key}
              className={`${styles.goalItem} ${profile.healthGoal === g.key ? styles.goalActive : ''}`}
              onClick={() => onChange('healthGoal', g.key)}
            >
              <span className={styles.goalIcon}>{g.icon}</span>
              <div className={styles.goalText}>
                <span className={styles.goalTitle}>{g.title}</span>
                <span className={styles.goalSub}>{g.sub}</span>
              </div>
              <span className={`${styles.goalRadio} ${profile.healthGoal === g.key ? styles.goalRadioActive : ''}`}>
                {profile.healthGoal === g.key && (
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="white" stroke="none">
                    <circle cx="12" cy="12" r="10"/>
                  </svg>
                )}
              </span>
            </button>
          ))}
        </div>

        {/* Target weight + activity */}
        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label className={styles.label}>Cân nặng mục tiêu</label>
            <div className={styles.inputWrapper}>
              <input
                className={`${styles.input} ${styles.inputUnit}`}
                type="number"
                value={profile.targetWeight}
                onChange={e => onChange('targetWeight', e.target.value === '' ? '' : Number(e.target.value))}
                placeholder="52"
              />
              <span className={styles.unit}>kg</span>
            </div>
          </div>
          <div className={styles.formGroup}>
            <label className={styles.label}>Mức vận động</label>
            <select
              className={styles.select}
              value={profile.activityLevel}
              onChange={e => onChange('activityLevel', e.target.value)}
            >
              {ACTIVITY_LEVELS.map(a => (
                <option key={a.value} value={a.value}>{a.label}</option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </div>
  )
}