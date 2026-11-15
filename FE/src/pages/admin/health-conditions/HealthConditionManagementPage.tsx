import FeedbackToast from '@/components/common/FeedbackToast';
import { confirmAction } from '@/utils/confirm';
import { truncateDescription } from '@/utils/formatters';
import { toast } from 'sonner';
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import AdminLayout from '@/layouts/AdminLayout';
import AdminTitleBar from '@/components/admin/AdminTitleBar';
import CatalogDetailDialog from '@/components/admin/CatalogDetailDialog';
import AutoDismissMessage from '@/components/common/AutoDismissMessage';
import { adminApi, type AdminHealthConditionItem, type HealthConditionCatalogType } from '@/services/api/adminApi';
import { useAutoDismiss } from '@/hooks/useAutoDismiss';
import '@/pages/admin/admin.css';
import './health-condition-management.css';

type CatalogTab = {
  type: HealthConditionCatalogType;
  label: string;
  singular: string;
};

const catalogTabs: CatalogTab[] = [
  { type: 'diseases', label: 'Bệnh lý', singular: 'bệnh lý' },
  { type: 'allergies', label: 'Dị ứng', singular: 'dị ứng' },
];

function getErrorMessage(error: unknown, fallback: string) {
  if (
    typeof error === 'object' &&
    error !== null &&
    'response' in error &&
    typeof error.response === 'object' &&
    error.response !== null &&
    'data' in error.response &&
    typeof error.response.data === 'object' &&
    error.response.data !== null &&
    'message' in error.response.data &&
    typeof error.response.data.message === 'string'
  ) {
    return error.response.data.message;
  }
  return error instanceof Error ? error.message : fallback;
}

