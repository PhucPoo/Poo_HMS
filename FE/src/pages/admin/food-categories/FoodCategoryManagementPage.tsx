import FeedbackToast from '@/components/common/FeedbackToast';
import { confirmAction } from '@/utils/confirm';
import { truncateDescription } from '@/utils/formatters';
import { toast } from 'sonner';
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import AdminLayout from '@/layouts/AdminLayout';
import AdminTitleBar from '@/components/admin/AdminTitleBar';
import CatalogDetailDialog from '@/components/admin/CatalogDetailDialog';
import AutoDismissMessage from '@/components/common/AutoDismissMessage';
import { adminApi } from '@/services/api/adminApi';
import type { FoodCategoryDto } from '@/types/admin';
import { useAutoDismiss } from '@/hooks/useAutoDismiss';
import '@/pages/admin/admin.css';
import './food-category-management.css';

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

export default function FoodCategoryManagementPage() {
  const pageSize = 3;
  const [categories, setCategories] = useState<FoodCategoryDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [keyword, setKeyword] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<FoodCategoryDto | null>(null);
  const [detailCategory, setDetailCategory] = useState<FoodCategoryDto | null>(null);
  const [categoryName, setCategoryName] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  useAutoDismiss(Boolean(feedback), () => setFeedback(null), feedback);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setPageError(null);
    try {
      const response = await adminApi.getCategories();
      if (!response.data.success) {
        throw new Error(response.data.message || 'Không thể tải danh mục món ăn.');
      }
      setCategories(response.data.categories ?? []);
    } catch (error) {
      setPageError(getErrorMessage(error, 'Không thể tải danh mục món ăn.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCategories();
  }, [loadCategories]);

  const filteredCategories = useMemo(() => {
    const normalizedKeyword = keyword.trim().toLocaleLowerCase('vi');
    if (!normalizedKeyword) return categories;
    return categories.filter((category) =>
      `${category.categoryName} ${category.description ?? ''}`
        .toLocaleLowerCase('vi')
        .includes(normalizedKeyword),
    );
  }, [categories, keyword]);
  const totalPages = Math.ceil(filteredCategories.length / pageSize);
  const visibleCategories = filteredCategories.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  useEffect(() => {
    setCurrentPage((page) => Math.min(page, Math.max(1, totalPages)));
  }, [totalPages]);

  const openCreateModal = () => {
    setEditingCategory(null);
    setCategoryName('');
    setDescription('');
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (category: FoodCategoryDto) => {
    setEditingCategory(category);
    setCategoryName(category.categoryName);
    setDescription(category.description ?? '');
    setFormError(null);
    setModalOpen(true);
  };

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalizedName = categoryName.trim();
    const normalizedDescription = description.trim();
    if (!normalizedName) {
      setFormError('Vui lòng nhập tên danh mục.');
      return;
    }
    if (categories.some((category) => category.categoryID !== editingCategory?.categoryID &&
      category.categoryName.toLocaleLowerCase('vi') === normalizedName.toLocaleLowerCase('vi'),
    )) {
      setFormError('Tên danh mục này đã tồn tại.');
      return;
    }

    setActionLoading(true);
    setFormError(null);
    setFeedback(null);
    try {
      const payload = {
        categoryName: normalizedName,
        description: normalizedDescription || undefined,
      };
      const response = editingCategory
        ? await adminApi.updateCategory(editingCategory.categoryID, payload)
        : await adminApi.createCategory(payload);
      if (!response.data.success) {
        throw new Error(response.data.message || 'Không thể lưu danh mục.');
      }

      setModalOpen(false);
      setFeedback({ type: 'success', message: response.data.message });
      await loadCategories();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Không thể lưu danh mục.'));
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (category: FoodCategoryDto) => {
    if (!await confirmAction(`Bạn có chắc muốn xóa danh mục "${category.categoryName}" không?`)) return;

    setActionLoading(true);
    setFeedback(null);
    try {
      const response = await adminApi.deleteCategory(category.categoryID);
      if (!response.data.success) {
        throw new Error(response.data.message || 'Không thể xóa danh mục.');
      }
      setFeedback({ type: 'success', message: response.data.message });
      await loadCategories();
    } catch (error) {
      setFeedback({
        type: 'error',
        message: getErrorMessage(error, 'Không thể xóa danh mục.'),
      });
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <AdminLayout>
      <div className="admin-page-content">
        <AdminTitleBar
          title="Quản lý danh mục bữa ăn"
          subtitle="Tổ chức các món ăn theo danh mục để tiện quản lý và lập thực đơn."
        />

        {feedback && <FeedbackToast message={feedback.message} type={feedback.type} trigger={feedback} />}

        <section className="food-category-summary" aria-label="Tổng quan danh mục">
          <div className="food-category-summary-card">
            <span>Tổng số danh mục</span>
            <strong>{categories.length}</strong>
            <small>Danh mục món ăn hiện có</small>
          </div>
        </section>

        <section className="admin-card">
          <div className="admin-card-header food-category-toolbar">
            <div>
              <h2 className="food-category-section-title">Danh sách danh mục</h2>
              <p className="food-category-section-subtitle">Tìm kiếm, thêm, cập nhật hoặc xóa danh mục món ăn.</p>
            </div>
            <button
              type="button"
              className="admin-btn-primary"
              onClick={openCreateModal}
              disabled={actionLoading}
            >
              + Thêm danh mục
            </button>
          </div>

          <div className="food-category-search">
            <div className="admin-search-box">
              <span className="admin-search-box-icon" aria-hidden="true">⌕</span>
              <input
                type="search"
                placeholder="Tìm theo tên hoặc mô tả danh mục..."
                value={keyword}
                onChange={(event) => {
                  setKeyword(event.target.value);
                  setCurrentPage(1);
                }}
                aria-label="Tìm danh mục"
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
              <button type="button" className="admin-btn-secondary" onClick={() => void loadCategories()}>
                Thử tải lại
              </button>
            </div>
          ) : filteredCategories.length === 0 ? (
            <div className="admin-widget-empty">
              <p>{categories.length === 0
                ? 'Chưa có danh mục nào. Hãy thêm danh mục đầu tiên.'
                : 'Không tìm thấy danh mục phù hợp.'}</p>
            </div>
          ) : (
            <div className="admin-table-container">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>STT</th>
                    <th>Tên danh mục</th>
                    <th>Mô tả</th>
                    <th>Ngày tạo</th>
                    <th style={{ textAlign: 'right' }}>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleCategories.map((category, index) => (
                    <tr key={category.categoryID}>
                      <td className="food-category-index">{(currentPage - 1) * pageSize + index + 1}</td>
                      <td><span className="admin-table-user-name">{category.categoryName}</span></td>
                      <td className="food-category-description" title={category.description || undefined}>
                        {category.description ? truncateDescription(category.description) : '—'}
                      </td>
                      <td>{new Date(category.createdAt).toLocaleDateString('vi-VN')}</td>
                      <td>
                        <div className="admin-actions-cell food-category-actions">
                          <button
                            type="button"
                            className="admin-action-btn"
                            onClick={() => setDetailCategory(category)}
                            disabled={actionLoading}
                          >
                            Chi tiết
                          </button>
                          <button
                            type="button"
                            className="admin-action-btn"
                            onClick={() => openEditModal(category)}
                            disabled={actionLoading}
                          >
                            Cập nhật
                          </button>
                          <button
                            type="button"
                            className="admin-action-btn admin-action-btn-danger"
                            onClick={() => void handleDelete(category)}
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
              <span>
                Hiển thị {filteredCategories.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}
                –{Math.min(currentPage * pageSize, filteredCategories.length)} / {filteredCategories.length} danh mục
              </span>
              {totalPages > 1 && (
                <div className="admin-pagination-btns" aria-label="Phân trang danh mục">
                  <button
                    type="button"
                    className="admin-page-btn"
                    onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                    disabled={currentPage === 1}
                    aria-label="Trang trước"
                  >
                    ‹
                  </button>
                  {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
                    <button
                      type="button"
                      key={page}
                      className={`admin-page-btn${currentPage === page ? ' active' : ''}`}
                      onClick={() => setCurrentPage(page)}
                      aria-current={currentPage === page ? 'page' : undefined}
                      aria-label={`Trang ${page}`}
                    >
                      {page}
                    </button>
                  ))}
                  <button
                    type="button"
                    className="admin-page-btn"
                    onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
                    disabled={currentPage === totalPages}
                    aria-label="Trang sau"
                  >
                    ›
                  </button>
                </div>
              )}
            </div>
          )}
        </section>

        {detailCategory && (
          <CatalogDetailDialog
            label="danh mục"
            name={detailCategory.categoryName}
            description={detailCategory.description}
            onClose={() => setDetailCategory(null)}
          >
            <div className="admin-detail-field">
              <span className="admin-detail-label">Ngày tạo</span>
              <span className="admin-detail-value">{new Date(detailCategory.createdAt).toLocaleDateString('vi-VN')}</span>
            </div>
          </CatalogDetailDialog>
        )}

        {modalOpen && (
          <div
            className="admin-modal-overlay"
            onClick={() => !actionLoading && setModalOpen(false)}
          >
            <form
              className="admin-modal food-category-modal"
              onSubmit={handleSave}
              onClick={(event) => event.stopPropagation()}
            >
              <div className="admin-modal-header">
                <h2 className="admin-modal-title">
                  {editingCategory ? 'Cập nhật danh mục bữa ăn' : 'Thêm danh mục bữa ăn'}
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
                  <span className="admin-form-label">Tên danh mục <b>*</b></span>
                  <input
                    className="admin-form-input"
                    value={categoryName}
                    onChange={(event) => setCategoryName(event.target.value)}
                    maxLength={100}
                    autoFocus
                    required
                  />
                </label>
                <label className="admin-form-group">
                  <span className="admin-form-label">Mô tả</span>
                  <textarea
                    className="admin-form-input admin-form-textarea"
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    maxLength={500}
                    rows={4}
                  />
                  <small className="food-category-character-count">{description.length}/500 ký tự</small>
                </label>
                {formError && (
                  <AutoDismissMessage resetKey={formError}>
                    <div className="food-category-form-error" role="alert">{formError}</div>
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
                  {actionLoading ? 'Đang lưu...' : editingCategory ? 'Cập nhật danh mục' : 'Lưu danh mục'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
