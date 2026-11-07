// src/pages/user/components/ChangePasswordCard.tsx
import { useState } from 'react'
import styles from './Card.module.css'
import { useAuth } from '@/contexts/AuthContext'
import { userProfileApi } from '@/services/api/userApi'
import { useAutoDismiss } from '@/hooks/useAutoDismiss'
import AutoDismissMessage from '@/components/common/AutoDismissMessage'

interface PwFields {
  current: string
  newPw: string
  confirm: string
}
interface PwErrors {
  current?: string
  newPw?: string
  confirm?: string
}

const EyeIcon = ({ open }: { open: boolean }) =>
  open ? (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
      <line x1="1" y1="1" x2="23" y2="23"/>
    </svg>
  ) : (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
      <circle cx="12" cy="12" r="3"/>
    </svg>
  )

export default function ChangePasswordCard() {
  const { user } = useAuth()
  const [fields, setFields] = useState<PwFields>({ current: '', newPw: '', confirm: '' })
  const [show, setShow] = useState({ current: false, newPw: false, confirm: false })
  const [errors, setErrors] = useState<PwErrors>({})
  const [saved, setSaved] = useState(false)
  useAutoDismiss(saved, () => setSaved(false), saved)
  const [saving, setSaving] = useState(false)
  const [requestError, setRequestError] = useState('')

  const toggleShow = (f: keyof typeof show) => setShow(prev => ({ ...prev, [f]: !prev[f] }))

  const setField = (f: keyof PwFields, v: string) => {
    setFields(prev => ({ ...prev, [f]: v }))
    setErrors(prev => ({ ...prev, [f]: '' }))
    setRequestError('')
    setSaved(false)
  }

  const handleUpdate = async () => {
    const newErrors: PwErrors = {}
    if (!fields.current) newErrors.current = 'Vui lòng nhập mật khẩu hiện tại.'
    if (fields.newPw && fields.newPw === fields.current) {
      newErrors.newPw = 'Mật khẩu mới phải khác mật khẩu hiện tại.'
    } else if (
      fields.newPw.length < 8 ||
      !/\p{Lu}/u.test(fields.newPw) ||
      !/\p{Ll}/u.test(fields.newPw) ||
      !/\p{Nd}/u.test(fields.newPw) ||
      !/[^\p{L}\p{Nd}]/u.test(fields.newPw)
    ) {
      newErrors.newPw = 'Mật khẩu cần ít nhất 8 ký tự, gồm chữ hoa, chữ thường, số và ký tự đặc biệt.'
    }
    if (fields.confirm !== fields.newPw) newErrors.confirm = 'Xác nhận mật khẩu không khớp.'
    setErrors(newErrors)
    if (Object.keys(newErrors).length !== 0) return

    if (!user || !/^\d+$/.test(user.id)) {
      setRequestError('Không xác định được tài khoản để cập nhật mật khẩu.')
      return
    }

    try {
      setSaving(true)
      setRequestError('')
      const response = await userProfileApi.changePassword(user.id, {
        currentPassword: fields.current,
        newPassword: fields.newPw,
      })
      if (response.data?.success === false) {
        throw new Error(response.data.message || 'Không thể cập nhật mật khẩu.')
      }
      setSaved(true)
      setFields({ current: '', newPw: '', confirm: '' })
    } catch (error) {
      const responseMessage =
        typeof error === 'object' && error !== null && 'response' in error &&
        typeof error.response === 'object' && error.response !== null &&
        'data' in error.response && typeof error.response.data === 'object' &&
        error.response.data !== null && 'message' in error.response.data &&
        typeof error.response.data.message === 'string'
          ? error.response.data.message
          : error instanceof Error ? error.message : ''
      setRequestError(responseMessage || 'Đổi mật khẩu thất bại. Vui lòng thử lại.')
    } finally {
      setSaving(false)
    }
  }

  const pwInput = (
    field: keyof PwFields,
    label: string,
    placeholder = '••••••••'
  ) => (
    <div className={styles.formGroup}>
      <label className={styles.label}>{label}</label>
      <div className={styles.inputWrapper}>
        <svg className={styles.inputIcon} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
          <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
        </svg>
        <input
          className={`${styles.input} ${styles.inputWithIcon} ${styles.inputWithIconRight} ${errors[field] ? styles.inputError : ''}`}
          type={show[field] ? 'text' : 'password'}
          autoComplete={field === 'current' ? 'current-password' : 'new-password'}
          value={fields[field]}
          placeholder={placeholder}
          onChange={e => setField(field, e.target.value)}
        />
        <button
          type="button"
          className={styles.eyeBtn}
          onClick={() => toggleShow(field)}
          tabIndex={-1}
        >
          <EyeIcon open={show[field]} />
        </button>
      </div>
      {errors[field] && <span className={styles.errorText}>{errors[field]}</span>}
    </div>
  )

  return (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        <div className={styles.cardIconWrap}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2e7d4f" strokeWidth="2">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
            <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
          </svg>
        </div>
        <div>
          <h2 className={styles.cardTitle}>Đổi mật khẩu</h2>
          <p className={styles.cardSubtitle}>Nên thay đổi mật khẩu định kỳ để bảo vệ tài khoản</p>
        </div>
      </div>

      <div className={styles.cardBody}>
        {saved && (
          <div className={styles.successInline}>✓ Cập nhật mật khẩu thành công!</div>
        )}
        {requestError && (
          <AutoDismissMessage resetKey={requestError}>
            <div className={styles.errorText} role="alert">{requestError}</div>
          </AutoDismissMessage>
        )}

        {pwInput('current', 'Mật khẩu hiện tại')}

        <div className={styles.formRow}>
          {pwInput('newPw', 'Mật khẩu mới', 'Ít nhất 8 ký tự, đủ điều kiện bảo mật')}
          {pwInput('confirm', 'Xác nhận mật khẩu')}
        </div>
        <p className={styles.hintText}>
          Mật khẩu mới cần có ít nhất 8 ký tự, gồm chữ hoa, chữ thường, số và ký tự đặc biệt; không được trùng mật khẩu hiện tại.
        </p>

        <div className={styles.cardFooter}>
          <button className={styles.btnPrimary} onClick={handleUpdate} disabled={saving}>
            {saving ? 'Đang cập nhật...' : 'Cập nhật mật khẩu'}
          </button>
        </div>
      </div>
    </div>
  )
}