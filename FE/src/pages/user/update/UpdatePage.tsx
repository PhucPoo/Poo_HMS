import { Link } from 'react-router-dom'
import { ROUTES } from '@/constants/routes'
import styles from '../profile/ProfilePage.module.css'

export default function UpdatePage() {
  return (
    <div className={styles.pageWrapper}>
      <div className={styles.container}>
        <div className={styles.topBar}>
          <div>
            <h1 className={styles.pageTitle}>Đang cập nhật</h1>
            <p className={styles.pageSubtitle}>
              Tính năng này chưa sẵn sàng. Bạn vẫn có thể cập nhật hồ sơ hoặc chế độ ăn.
            </p>
          </div>
          <Link className={styles.btnCancel} to={ROUTES.dashboard}>← Về màn hình chính</Link>
        </div>

        <div className={styles.row}>
          <Link className={styles.btnSave} to={ROUTES.profile}>Cập nhật hồ sơ cá nhân</Link>
          <Link className={styles.btnSave} to={ROUTES.diet}>Cập nhật chế độ ăn</Link>
        </div>
      </div>
    </div>
  )
}
