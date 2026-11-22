import type { HealthConditionOption } from '@/services/api/healthProfileApi'
import AutoDismissMessage from '@/components/common/AutoDismissMessage'
import styles from './Card.module.css'

interface Props {
  allergies: HealthConditionOption[]
  diseases: HealthConditionOption[]
  selectedAllergies: HealthConditionOption[]
  selectedDiseases: HealthConditionOption[]
  selectedAllergyIds: number[]
  selectedDiseaseIds: number[]
  onChange: (field: 'selectedAllergyIds' | 'selectedDiseaseIds', value: number[]) => void
  onLoadOptions: (catalog: 'allergies' | 'diseases') => void
  loadingCatalog: 'allergies' | 'diseases' | null
  catalogErrors: Partial<Record<'allergies' | 'diseases', string>>
}

export default function DietPreferenceCard({
  allergies,
  diseases,
  selectedAllergies,
  selectedDiseases,
  selectedAllergyIds,
  selectedDiseaseIds,
  onChange,
  onLoadOptions,
  loadingCatalog,
  catalogErrors,
}: Props) {
  const renderConditionSelector = (
    field: 'selectedAllergyIds' | 'selectedDiseaseIds',
    catalog: 'allergies' | 'diseases',
    label: string,
    emptyLabel: string,
    options: HealthConditionOption[],
    selectedOptions: HealthConditionOption[],
    selectedIds: number[],
  ) => {
    const availableOptions = options.filter((option) => !selectedIds.includes(option.id))

    return (
      <div className={styles.formGroup}>
        <label className={styles.label} htmlFor={`profile-${field}`}>{label}</label>
        <select
          id={`profile-${field}`}
          className={styles.select}
          value=""
          onChange={(event) => {
            const id = Number(event.target.value)
            if (Number.isInteger(id) && id > 0 && !selectedIds.includes(id)) {
              onChange(field, [...selectedIds, id])
            }
          }}
          onFocus={() => onLoadOptions(catalog)}
          disabled={loadingCatalog === catalog || (options.length > 0 && availableOptions.length === 0)}
        >
          <option value="">
            {loadingCatalog === catalog
              ? 'Đang tải...'
              : options.length === 0
                ? 'Chọn...'
                : availableOptions.length > 0
                  ? 'Chọn...'
                  : 'Đã chọn hết'}
          </option>
          {availableOptions.map((option) => (
            <option key={option.id} value={option.id}>{option.name}</option>
          ))}
        </select>

        <div>
          <span className={styles.label}>Danh sách {label.toLowerCase()} đã chọn</span>
          {catalogErrors[catalog] && (
            <AutoDismissMessage resetKey={catalogErrors[catalog]}>
              <span className={styles.errorText} role="alert">{catalogErrors[catalog]}</span>
            </AutoDismissMessage>
          )}
          {selectedOptions.length > 0 ? (
            <div className={styles.selectedBox} aria-label={`Danh sách ${label.toLowerCase()} đã chọn`}>
              {selectedOptions.map((option) => (
                <span key={option.id} className={styles.selectedItem}>
                  {option.name}
                  <button
                    className={styles.chipRemove}
                    type="button"
                    onClick={() => onChange(field, selectedIds.filter((id) => id !== option.id))}
                    aria-label={`Xóa ${option.name} khỏi danh sách ${label.toLowerCase()}`}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          ) : (
            <div className={`${styles.selectedBox} ${styles.selectedBoxEmpty}`}>
              <span className={styles.hintText}>{emptyLabel}</span>
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        <div className={styles.cardIconWrap}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2e7d4f" strokeWidth="2">
            <path d="M12 3v18M3 12h18" />
            <circle cx="12" cy="12" r="9" />
          </svg>
        </div>
        <div>
          <h2 className={styles.cardTitle}>Chế độ ăn</h2>
          <p className={styles.cardSubtitle}>Chọn dị ứng thực phẩm và bệnh lý cần lưu ý.</p>
        </div>
      </div>

      <div className={styles.cardBody}>
        <div className={styles.formRow}>
          {renderConditionSelector(
            'selectedAllergyIds',
            'allergies',
            'Dị ứng thực phẩm',
            'Không có dị ứng',
            allergies,
            selectedAllergies,
            selectedAllergyIds,
          )}
          {renderConditionSelector(
            'selectedDiseaseIds',
            'diseases',
            'Bệnh lý',
            'Không có bệnh lý',
            diseases,
            selectedDiseases,
            selectedDiseaseIds,
          )}
        </div>
      </div>
    </div>
  )
}
