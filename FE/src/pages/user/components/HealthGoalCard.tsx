import type { UserProfile } from '../profile/ProfilePage'
import AutoDismissMessage from '@/components/common/AutoDismissMessage'
import type { GoalOption } from '@/services/api/goalApi'
import styles from './Card.module.css'

const ACTIVITY_LEVELS = [
  { value: 'sedentary', label: 'Ít vận động' },
  { value: 'light', label: 'Nhẹ nhàng' },
  { value: 'moderate', label: 'Vừa phải' },
  { value: 'active', label: 'Năng động' },
  { value: 'extra', label: 'Rất năng động' },
]

interface Props {
  profile: UserProfile
  goals: GoalOption[]
  loadingGoals: boolean
  onChange: (field: keyof UserProfile, value: UserProfile[keyof UserProfile]) => void
}

export default function HealthGoalCard({ profile, goals, loadingGoals, onChange }: Props) {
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
          <p className={styles.cardSubtitle}>Chọn mục tiêu được tải từ hệ thống</p>
        </div>
      </div>

      <div className={styles.cardBody}>
        <div className={styles.goalList} aria-label="Danh sách mục tiêu sức khỏe">
          {loadingGoals ? (
            <p className={styles.hintText} role="status">Đang tải mục tiêu sức khỏe...</p>
          ) : goals.length === 0 ? (
            <AutoDismissMessage resetKey="missing-health-goals">
              <p className={styles.errorText} role="alert">
                Chưa có mục tiêu trong hệ thống. Hãy cập nhật cơ sở dữ liệu rồi tải lại trang.
              </p>
            </AutoDismissMessage>
          ) : goals.map((goal) => {
            const isSelected = profile.healthGoal === String(goal.goalID)
            return (
              <button
                type="button"
                key={goal.goalID}
                className={`${styles.goalItem} ${isSelected ? styles.goalActive : ''}`}
                onClick={() => onChange('healthGoal', String(goal.goalID))}
                aria-pressed={isSelected}
              >
                <span className={styles.goalIcon} aria-hidden="true">🎯</span>
                <div className={styles.goalText}>
                  <span className={styles.goalTitle}>{goal.goalName}</span>
                  {goal.description && <span className={styles.goalSub}>{goal.description}</span>}
                </div>
                <span className={`${styles.goalRadio} ${isSelected ? styles.goalRadioActive : ''}`}>
                  {isSelected && (
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="white" stroke="none">
                      <circle cx="12" cy="12" r="10"/>
                    </svg>
                  )}
                </span>
              </button>
            )
          })}
        </div>

        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label className={styles.label} htmlFor="profile-target-weight">Cân nặng mục tiêu tháng tới</label>
            <div className={styles.inputWrapper}>
              <input
                id="profile-target-weight"
                className={`${styles.input} ${styles.inputUnit}`}
                type="number"
                min="20"
                max="300"
                step="0.1"
                value={profile.targetWeight}
                onChange={(event) => onChange(
                  'targetWeight',
                  event.target.value === '' ? '' : Number(event.target.value),
                )}
                placeholder="Ví dụ: 60"
              />
              <span className={styles.unit}>kg</span>
            </div>
          </div>
          <div className={styles.formGroup}>
            <label className={styles.label} htmlFor="profile-activity-level">Mức vận động</label>
            <select
              id="profile-activity-level"
              className={styles.select}
              value={profile.activityLevel}
              onChange={(event) => onChange('activityLevel', event.target.value)}
            >
              <option value="">Chưa cập nhật</option>
              {ACTIVITY_LEVELS.map((activity) => (
                <option key={activity.value} value={activity.value}>{activity.label}</option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </div>
  )
}
