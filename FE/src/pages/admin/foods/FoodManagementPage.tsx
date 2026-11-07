import React, { useEffect, useState } from 'react';
import AdminLayout from '@/layouts/AdminLayout';
import AdminTitleBar from '@/components/admin/AdminTitleBar';
import { adminApi } from '@/services/api/adminApi';
import { useAutoDismiss } from '@/hooks/useAutoDismiss';
import AutoDismissMessage from '@/components/common/AutoDismissMessage';
import { AdminFoodDetailDto, AdminFoodDto, FoodCategoryDto } from '@/types/admin';
import '@/pages/admin/admin.css';
import './food-management.css';

interface FoodFormState {
  foodID?: number;
  categoryID: number;
  foodName: string;
  description: string;
  calories: number;
  protein: number;
  carb: number;
  fat: number;
  fiber: number;
  vitaminA: number;
  vitaminC: number;
  vitaminD: number;
  calcium: number;
  iron: number;
  zinc: number;
  magnesium: number;
  image: string;
  cookingTime: number;
  difficulty: string;
  isActive: boolean;
}

const initialFormState: FoodFormState = {
  categoryID: 1,
  foodName: '',
  description: '',
  calories: 0,
  protein: 0,
  carb: 0,
  fat: 0,
  fiber: 0,
  vitaminA: 0,
  vitaminC: 0,
  vitaminD: 0,
  calcium: 0,
  iron: 0,
  zinc: 0,
  magnesium: 0,
  image: '',
  cookingTime: 20,
  difficulty: 'Dễ',
  isActive: true,
};

const nutritionFields: {
  key: 'calories' | 'protein' | 'carb' | 'fat' | 'fiber' | 'vitaminA' | 'vitaminC' | 'vitaminD' | 'calcium' | 'iron' | 'zinc' | 'magnesium';
  label: string;
  unit: string;
}[] = [
  { key: 'calories', label: 'Calories', unit: 'kcal' },
  { key: 'protein', label: 'Protein', unit: 'g' },
  { key: 'carb', label: 'Carbohydrate', unit: 'g' },
  { key: 'fat', label: 'Chất béo', unit: 'g' },
  { key: 'fiber', label: 'Chất xơ', unit: 'g' },
  { key: 'vitaminA', label: 'Vitamin A', unit: 'µg' },
  { key: 'vitaminC', label: 'Vitamin C', unit: 'mg' },
  { key: 'vitaminD', label: 'Vitamin D', unit: 'µg' },
  { key: 'calcium', label: 'Canxi', unit: 'mg' },
  { key: 'iron', label: 'Sắt', unit: 'mg' },
  { key: 'zinc', label: 'Kẽm', unit: 'mg' },
  { key: 'magnesium', label: 'Magie', unit: 'mg' },
];

