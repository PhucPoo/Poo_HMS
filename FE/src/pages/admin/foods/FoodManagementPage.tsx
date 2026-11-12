import FeedbackToast from '@/components/common/FeedbackToast';
import { toast } from 'sonner';
import React, { useEffect, useState } from 'react';
import AdminLayout from '@/layouts/AdminLayout';
import AdminTitleBar from '@/components/admin/AdminTitleBar';
import { adminApi } from '@/services/api/adminApi';
import { useAutoDismiss } from '@/hooks/useAutoDismiss';
import AutoDismissMessage from '@/components/common/AutoDismissMessage';
import {
  AdminFoodDetailDto,
  AdminFoodDto,
  AdminIngredientCatalogDto,
  FoodCategoryDto,
} from '@/types/admin';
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
  ingredients: FoodIngredientFormRow[];
}

interface FoodIngredientFormRow {
  ingredientID: number;
  quantity: string;
  unit: string;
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
  ingredients: [],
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

const getApiErrorMessage = (error: unknown, fallback: string): string => {
  if (typeof error === 'object' && error !== null && 'response' in error) {
    const response = error.response;
    if (typeof response === 'object' && response !== null && 'data' in response) {
      const data = response.data;
      if (
        typeof data === 'object' &&
        data !== null &&
        'message' in data &&
        typeof data.message === 'string'
      ) {
        return data.message;
      }
    }
  }
  return error instanceof Error ? error.message : fallback;
};

export const FoodManagementPage: React.FC = () => {
  const [foods, setFoods] = useState<AdminFoodDto[]>([]);
  const [categories, setCategories] = useState<FoodCategoryDto[]>([]);
  const [ingredientCatalog, setIngredientCatalog] = useState<AdminIngredientCatalogDto[]>([]);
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
  const [isIngredientFormOpen, setIsIngredientFormOpen] = useState(false);
  const [newIngredient, setNewIngredient] = useState({
    ingredientName: '',
    caloriesPer100g: '',
  });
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

  const fetchIngredientCatalog = async () => {
    try {
      const response = await adminApi.getIngredients();
      if (response.data.success && response.data.ingredientCatalog) {
        setIngredientCatalog(response.data.ingredientCatalog);
      }
    } catch (err) {
      console.error('Failed to load ingredient catalog:', err);
      setFeedbackMessage({ type: 'error', text: 'Không thể tải danh sách nguyên liệu.' });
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
    fetchIngredientCatalog();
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
    setIsIngredientFormOpen(false);
    setNewIngredient({ ingredientName: '', caloriesPer100g: '' });
    setFormData({
      ...initialFormState,
      categoryID: categories.length > 0 ? categories[0].categoryID : 1,
    });
    setIsFormModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEditModal = async (food: AdminFoodDto) => {
    try {
      setActionLoading(true);
      const response = await adminApi.getFoodById(food.foodID);
      if (!response.data.success || !response.data.foodDetail) {
        throw new Error(response.data.message || 'Không tải được thành phần món ăn.');
      }

      const detail = response.data.foodDetail;
      setEditingFood(food);
      setIsIngredientFormOpen(false);
      setNewIngredient({
        ingredientName: '',
        caloriesPer100g: '',
      });
      setFormData({
        foodID: detail.foodID,
        categoryID: detail.categoryID,
        foodName: detail.foodName,
        description: detail.description || '',
        calories: detail.calories,
        protein: detail.protein,
        carb: detail.carb,
        fat: detail.fat,
        fiber: detail.fiber ?? 0,
        vitaminA: detail.vitaminA ?? 0,
        vitaminC: detail.vitaminC ?? 0,
        vitaminD: detail.vitaminD ?? 0,
        calcium: detail.calcium ?? 0,
        iron: detail.iron ?? 0,
        zinc: detail.zinc ?? 0,
        magnesium: detail.magnesium ?? 0,
        image: detail.image || '',
        cookingTime: detail.cookingTime || 20,
        difficulty: detail.difficulty || 'Dễ',
        isActive: detail.isActive,
        ingredients: detail.ingredients.map((ingredient) => ({
          ingredientID: ingredient.ingredientID,
          quantity: ingredient.quantity == null ? '' : String(ingredient.quantity),
          unit: ingredient.unit || 'g',
        })),
      });
      setIsFormModalOpen(true);
    } catch (err) {
      console.error('Failed to load food ingredients for editing:', err);
      setFeedbackMessage({
        type: 'error',
        text: getApiErrorMessage(err, 'Không thể tải thành phần món ăn.'),
      });
    } finally {
      setActionLoading(false);
    }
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
      toast.error('Vui lòng nhập tên món ăn.');
      return;
    }

    if (!editingFood && formData.ingredients.length === 0) {
      toast.error('Thêm ít nhất một nguyên liệu trước khi tạo món ăn.');
      return;
    }

    if (formData.ingredients.some((ingredient) => ingredient.ingredientID <= 0)) {
      toast.error('Vui lòng chọn nguyên liệu cho tất cả các dòng.');
      return;
    }

    if (
      !editingFood &&
      formData.ingredients.some((ingredient) => {
        const catalogIngredient = ingredientCatalog.find(
          (item) => item.ingredientID === ingredient.ingredientID,
        );
        return (
          !ingredient.quantity.trim() ||
          Number(ingredient.quantity) <= 0 ||
          !['g', 'kg'].includes(ingredient.unit.toLowerCase()) ||
          catalogIngredient?.caloriesPer100g == null
        );
      })
    ) {
      toast.error('Món mới cần định lượng g/kg và kcal/100 g đã lưu trong danh mục nguyên liệu.');
      return;
    }

    const payload = {
      ...formData,
      calories: calculatedCalories ?? formData.calories,
      ingredients: formData.ingredients.map((ingredient) => ({
        ingredientID: ingredient.ingredientID,
        quantity: ingredient.quantity.trim() ? Number(ingredient.quantity) : null,
        unit: ingredient.unit,
      })),
    };

    try {
      setActionLoading(true);
      if (editingFood) {
        // Update
        const res = await adminApi.updateFood(editingFood.foodID, payload);
        if (!res.data.success) throw new Error(res.data.message);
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
        const res = await adminApi.createFood(payload);
        if (!res.data.success) throw new Error(res.data.message);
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
        text: getApiErrorMessage(err, 'Có lỗi xảy ra khi lưu món ăn. Vui lòng kiểm tra lại dữ liệu.'),
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleAddIngredientRow = () => {
    setFormData((current) => ({
      ...current,
      ingredients: [
        ...current.ingredients,
        { ingredientID: 0, quantity: '', unit: 'g' },
      ],
    }));
  };

  const handleIngredientSelection = (index: number, ingredientID: number) => {
    setFormData((current) => ({
      ...current,
      ingredients: current.ingredients.map((ingredient, rowIndex) =>
        rowIndex === index
          ? {
              ...ingredient,
              ingredientID,
            }
          : ingredient,
      ),
    }));
  };

  const handleCreateIngredient = async () => {
    if (
      !newIngredient.ingredientName.trim() ||
      !newIngredient.caloriesPer100g.trim()
    ) {
      toast.error('Nhập tên nguyên liệu và kcal/100 g.');
      return;
    }

    const calories = Number(newIngredient.caloriesPer100g);
    if (!Number.isFinite(calories) || calories < 0) {
      toast.error('Kcal/100 g phải là số không âm.');
      return;
    }

    try {
      setActionLoading(true);
      const response = await adminApi.createIngredient({
        ingredientName: newIngredient.ingredientName.trim(),
        caloriesPer100g: calories,
      });
      const createdIngredient = response.data.ingredient;
      if (!response.data.success || !createdIngredient) {
        throw new Error(response.data.message || 'Không thể thêm nguyên liệu.');
      }

      setIngredientCatalog((current) => [...current, createdIngredient]);
      setFormData((current) => ({
        ...current,
        ingredients: [
          ...current.ingredients,
          {
            ingredientID: createdIngredient.ingredientID,
            quantity: '',
            unit: 'g',
          },
        ],
      }));
      setNewIngredient({ ingredientName: '', caloriesPer100g: '' });
      setIsIngredientFormOpen(false);
    } catch (err) {
      console.error('Failed to create ingredient:', err);
      setFeedbackMessage({
        type: 'error',
        text: getApiErrorMessage(err, 'Không thể thêm nguyên liệu.'),
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleBackfillIngredients = async () => {
    try {
      setActionLoading(true);
      const response = await adminApi.backfillFoodIngredients();
      if (!response.data.success) {
        throw new Error(response.data.message || 'Không thể bổ sung nguyên liệu.');
      }
      setFeedbackMessage({ type: 'success', text: response.data.message });
      await fetchIngredientCatalog();
    } catch (err) {
      console.error('Failed to backfill ingredients:', err);
      setFeedbackMessage({
        type: 'error',
        text: getApiErrorMessage(err, 'Không thể bổ sung nguyên liệu từ mô tả.'),
      });
    } finally {
      setActionLoading(false);
    }
  };

  const calculatedCalories = formData.ingredients.length > 0 &&
    formData.ingredients.every((ingredient) => {
      const quantity = Number(ingredient.quantity);
      const calories = ingredientCatalog.find(
        (item) => item.ingredientID === ingredient.ingredientID,
      )?.caloriesPer100g;
      return quantity > 0 &&
        Number.isFinite(quantity) &&
        calories != null &&
        calories >= 0 &&
        Number.isFinite(calories) &&
        ['g', 'kg'].includes(ingredient.unit.toLowerCase());
    })
    ? Math.round(formData.ingredients.reduce((total, ingredient) => {
        const quantity = Number(ingredient.quantity) * (ingredient.unit.toLowerCase() === 'kg' ? 1000 : 1);
        const caloriesPer100g = ingredientCatalog.find(
          (item) => item.ingredientID === ingredient.ingredientID,
        )?.caloriesPer100g ?? 0;
        return total + caloriesPer100g * quantity / 100;
      }, 0) * 100) / 100
    : null;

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
          title="Quản lý Món ăn"
          subtitle="Quản lý danh sách công thức, thành phần dinh dưỡng và định lượng món ăn"
        />

        {/* Feedback Alert */}
        {feedbackMessage && <FeedbackToast message={feedbackMessage.text} type={feedbackMessage.type} trigger={feedbackMessage} />}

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
                className="admin-btn-secondary"
                onClick={handleBackfillIngredients}
                disabled={actionLoading}
              >
                Bổ sung nguyên liệu từ mô tả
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

                  <section className="food-ingredients-section" aria-labelledby="food-ingredients-heading">
                    <div className="food-ingredients-heading">
                      <div>
                        <h5 id="food-ingredients-heading">Nguyên liệu và định lượng *</h5>
                        <p>
                          Kcal được tính theo khối lượng (g) và kcal/100 g từ{' '}
                          <a href="https://fdc.nal.usda.gov/" target="_blank" rel="noreferrer">
                            USDA FoodData Central
                          </a>
                          . Tài liệu tham khảo: <a
                            href="https://www.fao.org/fileadmin/templates/food_composition/documents/pdf/VTN_FCT_2007.pdf"
                            target="_blank"
                            rel="noreferrer"
                          >
                            Bảng thành phần thực phẩm Việt Nam (FAO, PDF)
                          </a>
                          .
                        </p>
                      </div>
                      <div className="food-ingredients-actions">
                        <button type="button" className="admin-btn-secondary" onClick={handleAddIngredientRow}>
                          + Chọn nguyên liệu
                        </button>
                        <button
                          type="button"
                          className="admin-btn-secondary"
                          onClick={() => setIsIngredientFormOpen((open) => !open)}
                        >
                          + Tạo nguyên liệu
                        </button>
                      </div>
                    </div>

                    {formData.ingredients.map((ingredient, index) => (
                      <div className="food-ingredient-row" key={`${ingredient.ingredientID}-${index}`}>
                        <div className="admin-form-group">
                          <label className="admin-form-label">Nguyên liệu</label>
                          <select
                            className="admin-select"
                            value={ingredient.ingredientID}
                            onChange={(event) =>
                              handleIngredientSelection(index, parseInt(event.target.value, 10))
                            }
                            required
                          >
                            <option value={0}>Chọn nguyên liệu</option>
                            {ingredientCatalog.map((option) => (
                              <option key={option.ingredientID} value={option.ingredientID}>
                                {option.ingredientName}
                                {option.caloriesPer100g == null
                                  ? ' (chưa có kcal USDA)'
                                  : ` (${option.caloriesPer100g} kcal/100 g)`}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="admin-form-group">
                          <label className="admin-form-label">Định lượng</label>
                          <input
                            type="number"
                            min="0.01"
                            step="0.01"
                            className="admin-form-input"
                            placeholder="Ví dụ: 120"
                            value={ingredient.quantity}
                            onChange={(event) =>
                              setFormData((current) => ({
                                ...current,
                                ingredients: current.ingredients.map((row, rowIndex) =>
                                  rowIndex === index ? { ...row, quantity: event.target.value } : row,
                                ),
                              }))
                            }
                          />
                        </div>
                        <div className="admin-form-group">
                          <label className="admin-form-label">Đơn vị</label>
                          <select
                            className="admin-select"
                            value={ingredient.unit}
                            onChange={(event) =>
                              setFormData((current) => ({
                                ...current,
                                ingredients: current.ingredients.map((row, rowIndex) =>
                                  rowIndex === index ? { ...row, unit: event.target.value } : row,
                                ),
                              }))
                            }
                          >
                            {[
                              'g', 'kg', 'ml', 'l', 'quả', 'trái', 'củ', 'nhánh', 'tép',
                              'lát', 'muỗng', 'thìa', 'chén', 'bát', 'miếng', 'con', 'gói',
                              'bó', 'lá',
                            ].map((unit) => (
                              <option key={unit} value={unit}>{unit}</option>
                            ))}
                          </select>
                        </div>
                        <div className="admin-form-group food-ingredient-source">
                          <label className="admin-form-label">Dinh dưỡng đã lưu</label>
                          <span>
                            {ingredientCatalog.find((item) => item.ingredientID === ingredient.ingredientID)
                              ?.caloriesPer100g == null
                              ? 'Chưa có kcal/100 g'
                              : `${ingredientCatalog.find((item) => item.ingredientID === ingredient.ingredientID)?.caloriesPer100g} kcal/100 g`}
                          </span>
                          <span>
                            Nguồn: {ingredientCatalog.find((item) => item.ingredientID === ingredient.ingredientID)
                              ?.nutritionSource || 'Chưa ghi nguồn'}
                          </span>
                        </div>
                        <button
                          type="button"
                          className="food-remove-ingredient"
                          aria-label={`Xóa nguyên liệu thứ ${index + 1}`}
                          onClick={() =>
                            setFormData((current) => ({
                              ...current,
                              ingredients: current.ingredients.filter((_, rowIndex) => rowIndex !== index),
                            }))
                          }
                        >
                          Xóa
                        </button>
                      </div>
                    ))}

                    {formData.ingredients.length === 0 && (
                      <p className="food-ingredients-empty">Chưa có nguyên liệu. Thêm nguyên liệu trước khi tạo món.</p>
                    )}

                    {isIngredientFormOpen && (
                      <div className="food-new-ingredient">
                        <h6>Thêm nguyên liệu vào danh mục</h6>
                        <p>
                          Tra cứu kcal/100 g tại{' '}
                          <a href="https://fdc.nal.usda.gov/" target="_blank" rel="noreferrer">
                            USDA FoodData Central
                          </a>{' '}
                          rồi lưu tên và kcal vào bảng Ingredients.
                        </p>
                        <div className="food-form-meta-grid">
                          <div className="admin-form-group">
                            <label className="admin-form-label">Tên nguyên liệu *</label>
                            <input
                              className="admin-form-input"
                              value={newIngredient.ingredientName}
                              onChange={(event) =>
                                setNewIngredient((current) => ({
                                  ...current,
                                  ingredientName: event.target.value,
                                }))
                              }
                              required
                            />
                          </div>
                          <div className="admin-form-group">
                            <label className="admin-form-label">Kcal trên 100 g *</label>
                            <input
                              type="number"
                              min="0"
                              step="0.01"
                              className="admin-form-input"
                              value={newIngredient.caloriesPer100g}
                              onChange={(event) =>
                                setNewIngredient((current) => ({
                                  ...current,
                                  caloriesPer100g: event.target.value,
                                }))
                              }
                              required
                            />
                          </div>
                        </div>
                        <button
                          type="button"
                          className="admin-btn-primary"
                          onClick={handleCreateIngredient}
                          disabled={actionLoading}
                        >
                          Lưu nguyên liệu vào danh mục
                        </button>
                      </div>
                    )}
                  </section>

                  <section className="food-nutrition-section" aria-labelledby="food-nutrition-heading">
                    <div className="food-nutrition-heading">
                      <h5 id="food-nutrition-heading">Giá trị dinh dưỡng</h5>
                      <span>Kcal tự tính, giá trị khác trên mỗi khẩu phần</span>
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
                            value={key === 'calories' ? calculatedCalories ?? formData.calories : formData[key]}
                            disabled={key === 'calories'}
                            onChange={(event) => {
                              if (key !== 'calories') {
                                setFormData({
                                  ...formData,
                                  [key]: parseFloat(event.target.value) || 0,
                                });
                              }
                            }}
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
                  <h4>Nguyên liệu</h4>
                  {'ingredients' in detailFood && detailFood.ingredients.length > 0 ? (
                    <ul className="food-detail-ingredients">
                      {detailFood.ingredients.map((ingredient) => (
                        <li key={ingredient.foodIngredientID}>
                          <span>
                            {ingredient.ingredientName}: {ingredient.quantity ?? 'Chưa rõ'} {ingredient.unit || ''}
                          </span>
                          <span>
                            {ingredient.caloriesPer100g == null
                              ? 'Chưa có kcal/100 g từ USDA'
                              : `${ingredient.caloriesPer100g} kcal/100 g`}
                            {ingredient.nutritionSource && ` · ${ingredient.nutritionSource}`}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p>Chưa có dữ liệu nguyên liệu.</p>
                  )}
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
