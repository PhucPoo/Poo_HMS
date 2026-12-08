import type { HealthConditionOption } from '@/services/api/healthProfileApi'
import { useRef, useState, type KeyboardEvent } from 'react'
import AutoDismissMessage from '@/components/common/AutoDismissMessage'
import styles from './Card.module.css'

interface Props {
  activeTab: 'conditions' | 'favorites'
  onTabChange: (tab: 'conditions' | 'favorites') => void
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
  favoriteNames: string[]
  onFavoritesChange: (names: string[]) => void
  onFavoritesSave: () => void
  favoritesSaving: boolean
  favoritesLoadFailed: boolean
}

export default function DietPreferenceCard({
  activeTab,
  onTabChange,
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
  favoriteNames,
  onFavoritesChange,
  onFavoritesSave,
  favoritesSaving,
  favoritesLoadFailed,
}: Props) {
  const [favoriteInput, setFavoriteInput] = useState('')
  const [favoriteError, setFavoriteError] = useState('')
  const conditionsTabRef = useRef<HTMLButtonElement>(null)
  const favoritesTabRef = useRef<HTMLButtonElement>(null)
  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    let nextTab: 'conditions' | 'favorites'
    if (event.key === 'Home') nextTab = 'conditions'
    else if (event.key === 'End') nextTab = 'favorites'
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      nextTab = activeTab === 'conditions' ? 'favorites' : 'conditions'
    } else return
    event.preventDefault()
    onTabChange(nextTab)
    if (nextTab === 'conditions') conditionsTabRef.current?.focus()
    else favoritesTabRef.current?.focus()
  }
  const normalize = (value: string) => value.trim().replace(/\s+/g, ' ').normalize('NFC').toUpperCase()
  const addFavorites = () => {
    const names = favoriteInput.split(',').map((name) => name.trim().replace(/\s+/g, ' ').normalize('NFC')).filter(Boolean)
    if (names.length === 0) return true
    const keys = new Set(favoriteNames.map(normalize))
    for (const name of names) {
      if (name.length > 100 || keys.has(normalize(name))) {
        setFavoriteError(name.length > 100 ? 'Mỗi sở thích tối đa 100 ký tự.' : 'Sở thích đã có trong danh sách.')
        return false
      }
      keys.add(normalize(name))
    }
    if (favoriteNames.length + names.length > 100) {
      setFavoriteError('Tối đa 100 sở thích.')
      return false
    }
    onFavoritesChange([...favoriteNames, ...names])
    setFavoriteInput('')
    setFavoriteError('')
    return true
  }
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
      <div className={`${styles.cardHeader} ${styles.dietHeader}`}>
        <div className={styles.dietHeading}>
          <div className={styles.cardIconWrap}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2e7d4f" strokeWidth="2">
              <path d="M12 3v18M3 12h18" />
              <circle cx="12" cy="12" r="9" />
            </svg>
          </div>
          <div>
            <h2 className={styles.cardTitle}>Chế độ ăn</h2>
            <p className={styles.cardSubtitle}>Quản lý dị ứng, bệnh lý và món ăn yêu thích.</p>
          </div>
        </div>
        <div className={styles.dietTabs} role="tablist" aria-label="Phần chế độ ăn">
          <button ref={conditionsTabRef} type="button" role="tab" id="diet-conditions-tab"
            aria-selected={activeTab === 'conditions'} aria-controls="diet-conditions-panel"
            tabIndex={activeTab === 'conditions' ? 0 : -1}
            className={`${styles.dietTab} ${activeTab === 'conditions' ? styles.dietTabActive : ''}`}
            onClick={() => onTabChange('conditions')} onKeyDown={handleTabKeyDown}>
            Bệnh lý
          </button>
          <button ref={favoritesTabRef} type="button" role="tab" id="diet-favorites-tab"
            aria-selected={activeTab === 'favorites'} aria-controls="diet-favorites-panel"
            tabIndex={activeTab === 'favorites' ? 0 : -1}
            className={`${styles.dietTab} ${activeTab === 'favorites' ? styles.dietTabActive : ''}`}
            onClick={() => onTabChange('favorites')} onKeyDown={handleTabKeyDown}>
            Sở thích
          </button>
        </div>
      </div>

      <div className={`${styles.cardBody} ${styles.dietPanel}`} role="tabpanel"
        id="diet-conditions-panel" aria-labelledby="diet-conditions-tab" hidden={activeTab !== 'conditions'}>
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
      <div className={`${styles.cardBody} ${styles.dietPanel}`} role="tabpanel"
        id="diet-favorites-panel" aria-labelledby="diet-favorites-tab" hidden={activeTab !== 'favorites'}>
        <div className={`${styles.formGroup} ${styles.favoriteGroup}`}>
          <label className={styles.label} htmlFor="favorite-foods">Món ăn yêu thích</label>
          <div className={styles.allergyRow}>
            <input
              id="favorite-foods"
              className={styles.input}
              value={favoriteInput}
              placeholder="Nhập món ăn hoặc nguyên liệu bạn yêu thích..."
              disabled={favoritesLoadFailed || favoritesSaving}
              onChange={(event) => {
                setFavoriteInput(event.target.value)
                setFavoriteError('')
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ',') {
                  event.preventDefault()
                  addFavorites()
                }
              }}
            />
            <button type="button" className={styles.addBtn}
              disabled={favoritesLoadFailed || favoritesSaving || !favoriteInput.trim()}
              onClick={() => addFavorites()} aria-label="Thêm món ăn yêu thích">+</button>
          </div>
          <span className={styles.hintText}>Nhấn Enter hoặc dấu phẩy để thêm; sở thích sẽ được tìm trong tên nguyên liệu.</span>
          {favoriteError && <span className={styles.errorText} role="alert">{favoriteError}</span>}
          {favoritesLoadFailed && <span className={styles.errorText} role="alert">Không thể tải sở thích. Vui lòng tải lại trang.</span>}
          <div>
            <span className={styles.label}>Danh sách món ăn yêu thích đã chọn</span>
            <div className={`${styles.selectedBox} ${favoriteNames.length === 0 ? styles.selectedBoxEmpty : ''}`}
              aria-label="Danh sách món ăn yêu thích đã chọn">
              {favoriteNames.length === 0 ? (
                <span className={styles.hintText}>Chưa có món ăn yêu thích</span>
              ) : favoriteNames.map((name) => (
                <span className={styles.selectedItem} key={normalize(name)}>
                  {name}
                  <button type="button" className={styles.chipRemove} disabled={favoritesSaving}
                    onClick={() => onFavoritesChange(favoriteNames.filter((item) => item !== name))}
                    aria-label={`Xóa ${name} khỏi danh sách món ăn yêu thích`}>×</button>
                </span>
              ))}
            </div>
          </div>
          <div>
            <button type="button" className={styles.favoriteSave} disabled={favoritesLoadFailed || favoritesSaving}
              onClick={() => {
                if (favoriteInput.trim()) {
                  setFavoriteError('Nhấn Enter để thêm sở thích trước khi lưu.')
                  return
                }
                onFavoritesSave()
              }}>
              {favoritesSaving ? 'Đang lưu...' : 'Lưu món ăn yêu thích'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