export const FoodManagementPage: React.FC = () => {
  const [foods, setFoods] = useState<AdminFoodDto[]>([]);
  const [categories, setCategories] = useState<FoodCategoryDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [keyword, setKeyword] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 6;
  const [totalFoods, setTotalFoods] = useState(0);

  // Modals
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingFood, setEditingFood] = useState<AdminFoodDto | null>(null);
  const [formData, setFormData] = useState<FoodFormState>(initialFormState);
  const [deleteConfirmFood, setDeleteConfirmFood] = useState<AdminFoodDto | null>(null);
  const [detailFood, setDetailFood] = useState<AdminFoodDto | AdminFoodDetailDto | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  useAutoDismiss(Boolean(feedbackMessage), () => setFeedbackMessage(null), feedbackMessage);

  const fetchCategories = async () => {
    try {
      const res = await adminApi.getCategories();
      if (res.data.success && res.data.categories) {
        setCategories(res.data.categories);
      }
    } catch (err) {
      console.error('Failed to load food categories:', err);
    }
  };

  const fetchFoods = async () => {
    try {
      setLoading(true);
      setError(null);
      const params: {
        keyword?: string;
        categoryId?: number;
        isActive?: boolean;
        page: number;
        pageSize: number;
      } = { page: currentPage, pageSize };
      if (keyword.trim()) params.keyword = keyword.trim();
      if (categoryFilter !== 'all') params.categoryId = parseInt(categoryFilter, 10);
      if (statusFilter === 'active') params.isActive = true;
      if (statusFilter === 'inactive') params.isActive = false;

      const response = await adminApi.getFoods(params);
      if (response.data.success && response.data.foods) {
        setFoods(response.data.foods);
        const total = response.data.totalCount ?? response.data.foods.length;
        setTotalFoods(total);
        const lastPage = Math.max(1, Math.ceil(total / pageSize));
        if (currentPage > lastPage) setCurrentPage(lastPage);
      } else {
        setFoods([]);
        setTotalFoods(0);
      }
    } catch (err) {
      console.error('Failed to load foods:', err);
      setError('Không thể tải danh sách món ăn từ máy chủ.');
      setFoods([]);
      setTotalFoods(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchFoods();
  }, [categoryFilter, statusFilter, currentPage]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentPage !== 1) {
      setCurrentPage(1);
      return;
    }
    fetchFoods();
  };

  const totalPages = Math.ceil(totalFoods / pageSize) || 1;
  const firstVisiblePage =
    totalPages > 4 && currentPage < totalPages - 3 ? currentPage : Math.max(1, totalPages - 3);
  const visiblePages = Array.from(
    { length: totalPages > 4 && currentPage < totalPages - 3 ? 3 : totalPages - firstVisiblePage + 1 },
    (_, index) => firstVisiblePage + index,
  );

  // Open Create Modal
  const handleOpenCreateModal = () => {
    setEditingFood(null);
    setFormData({
      ...initialFormState,
      categoryID: categories.length > 0 ? categories[0].categoryID : 1,
    });
    setIsFormModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEditModal = (food: AdminFoodDto) => {
    setEditingFood(food);
    setFormData({
      foodID: food.foodID,
      categoryID: food.categoryID,
      foodName: food.foodName,
      description: food.description || '',
      calories: food.calories,
      protein: food.protein,
      carb: food.carb,
      fat: food.fat,
      fiber: food.fiber ?? 0,
      vitaminA: food.vitaminA ?? 0,
      vitaminC: food.vitaminC ?? 0,
      vitaminD: food.vitaminD ?? 0,
      calcium: food.calcium ?? 0,
      iron: food.iron ?? 0,
      zinc: food.zinc ?? 0,
      magnesium: food.magnesium ?? 0,
      image: food.image || '',
      cookingTime: food.cookingTime || 20,
      difficulty: food.difficulty || 'Dễ',
      isActive: food.isActive,
    });
    setIsFormModalOpen(true);
  };

  const handleViewDetails = async (food: AdminFoodDto) => {
    setDetailFood(food);
    setDetailLoading(true);
    setDetailError(null);
    try {
      const response = await adminApi.getFoodById(food.foodID);
      if (!response.data.success || !response.data.foodDetail) {
        throw new Error(response.data.message || 'Không tải được chi tiết món ăn.');
      }
      setDetailFood(response.data.foodDetail);
    } catch (err) {
      console.error('Failed to load food details:', err);
      const message =
        typeof err === 'object' && err !== null &&
        'response' in err && typeof err.response === 'object' && err.response !== null &&
        'data' in err.response && typeof err.response.data === 'object' &&
        err.response.data !== null && 'message' in err.response.data &&
        typeof err.response.data.message === 'string'
          ? err.response.data.message
          : err instanceof Error ? err.message : 'Không thể tải toàn bộ dữ liệu món ăn.';
      setDetailError(message);
    } finally {
      setDetailLoading(false);
    }
  };

  // Save Food (Create / Update)
  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.foodName.trim()) {
      alert('Vui lòng nhập tên món ăn.');
      return;
    }

    try {
      setActionLoading(true);
      if (editingFood) {
        // Update
        const res = await adminApi.updateFood(editingFood.foodID, formData);
        if (res.data.success) {
          setFeedbackMessage({
            type: 'success',
            text: `Đã cập nhật món ăn "${formData.foodName}" thành công.`,
          });
          setIsFormModalOpen(false);
          fetchFoods();
        }
      } else {
        // Create
        const res = await adminApi.createFood(formData);
        if (res.data.success) {
          setFeedbackMessage({
            type: 'success',
            text: `Đã thêm món ăn mới "${formData.foodName}" thành công.`,
          });
          setIsFormModalOpen(false);
          fetchFoods();
        }
      }
    } catch (err) {
      console.error('Failed to save food:', err);
      setFeedbackMessage({
        type: 'error',
        text: 'Có lỗi xảy ra khi lưu món ăn. Vui lòng kiểm tra lại dữ liệu.',
      });
    } finally {
      setActionLoading(false);
    }
  };

  // Toggle Active Status
  const handleToggleStatus = async (food: AdminFoodDto) => {
    try {
      setActionLoading(true);
      const newStatus = !food.isActive;
      const res = await adminApi.toggleFoodStatus(food.foodID, newStatus);
      if (res.data.success) {
        setFeedbackMessage({
          type: 'success',
          text: newStatus
            ? `Đã kích hoạt hiển thị món "${food.foodName}".`
            : `Đã tạm ẩn món "${food.foodName}".`,
        });
        fetchFoods();
      }
    } catch (err) {
      console.error('Failed to toggle food status:', err);
      setFeedbackMessage({
        type: 'error',
        text: 'Không thể thay đổi trạng thái món ăn.',
      });
    } finally {
      setActionLoading(false);
    }
  };

  // Delete Food
  const handleConfirmDelete = async () => {
    if (!deleteConfirmFood) return;
    try {
      setActionLoading(true);
      const res = await adminApi.deleteFood(deleteConfirmFood.foodID);
      if (res.data.success) {
        setFeedbackMessage({
          type: 'success',
          text: `Đã xóa món ăn "${deleteConfirmFood.foodName}" thành công.`,
        });
        setDeleteConfirmFood(null);
        fetchFoods();
      }
    } catch (err) {
      console.error('Failed to delete food:', err);
      setFeedbackMessage({
        type: 'error',
        text: 'Không thể xóa món ăn do ràng buộc dữ liệu hoặc lỗi hệ thống.',
      });
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <AdminLayout>
      <div className="admin-page-content">
        {/* Title and Action Bar */}
        <AdminTitleBar
          title="Quản lý Món ăn & Công thức"
          subtitle="Quản lý danh sách công thức, thành phần dinh dưỡng và định lượng món ăn"
        />

        {/* Feedback Alert */}
        {feedbackMessage && (
          <div
            style={{
              padding: '0.85rem 1.25rem',
              borderRadius: '8px',
              backgroundColor: feedbackMessage.type === 'success' ? '#ecfdf5' : '#fef2f2',
              color: feedbackMessage.type === 'success' ? '#15803d' : '#dc2626',
              border: `1px solid ${feedbackMessage.type === 'success' ? '#a7f3d0' : '#fecaca'}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontWeight: 600,
              fontSize: '0.88rem',
            }}
          >
            <span>{feedbackMessage.text}</span>
            <button
              onClick={() => setFeedbackMessage(null)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1rem', color: 'inherit' }}
            >
              ✕
            </button>
          </div>
        )}

        {/* Action Controls & Table Card */}
        <div className="admin-card">
          <div className="admin-card-header">
            <form onSubmit={handleSearchSubmit} className="admin-filter-bar">
              <div className="admin-search-box">
                <span className="admin-search-box-icon">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                </span>
                <input
                  type="text"
                  placeholder="Tìm theo tên món ăn, mô tả..."
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                />
              </div>

              <select
                className="admin-select"
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="all">Tất cả danh mục</option>
                {categories.map((c) => (
                  <option key={c.categoryID} value={c.categoryID.toString()}>
                    {c.categoryName}
                  </option>
                ))}
              </select>

              <select
                className="admin-select"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="all">Tất cả trạng thái</option>
                <option value="active">Đang hiển thị</option>
                <option value="inactive">Đang ẩn</option>
              </select>

              <button type="submit" className="admin-btn-secondary">
                Tìm kiếm
              </button>

              <button
                type="button"
                className="admin-btn-primary"
                style={{ marginLeft: 'auto' }}
                onClick={handleOpenCreateModal}
              >
                + Thêm món ăn mới
              </button>
            </form>
          </div>

          {/* Table Container */}
          <div className="admin-table-container">
            {loading ? (
              <div className="admin-widget-loading">
                <span>Đang tải danh sách món ăn...</span>
              </div>
            ) : error ? (
              <AutoDismissMessage resetKey={error}>
                <div className="admin-widget-error" style={{ margin: '1rem' }}>
                  <span>{error}</span>
                  <button
                    onClick={fetchFoods}
                    className="admin-btn-secondary"
                    style={{ marginTop: '0.5rem' }}
                  >
                    Thử lại
                  </button>
                </div>
              </AutoDismissMessage>
            ) : foods.length === 0 ? (
              <div className="admin-widget-empty">
                <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="1.5">
                  <path d="M18 2v6a3 3 0 0 1-3 3 3 3 0 0 1-3-3V2" />
                  <path d="M15 2v18" />
                  <path d="M6 2v8a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2V2" />
                  <path d="M8 12v8" />
                </svg>
                <p>Không tìm thấy món ăn nào phù hợp.</p>
              </div>
            ) : (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>STT</th>
                    <th>Món ăn</th>
                    <th>Danh mục</th>
                    <th>Calories</th>
                    <th>Nấu / Độ khó</th>
                    <th>Trạng thái</th>
                    <th>Ngày tạo</th>
                    <th style={{ textAlign: 'right' }}>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {foods.map((food, index) => (
                    <tr key={food.foodID}>
                      <td style={{ fontWeight: 700, color: '#64748b' }}>
                        {(currentPage - 1) * pageSize + index + 1}
                      </td>
                      <td>
                        <div className="admin-table-user-cell">
                          <div className="top-food-img-wrap" style={{ width: 42, height: 42 }}>
                            {food.image ? (
                              <img
                                src={food.image}
                                alt={food.foodName}
                                className="top-food-img"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src =
                                    'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200&auto=format&fit=crop&q=80';
                                }}
                              />
                            ) : (
                              <div className="top-food-placeholder" style={{ fontSize: '1rem' }}>🍽️</div>
                            )}
                          </div>
                          <div>
                            <div className="admin-table-user-name">{food.foodName}</div>
                            {food.description && (
                              <div
                                className="admin-table-user-sub"
                                style={{
                                  maxWidth: 220,
                                  whiteSpace: 'nowrap',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                }}
                              >
                                {food.description}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="top-food-category">{food.categoryName || 'Chung'}</span>
                      </td>
                      <td style={{ fontWeight: 700, color: '#15803d' }}>
                        {Math.round(food.calories)} kcal
                      </td>
                      <td style={{ color: '#64748b', fontSize: '0.82rem' }}>
                        {food.cookingTime ? `${food.cookingTime}p` : '—'} · {food.difficulty || 'Dễ'}
                      </td>
                      <td>
                        <span className={`admin-badge ${food.isActive ? 'badge-active' : 'badge-inactive'}`}>
                          {food.isActive ? 'Hiển thị' : 'Đang ẩn'}
                        </span>
                      </td>
                      <td style={{ color: '#64748b', fontSize: '0.82rem' }}>
                        {new Date(food.createdAt).toLocaleDateString('vi-VN')}
                      </td>
                      <td>
                        <div className="admin-actions-cell" style={{ justifyContent: 'flex-end' }}>
                          <button
                            onClick={() => void handleViewDetails(food)}
                            className="admin-action-btn"
                            title="Xem chi tiết"
                          >
                            Chi tiết
                          </button>

                          <button
                            onClick={() => handleOpenEditModal(food)}
                            className="admin-action-btn"
                            title="Chỉnh sửa công thức"
                          >
                            Sửa
                          </button>

                          <button
                            onClick={() => handleToggleStatus(food)}
                            disabled={actionLoading}
                            className={`admin-action-btn ${food.isActive ? 'admin-action-btn-danger' : ''}`}
                            title={food.isActive ? 'Ẩn món ăn' : 'Hiển thị món ăn'}
                          >
                            {food.isActive ? 'Ẩn' : 'Hiện'}
                          </button>

                          <button
                            onClick={() => setDeleteConfirmFood(food)}
                            className="admin-action-btn admin-action-btn-danger"
                            title="Xóa món ăn"
                          >
                            Xóa
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Pagination Footer */}
          {!loading && totalFoods > 0 && (
            <div className="admin-pagination">
              <div>
                Hiển thị{' '}
                <strong>
                  {Math.min((currentPage - 1) * pageSize + 1, totalFoods)} -{' '}
                  {Math.min(currentPage * pageSize, totalFoods)}
                </strong>{' '}
                trong tổng số <strong>{totalFoods}</strong> món ăn
              </div>

              <div className="admin-pagination-btns">
                <button
                  className="admin-page-btn"
                  disabled={currentPage === 1}
                  aria-label="Trang trước"
                  onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                >
                  ‹
                </button>

                {visiblePages.map((pageNum) => (
                  <button
                    key={pageNum}
                    className={`admin-page-btn ${pageNum === currentPage ? 'active' : ''}`}
                    aria-current={pageNum === currentPage ? 'page' : undefined}
                    onClick={() => setCurrentPage(pageNum)}
                  >
                    {pageNum}
                  </button>
                ))}

                {visiblePages[visiblePages.length - 1] < totalPages && (
                  <>
                    <span className="admin-page-ellipsis" aria-hidden="true">…</span>
                    <button
                      className="admin-page-btn"
                      aria-label={`Trang cuối, trang ${totalPages}`}
                      onClick={() => setCurrentPage(totalPages)}
                    >
                      {totalPages}
                    </button>
                  </>
                )}

                <button
                  className="admin-page-btn"
                  disabled={currentPage === totalPages}
                  aria-label="Trang tiếp theo"
                  onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                >
                  ›
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Modal: Create / Edit Food */}
        {isFormModalOpen && (
          <div className="admin-modal-overlay">
            <div className="admin-modal food-form-modal" onClick={(e) => e.stopPropagation()}>
              <form onSubmit={handleSubmitForm}>
                <div className="admin-modal-header">
                  <h3 className="admin-modal-title">
                    {editingFood ? `Chỉnh sửa món ăn #${editingFood.foodID}` : 'Thêm món ăn mới'}
                  </h3>
                  <button
                    type="button"
                    className="admin-modal-close-btn"
                    onClick={() => setIsFormModalOpen(false)}
                  >
                    ✕
                  </button>
                </div>

                <div className="admin-modal-body">
                  <div className="admin-form-group">
                    <label className="admin-form-label">Tên món ăn *</label>
                    <input
                      type="text"
                      className="admin-form-input"
                      placeholder="Ví dụ: Salad Ức Gà Sốt Mè Rang"
                      value={formData.foodName}
                      onChange={(e) => setFormData({ ...formData, foodName: e.target.value })}
                      required
                    />
                  </div>

                  <div className="food-form-meta-grid">
                    <div className="admin-form-group">
                      <label className="admin-form-label">Danh mục *</label>
                      <select
                        className="admin-select"
                        value={formData.categoryID}
                        onChange={(e) =>
                          setFormData({ ...formData, categoryID: parseInt(e.target.value, 10) })
                        }
                      >
                        {categories.map((c) => (
                          <option key={c.categoryID} value={c.categoryID}>
                            {c.categoryName}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="admin-form-group">
                      <label className="admin-form-label">Ảnh món ăn (URL)</label>
                      <input
                        type="url"
                        className="admin-form-input"
                        placeholder="https://example.com/image.jpg"
                        value={formData.image}
                        onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                      />
                    </div>
                  </div>

                  <section className="food-nutrition-section" aria-labelledby="food-nutrition-heading">
                    <div className="food-nutrition-heading">
                      <h5 id="food-nutrition-heading">Giá trị dinh dưỡng</h5>
                      <span>Trên mỗi khẩu phần</span>
                    </div>
                    <div className="food-nutrition-grid">
                      {nutritionFields.map(({ key, label, unit }) => (
                        <div className="admin-form-group" key={key}>
                          <label className="admin-form-label" htmlFor={`food-${key}`}>
                            {label} <span>({unit})</span>
                          </label>
                          <input
                            id={`food-${key}`}
                            type="number"
                            min="0"
                            step="0.1"
                            className="admin-form-input"
                            value={formData[key]}
                            onChange={(event) =>
                              setFormData({
                                ...formData,
                                [key]: parseFloat(event.target.value) || 0,
                              })
                            }
                          />
                        </div>
                      ))}
                    </div>
                  </section>

                  {/* Cooking & Difficulty */}
                  <div className="food-form-meta-grid">
                    <div className="admin-form-group">
                      <label className="admin-form-label">Thời gian nấu (phút)</label>
                      <input
                        type="number"
                        className="admin-form-input"
                        value={formData.cookingTime}
                        onChange={(e) =>
                          setFormData({ ...formData, cookingTime: parseInt(e.target.value, 10) || 0 })
                        }
                      />
                    </div>

                    <div className="admin-form-group">
                      <label className="admin-form-label">Độ khó</label>
                      <select
                        className="admin-select"
                        value={formData.difficulty}
                        onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
                      >
                        <option value="Dễ">Dễ</option>
                        <option value="Trung bình">Trung bình</option>
                        <option value="Khó">Khó</option>
                      </select>
                    </div>
                  </div>

                  <div className="admin-form-group">
                    <label className="admin-form-label">Mô tả / Hướng dẫn chế biến</label>
                    <textarea
                      rows={3}
                      className="admin-form-textarea"
                      placeholder="Mô tả công thức, cách chế biến và lưu ý..."
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    />
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <input
                      type="checkbox"
                      id="isActiveCheckbox"
                      checked={formData.isActive}
                      onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                      style={{ width: 16, height: 16, accentColor: '#15803d' }}
                    />
                    <label htmlFor="isActiveCheckbox" style={{ fontSize: '0.88rem', fontWeight: 600, color: '#334155' }}>
                      Cho phép hiển thị món ăn cho người dùng
                    </label>
                  </div>
                </div>

                <div className="admin-modal-footer">
                  <button
                    type="button"
                    className="admin-btn-secondary"
                    onClick={() => setIsFormModalOpen(false)}
                    disabled={actionLoading}
                  >
                    Hủy
                  </button>
                  <button type="submit" className="admin-btn-primary" disabled={actionLoading}>
                    {actionLoading ? 'Đang lưu...' : editingFood ? 'Cập nhật món ăn' : 'Tạo món ăn mới'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: View Food Detail */}
        {detailFood && (
          <div className="admin-modal-overlay">
            <div className="admin-modal food-detail-modal" onClick={(e) => e.stopPropagation()}>
              <div className="admin-modal-header">
                <h3 className="admin-modal-title">Chi tiết món ăn #{detailFood.foodID}</h3>
                <button className="admin-modal-close-btn" onClick={() => setDetailFood(null)}>
                  ✕
                </button>
              </div>

              <div className="admin-modal-body">
                {detailError && (
                  <AutoDismissMessage resetKey={detailError}>
                    <div className="food-detail-error" role="alert">{detailError}</div>
                  </AutoDismissMessage>
                )}
                <div className="food-detail-hero">
                  <img
                    src={detailFood.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=300&auto=format&fit=crop&q=80'}
                    alt={detailFood.foodName}
                    className="food-detail-image"
                  />
                  <div className="food-detail-title">
                    <h4>{detailFood.foodName}</h4>
                    <span className="top-food-category">{detailFood.categoryName || 'Chung'}</span>
                    <span className={`admin-badge ${detailFood.isActive ? 'badge-active' : 'badge-inactive'}`}>
                      {detailFood.isActive ? 'Đang hiển thị' : 'Đang ẩn'}
                    </span>
                  </div>
                </div>

                {detailLoading && <p className="food-detail-loading">Đang tải đầy đủ dữ liệu...</p>}

                <section className="food-detail-section">
                  <h4>Mô tả / Hướng dẫn chế biến</h4>
                  <p>{detailFood.description || 'Chưa có mô tả hoặc hướng dẫn chế biến.'}</p>
                </section>

                <section className="food-detail-section">
                  <h4>Thông tin công thức</h4>
                  <div className="admin-detail-grid">
                    <div className="admin-detail-field">
                      <span className="admin-detail-label">Mã món ăn</span>
                      <span className="admin-detail-value">{detailFood.foodID}</span>
                    </div>
                    <div className="admin-detail-field">
                      <span className="admin-detail-label">Mã danh mục</span>
                      <span className="admin-detail-value">{detailFood.categoryID}</span>
                    </div>
                    <div className="admin-detail-field">
                      <span className="admin-detail-label">Thời gian nấu</span>
                      <span className="admin-detail-value">{detailFood.cookingTime != null ? `${detailFood.cookingTime} phút` : 'Chưa cập nhật'}</span>
                    </div>
                    <div className="admin-detail-field">
                      <span className="admin-detail-label">Độ khó</span>
                      <span className="admin-detail-value">{detailFood.difficulty || 'Chưa cập nhật'}</span>
                    </div>
                    <div className="admin-detail-field">
                      <span className="admin-detail-label">Đánh giá trung bình</span>
                      <span className="admin-detail-value">
                        {'averageRating' in detailFood ? `${detailFood.averageRating} / 5` : 'Đang tải...'}
                      </span>
                    </div>
                    <div className="admin-detail-field">
                      <span className="admin-detail-label">Số lượt đánh giá</span>
                      <span className="admin-detail-value">
                        {'reviewCount' in detailFood ? detailFood.reviewCount : 'Đang tải...'}
                      </span>
                    </div>
                    <div className="admin-detail-field">
                      <span className="admin-detail-label">Ngày tạo</span>
                      <span className="admin-detail-value">{new Date(detailFood.createdAt).toLocaleString('vi-VN')}</span>
                    </div>
                    <div className="admin-detail-field">
                      <span className="admin-detail-label">Cập nhật lần cuối</span>
                      <span className="admin-detail-value">
                        {detailFood.updatedAt ? new Date(detailFood.updatedAt).toLocaleString('vi-VN') : 'Chưa cập nhật'}
                      </span>
                    </div>
                  </div>
                </section>

                <section className="food-detail-section">
                  <h4>Thành phần dinh dưỡng trên mỗi khẩu phần</h4>
                  <div className="food-detail-nutrition">
                    {nutritionFields.map(({ key, label, unit }) => (
                      <div className="admin-detail-field" key={key}>
                        <span className="admin-detail-label">{label}</span>
                        <span className="admin-detail-value">
                          {detailFood[key] == null ? 'Chưa cập nhật' : `${detailFood[key]} ${unit}`}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>

              </div>

              <div className="admin-modal-footer">
                <button className="admin-btn-secondary" onClick={() => setDetailFood(null)}>
                  Đóng
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal: Delete Confirm */}
        {deleteConfirmFood && (
          <div className="admin-modal-overlay">
            <div className="admin-modal" style={{ maxWidth: 460 }} onClick={(e) => e.stopPropagation()}>
              <div className="admin-modal-header">
                <h3 className="admin-modal-title" style={{ color: '#dc2626' }}>Xác nhận xóa món ăn</h3>
                <button className="admin-modal-close-btn" onClick={() => setDeleteConfirmFood(null)}>
                  ✕
                </button>
              </div>

              <div className="admin-modal-body">
                <p style={{ margin: 0, fontSize: '0.9rem', color: '#334155' }}>
                  Bạn có chắc chắn muốn xóa món ăn <strong>"{deleteConfirmFood.foodName}"</strong> không?
                </p>
                <p style={{ margin: 0, fontSize: '0.82rem', color: '#dc2626', fontWeight: 600 }}>
                  ⚠️ Món ăn sẽ bị xóa khỏi cơ sở dữ liệu.
                </p>
              </div>

              <div className="admin-modal-footer">
                <button
                  className="admin-btn-secondary"
                  onClick={() => setDeleteConfirmFood(null)}
                  disabled={actionLoading}
                >
                  Hủy
                </button>
                <button
                  className="admin-btn-primary"
                  style={{ backgroundColor: '#dc2626' }}
                  onClick={handleConfirmDelete}
                  disabled={actionLoading}
                >
                  {actionLoading ? 'Đang xóa...' : 'Xóa vĩnh viễn'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default FoodManagementPage;
