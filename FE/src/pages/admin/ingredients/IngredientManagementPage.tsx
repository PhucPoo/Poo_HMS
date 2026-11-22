import AdminPagination from '@/components/admin/AdminPagination';
import FeedbackToast from '@/components/common/FeedbackToast';
import { confirmAction } from '@/utils/confirm';
import { toast } from 'sonner';
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import AdminLayout from '@/layouts/AdminLayout';
import AdminTitleBar from '@/components/admin/AdminTitleBar';
import CatalogDetailDialog from '@/components/admin/CatalogDetailDialog';
import AutoDismissMessage from '@/components/common/AutoDismissMessage';
import { adminApi } from '@/services/api/adminApi';
import type { AdminIngredientCatalogDto } from '@/types/admin';
import { useAutoDismiss } from '@/hooks/useAutoDismiss';
import '@/pages/admin/admin.css';
import '@/pages/admin/food-categories/food-category-management.css';

const PAGE_SIZE = 6;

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

function formatCalories(value?: number | null) {
  return value == null ? 'Chưa có' : `${value} kcal/100 g`;
}

export default function IngredientManagementPage() {
  const [ingredients, setIngredients] = useState<AdminIngredientCatalogDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [keyword, setKeyword] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingIngredient, setEditingIngredient] = useState<AdminIngredientCatalogDto | null>(null);
  const [detailIngredient, setDetailIngredient] = useState<AdminIngredientCatalogDto | null>(null);
  const [ingredientName, setIngredientName] = useState('');
  const [caloriesPer100g, setCaloriesPer100g] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  useAutoDismiss(Boolean(feedback), () => setFeedback(null), feedback);

  const loadIngredients = useCallback(async () => {
    setLoading(true);
    setPageError(null);
    try {
      const response = await adminApi.getIngredients();
      if (!response.data.success) {
        throw new Error(response.data.message || 'Không thể tải danh sách nguyên liệu.');
      }
      setIngredients(response.data.ingredientCatalog ?? []);
    } catch (error) {
      setPageError(getErrorMessage(error, 'Không thể tải danh sách nguyên liệu.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadIngredients();
  }, [loadIngredients]);

  const filteredIngredients = useMemo(() => {
    const normalizedKeyword = keyword.trim().toLocaleLowerCase('vi');
    if (!normalizedKeyword) return ingredients;
    return ingredients.filter((ingredient) =>
      ingredient.ingredientName.toLocaleLowerCase('vi').includes(normalizedKeyword),
    );
  }, [ingredients, keyword]);
  const totalPages = Math.ceil(filteredIngredients.length / PAGE_SIZE);
  const visibleIngredients = filteredIngredients.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  useEffect(() => {
    setCurrentPage((page) => Math.min(page, Math.max(1, totalPages)));
  }, [totalPages]);

  const openCreateModal = () => {
    setEditingIngredient(null);
    setIngredientName('');
    setCaloriesPer100g('');
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (ingredient: AdminIngredientCatalogDto) => {
    setEditingIngredient(ingredient);
    setIngredientName(ingredient.ingredientName);
    setCaloriesPer100g(ingredient.caloriesPer100g == null ? '' : String(ingredient.caloriesPer100g));
    setFormError(null);
    setModalOpen(true);
  };

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalizedName = ingredientName.trim();
    const calories = Number(caloriesPer100g);
    if (!normalizedName) {
      setFormError('Vui lòng nhập tên nguyên liệu.');
      return;
    }
    if (!caloriesPer100g.trim() || !Number.isFinite(calories) || calories < 0 || calories > 999999.99) {
      setFormError('Calo trên 100 g phải là số từ 0 đến 999999.99.');
      return;
    }
    if (ingredients.some((ingredient) => ingredient.ingredientID !== editingIngredient?.ingredientID &&
      ingredient.ingredientName.toLocaleLowerCase('vi') === normalizedName.toLocaleLowerCase('vi'),
    )) {
      setFormError('Tên nguyên liệu này đã tồn tại.');
      return;
    }

    setActionLoading(true);
    setFormError(null);
    setFeedback(null);
    try {
      const payload = { ingredientName: normalizedName, caloriesPer100g: calories };
      const response = editingIngredient
        ? await adminApi.updateIngredient(editingIngredient.ingredientID, payload)
        : await adminApi.createIngredient(payload);
      if (!response.data.success) {
        throw new Error(response.data.message || 'Không thể lưu nguyên liệu.');
      }

      setModalOpen(false);
      setFeedback({ type: 'success', message: response.data.message });
      await loadIngredients();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Không thể lưu nguyên liệu.'));
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (ingredient: AdminIngredientCatalogDto) => {
    if (!await confirmAction(`Bạn có chắc muốn xóa nguyên liệu "${ingredient.ingredientName}" không?`)) return;

    setActionLoading(true);
    setFeedback(null);
    try {
      const response = await adminApi.deleteIngredient(ingredient.ingredientID);
      if (!response.data.success) {
        throw new Error(response.data.message || 'Không thể xóa nguyên liệu.');
      }
      setFeedback({ type: 'success', message: response.data.message });
      await loadIngredients();
    } catch (error) {
      setFeedback({ type: 'error', message: getErrorMessage(error, 'Không thể xóa nguyên liệu.') });
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <AdminLayout>
      <div className="admin-page-content">
        <AdminTitleBar
          title="Quản lý nguyên liệu"
          subtitle="Thêm, cập nhật hoặc xóa nguyên liệu để chọn khi tạo món ăn."
        />

        {feedback && <FeedbackToast message={feedback.message} type={feedback.type} trigger={feedback} />}

        <section className="admin-card">
          <div className="admin-card-header food-category-toolbar">
            <div>
              <h2 className="food-category-section-title">Danh sách nguyên liệu</h2>
              <p className="food-category-section-subtitle">Tìm kiếm, thêm, cập nhật hoặc xóa nguyên liệu.</p>
            </div>
            <button
              type="button"
              className="admin-btn-primary"
              onClick={openCreateModal}
              disabled={actionLoading}
            >
              + Thêm nguyên liệu
            </button>
          </div>

          <div className="food-category-search">
            <div className="admin-search-box">
              <span className="admin-search-box-icon" aria-hidden="true">⌕</span>
              <input
                type="search"
                placeholder="Tìm theo tên nguyên liệu..."
                value={keyword}
                onChange={(event) => {
                  setKeyword(event.target.value);
                  setCurrentPage(1);
                }}
                aria-label="Tìm nguyên liệu"
              />
            </div>
          </div>

          {loading ? (
            <div className="admin-widget-loading" role="status">Đang tải nguyên liệu...</div>
          ) : pageError ? (
            <div className="admin-widget-error" role="alert">
              <AutoDismissMessage resetKey={pageError}>
                <span>{pageError}</span>
              </AutoDismissMessage>
              <button type="button" className="admin-btn-secondary" onClick={() => void loadIngredients()}>
                Thử tải lại
              </button>
            </div>
          ) : filteredIngredients.length === 0 ? (
            <div className="admin-widget-empty">
              <p>{ingredients.length === 0
                ? 'Chưa có nguyên liệu nào. Hãy thêm nguyên liệu đầu tiên.'
                : 'Không tìm thấy nguyên liệu phù hợp.'}</p>
            </div>
          ) : (
            <div className="admin-table-container">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>STT</th>
                    <th>Tên nguyên liệu</th>
                    <th>Calo / 100 g</th>
                    <th className="ingredient-actions-col">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleIngredients.map((ingredient, index) => (
                    <tr key={ingredient.ingredientID}>
                      <td className="food-category-index">{(currentPage - 1) * PAGE_SIZE + index + 1}</td>
                      <td><span className="admin-table-user-name">{ingredient.ingredientName}</span></td>
                      <td>{formatCalories(ingredient.caloriesPer100g)}</td>
                      <td>
                        <div className="admin-actions-cell food-category-actions">
                          <button
                            type="button"
                            className="admin-action-btn"
                            onClick={() => setDetailIngredient(ingredient)}
                            disabled={actionLoading}
                          >
                            Chi tiết
                          </button>
                          <button
                            type="button"
                            className="admin-action-btn"
                            onClick={() => openEditModal(ingredient)}
                            disabled={actionLoading}
                          >
                            Cập nhật
                          </button>
                          <button
                            type="button"
                            className="admin-action-btn admin-action-btn-danger"
                            onClick={() => void handleDelete(ingredient)}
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
            <div className="ingredient-pagination">
              <AdminPagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
            </div>
          )}
        </section>

        {detailIngredient && (
          <CatalogDetailDialog
            label="nguyên liệu"
            name={detailIngredient.ingredientName}
            onClose={() => setDetailIngredient(null)}
          >
            <div className="admin-detail-field">
              <span className="admin-detail-label">Calo / 100 g</span>
              <span className="admin-detail-value">{formatCalories(detailIngredient.caloriesPer100g)}</span>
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
                  {editingIngredient ? 'Cập nhật nguyên liệu' : 'Thêm nguyên liệu'}
                </h2>
                <button
                  type="button"
                  className="admin-modal-close-btn is-large"
                  onClick={() => setModalOpen(false)}
                  disabled={actionLoading}
                  aria-label="Đóng"
                >
                  ×
                </button>
              </div>
              <div className="admin-modal-body">
                <label className="admin-form-group">
                  <span className="admin-form-label">Tên nguyên liệu <b>*</b></span>
                  <input
                    className="admin-form-input"
                    value={ingredientName}
                    onChange={(event) => setIngredientName(event.target.value)}
                    maxLength={100}
                    autoFocus
                    required
                  />
                </label>
                <label className="admin-form-group">
                  <span className="admin-form-label">Calo trên 100 g (kcal) <b>*</b></span>
                  <input
                    className="admin-form-input"
                    type="number"
                    min="0"
                    max="999999.99"
                    step="0.01"
                    value={caloriesPer100g}
                    onChange={(event) => setCaloriesPer100g(event.target.value)}
                    required
                  />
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
                  {actionLoading ? 'Đang lưu...' : editingIngredient ? 'Cập nhật nguyên liệu' : 'Lưu nguyên liệu'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
