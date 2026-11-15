import { useEffect, useRef, type ReactNode } from 'react';

type CatalogDetailDialogProps = {
  label: string;
  name: string;
  description?: string | null;
  children?: ReactNode;
  onClose: () => void;
};

export default function CatalogDetailDialog({
  label,
  name,
  description,
  children,
  onClose,
}: CatalogDetailDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="admin-modal admin-catalog-detail"
      aria-labelledby="admin-catalog-detail-title"
      onClose={onClose}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.preventDefault();
          dialogRef.current?.close();
        }
      }}
    >
      <div className="admin-modal-header">
        <h2 className="admin-modal-title" id="admin-catalog-detail-title">Chi tiết {label}</h2>
        <button
          type="button"
          className="admin-modal-close-btn"
          aria-label="Đóng"
          onClick={() => dialogRef.current?.close()}
          autoFocus
        >
          ×
        </button>
      </div>
      <div className="admin-modal-body">
        <div className="admin-detail-field">
          <span className="admin-detail-label">Tên {label}</span>
          <span className="admin-detail-value admin-catalog-detail-value">{name}</span>
        </div>
        <div className="admin-detail-field">
          <span className="admin-detail-label">Mô tả</span>
          <span className="admin-detail-value admin-catalog-detail-value">{description || 'Chưa có mô tả.'}</span>
        </div>
        {children}
      </div>
      <div className="admin-modal-footer">
        <button type="button" className="admin-btn-secondary" onClick={() => dialogRef.current?.close()}>
          Đóng
        </button>
      </div>
    </dialog>
  );
}