export default function HealthConditionManagementPage() {
  const [activeType, setActiveType] = useState<HealthConditionCatalogType>('diseases');
  const [catalogs, setCatalogs] = useState<Record<HealthConditionCatalogType, AdminHealthConditionItem[]>>({
    diseases: [],
    allergies: [],
  });
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [keyword, setKeyword] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<AdminHealthConditionItem | null>(null);
  const [detailItem, setDetailItem] = useState<AdminHealthConditionItem | null>(null);
  const [formName, setFormName] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  useAutoDismiss(Boolean(feedback), () => setFeedback(null), feedback);

  const loadCatalogs = useCallback(async () => {
    setLoading(true);
    setPageError(null);
    try {
      const [diseasesResponse, allergiesResponse] = await Promise.all([
        adminApi.getHealthConditionCatalog('diseases'),
        adminApi.getHealthConditionCatalog('allergies'),
      ]);
      if (!diseasesResponse.data.success || !allergiesResponse.data.success) {
        throw new Error(
          !diseasesResponse.data.success
            ? diseasesResponse.data.message
            : allergiesResponse.data.message,
        );
      }
      setCatalogs({
        diseases: diseasesResponse.data.items ?? [],
        allergies: allergiesResponse.data.items ?? [],
      });
    } catch (error) {
      setPageError(getErrorMessage(error, 'Không thể tải danh mục bệnh lý và dị ứng.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCatalogs();
  }, [loadCatalogs]);

  const activeTab = catalogTabs.find((tab) => tab.type === activeType) ?? catalogTabs[0];
  const currentItems = catalogs[activeType];
  const filteredItems = useMemo(() => {
    const normalizedKeyword = keyword.trim().toLocaleLowerCase('vi');
    if (!normalizedKeyword) return currentItems;
    return currentItems.filter((item) =>
      `${item.name} ${item.description ?? ''}`.toLocaleLowerCase('vi').includes(normalizedKeyword),
    );
  }, [currentItems, keyword]);

  const openCreateModal = () => {
    setEditingItem(null);
    setFormName('');
    setFormDescription('');
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (item: AdminHealthConditionItem) => {
    setEditingItem(item);
    setFormName(item.name);
    setFormDescription(item.description ?? '');
    setFormError(null);
    setModalOpen(true);
  };

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = formName.trim();
    if (!name) {
      setFormError(`Vui lòng nhập tên ${activeTab.singular}.`);
      return;
    }
    if (name.length > 100) {
      setFormError('Tên không được vượt quá 100 ký tự.');
      return;
    }
    if (formDescription.trim().length > 500) {
      setFormError('Mô tả không được vượt quá 500 ký tự.');
      return;
    }

    setActionLoading(true);
    setFormError(null);
    setFeedback(null);
    try {
      const payload = {
        name,
        description: formDescription.trim() || undefined,
      };
      const response = editingItem
        ? await adminApi.updateHealthCondition(activeType, editingItem.id, payload)
        : await adminApi.createHealthCondition(activeType, payload);
      if (!response.data.success) {
        throw new Error(response.data.message || `Không thể lưu ${activeTab.singular}.`);
      }

      setModalOpen(false);
      setFeedback({ type: 'success', message: response.data.message });
      await loadCatalogs();
    } catch (error) {
      toast.error(getErrorMessage(error, `Không thể lưu ${activeTab.singular}.`));
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (item: AdminHealthConditionItem) => {
    if (!await confirmAction(`Bạn có chắc muốn xóa ${activeTab.singular} "${item.name}" không?`)) return;

    setActionLoading(true);
    setFeedback(null);
    try {
      const response = await adminApi.deleteHealthCondition(activeType, item.id);
      if (!response.data.success) {
        throw new Error(response.data.message || `Không thể xóa ${activeTab.singular}.`);
      }
      setFeedback({ type: 'success', message: response.data.message });
      await loadCatalogs();
    } catch (error) {
      setFeedback({
        type: 'error',
        message: getErrorMessage(error, `Không thể xóa ${activeTab.singular}.`),
      });
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <AdminLayout>
      <div className="admin-page-content">
        <AdminTitleBar
          title="Quản lý bệnh lý & dị ứng"
          subtitle="Quản lý danh mục để người dùng khai báo trong hồ sơ sức khỏe."
        />

        {feedback && <FeedbackToast message={feedback.message} type={feedback.type} trigger={feedback} />}

        <div className="health-condition-summary">
          {catalogTabs.map((tab) => (
            <button
              type="button"
              key={tab.type}
              className={`health-condition-summary-card${activeType === tab.type ? ' is-selected' : ''}`}
              onClick={() => {
                setActiveType(tab.type);
                setKeyword('');
                setPageError(null);
              }}
              aria-pressed={activeType === tab.type}
            >
              <span>{tab.label}</span>
              <strong>{catalogs[tab.type].length}</strong>
              <small>Trong danh mục</small>
            </button>
          ))}
        </div>

        <section className="admin-card">
          <div className="admin-card-header health-condition-toolbar">
            <div className="health-condition-tabs" role="tablist" aria-label="Loại danh mục">
              {catalogTabs.map((tab) => (
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeType === tab.type}
                  key={tab.type}
                  className={`health-condition-tab${activeType === tab.type ? ' is-active' : ''}`}
                  onClick={() => {
                    setActiveType(tab.type);
                    setKeyword('');
                    setPageError(null);
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="admin-btn-primary"
              onClick={openCreateModal}
              disabled={actionLoading}
            >
              + Thêm {activeTab.singular}
            </button>
          </div>

          <div className="health-condition-search">
            <div className="admin-search-box">
              <span className="admin-search-box-icon" aria-hidden="true">⌕</span>
              <input
                type="search"
                placeholder={`Tìm theo tên hoặc mô tả ${activeTab.singular}...`}
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
              />
            </div>
          </div>

          {loading ? (
            <div className="admin-widget-loading" role="status">Đang tải danh mục...</div>
          ) : pageError ? (
            <div className="admin-widget-error" role="alert">
              <AutoDismissMessage resetKey={pageError}>
                <span>{pageError}</span>
              </AutoDismissMessage>
              <button type="button" className="admin-btn-secondary" onClick={() => void loadCatalogs()}>
                Thử tải lại
              </button>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="admin-widget-empty">
              <p>{currentItems.length === 0
                ? `Chưa có ${activeTab.singular} nào trong danh mục.`
                : 'Không tìm thấy kết quả phù hợp.'}</p>
            </div>
          ) : (
            <div className="admin-table-container">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>STT</th>
                    <th>Tên {activeTab.singular}</th>
                    <th>Mô tả</th>
                    <th style={{ textAlign: 'right' }}>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredItems.map((item, index) => (
                    <tr key={item.id}>
                      <td style={{ fontWeight: 700, color: '#64748b' }}>{index + 1}</td>
                      <td><span className="admin-table-user-name">{item.name}</span></td>
                      <td className="health-condition-description" title={item.description || undefined}>
                        {item.description ? truncateDescription(item.description) : '—'}
                      </td>
                      <td>
                        <div className="admin-actions-cell" style={{ justifyContent: 'flex-end' }}>
                          <button
                            type="button"
                            className="admin-action-btn"
                            onClick={() => setDetailItem(item)}
                            disabled={actionLoading}
                          >
                            Chi tiết
                          </button>
                          <button
                            type="button"
                            className="admin-action-btn"
                            onClick={() => openEditModal(item)}
                            disabled={actionLoading}
                          >
                            Sửa
                          </button>
                          <button
                            type="button"
                            className="admin-action-btn admin-action-btn-danger"
                            onClick={() => void handleDelete(item)}
                            disabled={actionLoading}
                          >
                            Xóa
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {!loading && !pageError && (
            <div className="admin-pagination">
              <span>Hiển thị {filteredItems.length} / {currentItems.length} mục</span>
            </div>
          )}
        </section>

        {detailItem && (
          <CatalogDetailDialog
            label={activeTab.singular}
            name={detailItem.name}
            description={detailItem.description}
            onClose={() => setDetailItem(null)}
          />
        )}

        {modalOpen && (
          <div className="admin-modal-overlay" onClick={() => !actionLoading && setModalOpen(false)}>
            <form
              className="admin-modal health-condition-modal"
              onSubmit={handleSave}
              onClick={(event) => event.stopPropagation()}
            >
              <div className="admin-modal-header">
                <h2 className="admin-modal-title">
                  {editingItem ? 'Cập nhật' : 'Thêm'} {activeTab.singular}
                </h2>
                <button
                  type="button"
                  className="admin-modal-close-btn"
                  onClick={() => setModalOpen(false)}
                  disabled={actionLoading}
                  aria-label="Đóng"
                >
                  ×
                </button>
              </div>
              <div className="admin-modal-body">
                <label className="admin-form-group">
                  <span className="admin-form-label">Tên {activeTab.singular} <b>*</b></span>
                  <input
                    className="admin-form-input"
                    value={formName}
                    onChange={(event) => setFormName(event.target.value)}
                    maxLength={100}
                    autoFocus
                    required
                  />
                </label>
                <label className="admin-form-group">
                  <span className="admin-form-label">Mô tả</span>
                  <textarea
                    className="admin-form-input admin-form-textarea"
                    value={formDescription}
                    onChange={(event) => setFormDescription(event.target.value)}
                    maxLength={500}
                    rows={4}
                  />
                  <small className="health-condition-character-count">{formDescription.length}/500 ký tự</small>
                </label>
                {formError && (
                  <AutoDismissMessage resetKey={formError}>
                    <div className="health-condition-form-error" role="alert">{formError}</div>
                  </AutoDismissMessage>
                )}
              </div>
              <div className="admin-modal-footer">
                <button
                  type="button"
                  className="admin-btn-secondary"
                  onClick={() => setModalOpen(false)}
                  disabled={actionLoading}
                >
                  Hủy
                </button>
                <button type="submit" className="admin-btn-primary" disabled={actionLoading}>
                  {actionLoading ? 'Đang lưu...' : 'Lưu'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
