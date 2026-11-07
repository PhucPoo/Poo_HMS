import { useCallback, useEffect, useMemo, useState } from 'react';
import { isAxiosError } from 'axios';
import { useNavigate, useSearchParams } from 'react-router-dom';
import UserLayout from '@/layouts/UserLayout';
import { useAuth } from '@/contexts/AuthContext';
import { ROUTES } from '@/constants/routes';
import { useAutoDismiss } from '@/hooks/useAutoDismiss';
import AutoDismissMessage from '@/components/common/AutoDismissMessage';
import { foodApi } from '@/services/api/foodApi';
import { mealPlanApi } from '@/services/api/mealPlanApi';
import type {
  FoodDetailDto,
  FoodRecommendationDto,
  MealPlanDto,
  MealPlanItemPayload,
  MealPlanScoreDto,
} from '@/types/mealPlan';
import './weekly-meal-plan.css';

const MEALS: { value: MealPlanItemPayload['mealType']; label: string }[] = [
  { value: 'Breakfast', label: 'Bữa sáng' },
  { value: 'Snack', label: 'Bữa phụ' },
  { value: 'Lunch', label: 'Bữa trưa' },
  { value: 'Soup', label: 'Món canh' },
  { value: 'Dinner', label: 'Bữa tối' },
  { value: 'Dessert', label: 'Tráng miệng' },
];

const WEEKDAY_LABELS = ['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy', 'Chủ Nhật'];
const FOODS_PER_PAGE = 12;

function toDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function dateFromKey(value: string) {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function getInitialSelectedDate(value: string | null) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return new Date();
  const date = dateFromKey(value);
  return toDateKey(date) === value ? date : new Date();
}

function getMonday(date: Date) {
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  return monday;
}

function addDays(date: Date, days: number) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

function getErrorMessage(error: unknown, fallback: string) {
  if (isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message || error.message || fallback;
  }
  return error instanceof Error ? error.message : fallback;
}

function formatNumber(value: number | null | undefined) {
  return Math.round(value ?? 0).toLocaleString('vi-VN');
}

function formatShortDate(date: Date) {
  return new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit' }).format(date);
}

function normalizeMealType(value: string) {
  const mealType = value.trim().toLowerCase();
  if (mealType === 'breakfast' || mealType === 'bữa sáng') return 'Breakfast';
  if (mealType === 'lunch' || mealType === 'bữa trưa') return 'Lunch';
  if (mealType === 'dinner' || mealType === 'bữa tối') return 'Dinner';
  if (mealType === 'snack' || mealType === 'bữa phụ') return 'Snack';
  if (mealType === 'soup' || mealType === 'món canh' || mealType === 'canh') return 'Soup';
  if (mealType === 'dessert' || mealType === 'tráng miệng') return 'Dessert';
  return null;
}

function normalizeCategory(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .trim()
    .toLowerCase();
}

function getMealTypeRestriction(categoryName: string, mealType: MealPlanItemPayload['mealType']) {
  const category = normalizeCategory(categoryName);
  const isSnack = category.includes('bua phu') || category.includes('snack') || category.includes('an vat');
  const isNutritionDrink =
    (category.includes('do uong') || category.includes('thuc uong') || category.includes('nuoc uong') || category.includes('drink') || category.includes('beverage'))
    && (category.includes('dinh duong') || category.includes('nutrition'));
  const isLunchOrDinner =
    category.includes('bua trua') || category.includes('lunch')
    || category.includes('bua toi') || category.includes('dinner');
  const isSoup = category.includes('canh') || category.includes('soup');
  const isDessert = category.includes('trang mieng') || category.includes('dessert');

  if ((isSnack || isNutritionDrink) && ['Breakfast', 'Lunch', 'Dinner', 'Soup'].includes(mealType)) {
    return 'Không thể thêm món bữa phụ hoặc đồ uống dinh dưỡng vào bữa sáng, bữa trưa, bữa tối hoặc món canh.';
  }
  if (isLunchOrDinner && mealType === 'Breakfast') {
    return 'Món thuộc danh mục bữa trưa hoặc bữa tối không thể thêm vào bữa sáng.';
  }
  if (mealType === 'Soup' && !isSoup) {
    return 'Chỉ món thuộc danh mục món canh mới có thể thêm vào món canh.';
  }
  if (mealType === 'Dessert' && !isDessert) {
    return 'Chỉ món thuộc danh mục món tráng miệng mới có thể thêm vào món tráng miệng.';
  }
  return null;
}

export default function WeeklyMealPlanPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const userId = Number(user?.id);
  const [initialSelectedDate] = useState(() => getInitialSelectedDate(searchParams.get('date')));
  const [weekStart, setWeekStart] = useState(() => getMonday(initialSelectedDate));
  const [selectedDate, setSelectedDate] = useState(() => toDateKey(initialSelectedDate));
  const [plans, setPlans] = useState<MealPlanDto[]>([]);
  const [foods, setFoods] = useState<FoodRecommendationDto[]>([]);
  const [selectedFood, setSelectedFood] = useState<FoodRecommendationDto | null>(null);
  const [foodDetail, setFoodDetail] = useState<FoodDetailDto | null>(null);
  const [foodDetailLoading, setFoodDetailLoading] = useState(false);
  const [foodDetailError, setFoodDetailError] = useState<string | null>(null);
  const [foodCategory, setFoodCategory] = useState('');
  const [foodNameSearch, setFoodNameSearch] = useState('');
  const [foodPage, setFoodPage] = useState(1);
  const [foodImages, setFoodImages] = useState<Record<number, string>>({});
  const [mealType, setMealType] = useState<MealPlanItemPayload['mealType']>('Breakfast');
  const [loadingPlans, setLoadingPlans] = useState(true);
  const [loadingFoods, setLoadingFoods] = useState(true);
  const [pageError, setPageError] = useState<string | null>(null);
  const [foodError, setFoodError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionWarning, setActionWarning] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);
  useAutoDismiss(Boolean(feedback), () => setFeedback(null), feedback);
  const [actionLoading, setActionLoading] = useState(false);
  const [generatingPlan, setGeneratingPlan] = useState(false);
  const [scoreLoading, setScoreLoading] = useState(false);
  const [scoreError, setScoreError] = useState<string | null>(null);
  const [menuScore, setMenuScore] = useState<MealPlanScoreDto | null>(null);
  const [recommendations, setRecommendations] = useState<MealPlanDto[]>([]);
  const [recommendationWarnings, setRecommendationWarnings] = useState<string[]>([]);
  const [recommendationError, setRecommendationError] = useState<string | null>(null);
  const [showGenerateDialog, setShowGenerateDialog] = useState(false);
  const [generationDate, setGenerationDate] = useState(() => toDateKey(initialSelectedDate));

  const weekDates = useMemo(
    () => Array.from({ length: 7 }, (_, index) => addDays(weekStart, index)),
    [weekStart],
  );
  const plansByDate = useMemo(
    () => new Map(plans.map((plan) => [plan.planDate.slice(0, 10), plan])),
    [plans],
  );
  const totalCalories = useMemo(
    () => plans.reduce((total, plan) => total + plan.totalCalories, 0),
    [plans],
  );
  const totalMeals = useMemo(
    () => plans.reduce((total, plan) => total + (plan.details?.length ?? 0), 0),
    [plans],
  );
  const selectedPlan = plansByDate.get(selectedDate);

  useEffect(() => {
    setMenuScore(null);
    setScoreError(null);
  }, [selectedDate, selectedPlan]);
  const foodCategories = useMemo(() => {
    const categories = new Map<string, string>();
    foods.forEach((food) => {
      const key = normalizeCategory(food.categoryName);
      if (key && !categories.has(key)) categories.set(key, food.categoryName.trim());
    });
    return [...categories.entries()];
  }, [foods]);
  const filteredFoods = useMemo(
    () => foods.filter((food) =>
      (!foodCategory || normalizeCategory(food.categoryName) === foodCategory)
      && (!foodNameSearch || normalizeCategory(food.foodName).includes(normalizeCategory(foodNameSearch))),
    ),
    [foodCategory, foodNameSearch, foods],
  );
  const foodPageCount = Math.max(1, Math.ceil(filteredFoods.length / FOODS_PER_PAGE));
  const currentFoodPage = Math.min(foodPage, foodPageCount);
  const visibleFoods = filteredFoods.slice(
    (currentFoodPage - 1) * FOODS_PER_PAGE,
    currentFoodPage * FOODS_PER_PAGE,
  );

  const loadPlans = useCallback(async () => {
    if (!Number.isInteger(userId) || userId <= 0) {
      setPageError('Không xác định được tài khoản hiện tại. Vui lòng đăng nhập lại.');
      setLoadingPlans(false);
      return;
    }

    setLoadingPlans(true);
    setPageError(null);
    try {
      const response = await mealPlanApi.getByWeek(userId, toDateKey(weekStart));
      if (!response.data.success) {
        throw new Error(response.data.message || 'Máy chủ không thể tải kế hoạch tuần.');
      }
      const weeklyPlans = response.data.items ?? [];
      const plansWithDetails = await Promise.all(
        weeklyPlans.map(async (plan) => {
          if (plan.details?.length) return plan;

          const detailResponse = await mealPlanApi.getById(plan.mealPlanID);
          if (!detailResponse.data.success || !detailResponse.data.data) {
            throw new Error(detailResponse.data.message || 'Không thể tải món ăn trong kế hoạch.');
          }
          return detailResponse.data.data;
        }),
      );
      setPlans(plansWithDetails);

      const missingImageFoodIds = [...new Set(
        plansWithDetails.flatMap((plan) =>
          (plan.details ?? [])
            .filter((detail) => !detail.foodImage)
            .map((detail) => detail.foodID),
        ),
      )].filter((foodId) =>
        !foods.some((food) => food.foodID === foodId && food.image) &&
        !foodImages[foodId],
      );
      if (missingImageFoodIds.length > 0) {
        const imageResults = await Promise.all(
          missingImageFoodIds.map(async (foodId) => {
            try {
              const foodResponse = await foodApi.getById(String(foodId));
              if (!foodResponse.data.success) {
                throw new Error(foodResponse.data.message || `Không thể tải ảnh món #${foodId}.`);
              }
              const image = foodResponse.data.foodDetail?.image ?? foodResponse.data.data?.image;
              return { foodId, image };
            } catch (error) {
              return { foodId, error: getErrorMessage(error, `Không thể tải ảnh món #${foodId}.`) };
            }
          }),
        );
        const loadedImages: Record<number, string> = {};
        const failedImages: string[] = [];
        for (const result of imageResults) {
          if ('error' in result && result.error) {
            failedImages.push(result.error);
          } else if (result.image) {
            loadedImages[result.foodId] = result.image;
          }
        }
        if (Object.keys(loadedImages).length > 0) {
          setFoodImages((current) => ({ ...current, ...loadedImages }));
        }
        if (failedImages.length > 0) {
          setActionError(`Một số ảnh món ăn không tải được. ${failedImages.join(' ')}`);
        }
      }
    } catch (error) {
      setPageError(getErrorMessage(error, 'Không thể tải kế hoạch tuần từ máy chủ.'));
    } finally {
      setLoadingPlans(false);
    }
  }, [foodImages, foods, userId, weekStart]);

  useEffect(() => {
    void loadPlans();
  }, [loadPlans]);

  useEffect(() => {
    let active = true;

    async function loadFoods() {
      if (!Number.isInteger(userId) || userId <= 0) {
        setFoodError('Không xác định được tài khoản hiện tại. Vui lòng đăng nhập lại.');
        setLoadingFoods(false);
        return;
      }

      setLoadingFoods(true);
      setFoodError(null);
      try {
        const response = await foodApi.getAll();
        if (!response.data.success) {
          throw new Error(response.data.message || 'Máy chủ không thể tải danh sách món ăn.');
        }
        if (active) setFoods(response.data.foods ?? []);
      } catch (error) {
        if (active) setFoodError(getErrorMessage(error, 'Không thể tải danh sách món ăn từ máy chủ.'));
      } finally {
        if (active) setLoadingFoods(false);
      }
    }

    void loadFoods();
    return () => {
      active = false;
    };
  }, [userId]);

  useEffect(() => {
    const foodId = selectedFood?.foodID;
    if (foodId == null) return;

    let active = true;
    async function loadFoodDetail() {
      setFoodDetail(null);
      setFoodDetailError(null);
      setFoodDetailLoading(true);
      try {
        const response = await foodApi.getById(String(foodId));
        if (!response.data.success || !response.data.foodDetail) {
          throw new Error(response.data.message || 'Máy chủ không thể tải chi tiết món ăn.');
        }
        if (active) setFoodDetail(response.data.foodDetail);
      } catch (error) {
        if (active) {
          console.error('Failed to load recommended food details:', error);
          setFoodDetailError(getErrorMessage(error, 'Không thể tải chi tiết món ăn.'));
        }
      } finally {
        if (active) setFoodDetailLoading(false);
      }
    }

    void loadFoodDetail();
    return () => {
      active = false;
    };
  }, [selectedFood]);

  const changeWeek = (offset: number) => {
    const nextWeek = addDays(weekStart, offset * 7);
    setWeekStart(nextWeek);
    setSelectedDate(toDateKey(nextWeek));
  };

  const selectToday = () => {
    const today = new Date();
    setWeekStart(getMonday(today));
    setSelectedDate(toDateKey(today));
  };

  const createEmptyPlan = async () => {
    if (!Number.isInteger(userId) || userId <= 0) return;
    setActionLoading(true);
    setActionError(null);
    setFeedback(null);
    try {
      const response = await mealPlanApi.createForUser(userId, { planDate: selectedDate });
      if (!response.data.success) {
        throw new Error(response.data.message || 'Không thể tạo kế hoạch.');
      }
      setFeedback('Đã tạo kế hoạch cho ngày đã chọn.');
      await loadPlans();
    } catch (error) {
      setActionError(getErrorMessage(error, 'Không thể tạo kế hoạch.'));
    } finally {
      setActionLoading(false);
    }
  };

  const openGenerateDialog = () => {
    const firstAvailableDate = weekDates.find((date) => !plansByDate.has(toDateKey(date)));
    setGenerationDate(
      !plansByDate.has(selectedDate) ? selectedDate : firstAvailableDate ? toDateKey(firstAvailableDate) : selectedDate,
    );
    setRecommendations([]);
    setRecommendationWarnings([]);
    setRecommendationError(null);
    setShowGenerateDialog(true);
  };

  const generatePersonalizedPlan = async () => {
    if (!Number.isInteger(userId) || userId <= 0) return;
    if (plansByDate.has(generationDate)) {
      setRecommendationError('Ngày đã chọn đã có thực đơn. Hãy chọn một ngày còn trống.');
      return;
    }

    setActionLoading(true);
    setGeneratingPlan(true);
    setRecommendationError(null);
    setRecommendations([]);
    setRecommendationWarnings([]);
    try {
      const response = await mealPlanApi.getPersonalizedRecommendations(userId, generationDate);
      if (!response.data.success || !response.data.items?.length) {
        throw new Error(response.data.message || 'Không thể tạo thực đơn cho ngày đã chọn.');
      }
      setRecommendations(response.data.items);
      setRecommendationWarnings(response.data.warnings ?? []);
    } catch (error) {
      setRecommendationError(getErrorMessage(error, 'Không thể gợi ý thực đơn cho ngày đã chọn.'));
    } finally {
      setGeneratingPlan(false);
      setActionLoading(false);
    }
  };

  const saveRecommendedPlan = async (recommendation: MealPlanDto) => {
    if (!Number.isInteger(userId) || userId <= 0) return;
    setActionLoading(true);
    setRecommendationError(null);
    try {
      const items = (recommendation.details ?? []).map((detail) => {
        const meal = MEALS.find((option) => option.value === detail.mealType);
        if (!meal) {
          throw new Error(`Loại bữa "${detail.mealType}" trong gợi ý không hợp lệ.`);
        }
        return { foodID: detail.foodID, mealType: meal.value, quantity: detail.quantity };
      });
      if (items.length === 0) {
        throw new Error('Thực đơn gợi ý không có món ăn để lưu.');
      }

      const response = await mealPlanApi.createForUser(userId, {
        planDate: generationDate,
        notes: `Thực đơn Knowledge-Based Recommendation (điểm ${recommendation.recommendationScore?.totalScore.toFixed(1) ?? '—'}/100).`,
        items,
      });
      if (!response.data.success) {
        throw new Error(response.data.message || 'Không thể lưu thực đơn được chọn.');
      }
      setSelectedDate(generationDate);
      setShowGenerateDialog(false);
      setRecommendations([]);
      setRecommendationWarnings([]);
      setFeedback('Đã lưu thực đơn bạn chọn từ danh sách gợi ý theo cơ sở tri thức.');
      setActionWarning(response.data.warnings ?? []);
      await loadPlans();
    } catch (error) {
      setRecommendationError(getErrorMessage(error, 'Không thể lưu thực đơn được chọn.'));
    } finally {
      setActionLoading(false);
    }
  };

  const addFoodToSelectedPlan = async (food: FoodRecommendationDto) => {
    if (!Number.isInteger(userId) || userId <= 0) return;
    const targetMealType = mealType;
    const mealLabel = MEALS.find((meal) => meal.value === targetMealType)?.label ?? targetMealType;
    const restriction = getMealTypeRestriction(food.categoryName, targetMealType);
    if (restriction) {
      window.alert(`Món "${food.foodName}" không được thêm vào ${mealLabel}.`);
      return;
    }

    setActionLoading(true);
    setActionError(null);
    setActionWarning([]);
    setFeedback(null);
    try {
      const warningResponse = await mealPlanApi.getFoodWarnings(userId, food.foodID);
      if (!warningResponse.data.success) {
        throw new Error(warningResponse.data.message || 'Không thể kiểm tra lưu ý sức khỏe cho món ăn.');
      }

      const warnings = warningResponse.data.warnings ?? [];
      setActionWarning(warnings);
      if (
        warnings.length > 0 &&
        !window.confirm(`${warnings.join('\n\n')}\n\nBạn vẫn muốn thêm món này vào thực đơn?`)
      ) {
        return;
      }

      const payload: MealPlanItemPayload = { foodID: food.foodID, mealType: targetMealType, quantity: 1 };
      const result = selectedPlan
        ? await mealPlanApi.addFood(selectedPlan.mealPlanID, payload)
        : await mealPlanApi.createForUser(userId, {
            planDate: selectedDate,
            items: [payload],
          });
      if (!result.data.success) {
        throw new Error(result.data.message || 'Không thể thêm món vào kế hoạch.');
      }
      setFeedback(`Đã thêm "${food.foodName}" vào ${MEALS.find((meal) => meal.value === targetMealType)?.label.toLowerCase()}.`);
      setActionWarning(result.data.warnings ?? warnings);
      await loadPlans();
    } catch (error) {
      const message = getErrorMessage(error, 'Không thể thêm món vào kế hoạch.');
      if (
        message.startsWith('Không thể thêm món bữa phụ hoặc đồ uống dinh dưỡng')
        || message.startsWith('Món thuộc danh mục bữa trưa hoặc bữa tối')
        || message.startsWith('Chỉ món thuộc danh mục món canh')
        || message.startsWith('Chỉ món thuộc danh mục món tráng miệng')
      ) {
        window.alert(`Món "${food.foodName}" không được thêm vào ${mealLabel}.`);
      } else {
        setActionError(message);
      }
    } finally {
      setActionLoading(false);
    }
  };

  const removeFood = async (mealPlanDetailId: number) => {
    setActionLoading(true);
    setActionError(null);
    setFeedback(null);
    try {
      const response = await mealPlanApi.removeFood(mealPlanDetailId);
      if (!response.data.success) {
        throw new Error(response.data.message || 'Không thể xóa món khỏi kế hoạch.');
      }
      setFeedback('Đã xóa món khỏi kế hoạch.');
      await loadPlans();
    } catch (error) {
      setActionError(getErrorMessage(error, 'Không thể xóa món khỏi kế hoạch.'));
    } finally {
      setActionLoading(false);
    }
  };

  const scoreSelectedPlan = async () => {
    if (!Number.isInteger(userId) || userId <= 0 || !selectedPlan) return;

    setScoreLoading(true);
    setScoreError(null);
    setMenuScore(null);
    try {
      const response = await mealPlanApi.getScoreForDate(userId, selectedDate);
      if (!response.data.success || !response.data.score) {
        throw new Error(response.data.message || 'Không thể chấm điểm thực đơn.');
      }
      setMenuScore(response.data.score);
    } catch (error) {
      setScoreError(getErrorMessage(error, 'Không thể chấm điểm thực đơn.'));
    } finally {
      setScoreLoading(false);
    }
  };

  const deleteSelectedPlan = async () => {
    if (!selectedPlan) return;

    const confirmed = window.confirm(
      `Bạn có chắc muốn xóa thực đơn ngày ${new Intl.DateTimeFormat('vi-VN', { dateStyle: 'long' }).format(dateFromKey(selectedDate))}? Dữ liệu đã tạo sẽ bị xóa.`,
    );
    if (!confirmed) {
      navigate(ROUTES.dashboard);
      return;
    }

    setActionLoading(true);
    setActionError(null);
    setFeedback(null);
    try {
      const response = await mealPlanApi.deletePlan(selectedPlan.mealPlanID);
      if (!response.data.success) {
        throw new Error(response.data.message || 'Không thể xóa thực đơn.');
      }
      setFeedback('Đã xóa thực đơn của ngày đã chọn.');
      await loadPlans();
    } catch (error) {
      setActionError(getErrorMessage(error, 'Không thể xóa thực đơn.'));
    } finally {
      setActionLoading(false);
    }
  };

  const weekRange = `${formatShortDate(weekDates[0])} – ${formatShortDate(weekDates[6])} – ${weekDates[6].getFullYear()}`;
  const weekProtein = plans.reduce((total, plan) => total + plan.totalProtein, 0);
  const weekCarbs = plans.reduce((total, plan) => total + plan.totalCarb, 0);
  const weekFat = plans.reduce((total, plan) => total + plan.totalFat, 0);

  return (
    <UserLayout>
      <main className="weekly-plan-page">
        <div className="weekly-plan-heading">
          <div>
            <h1>Lập kế hoạch bữa ăn tuần</h1>
            <p>Chọn món ăn gợi ý và sắp xếp thực đơn theo ngày.</p>
          </div>
          <div className="weekly-plan-heading-actions">
            <button type="button" className="weekly-plan-secondary-button" onClick={() => window.print()}>
              In kế hoạch
            </button>
            <button
              type="button"
              className="weekly-plan-primary-button"
              onClick={() => void createEmptyPlan()}
              disabled={actionLoading || !!selectedPlan}
              title={selectedPlan ? 'Ngày này đã có kế hoạch' : undefined}
            >
              + Tạo thực đơn
            </button>
            <button
              type="button"
              className="weekly-plan-ai-button"
              onClick={openGenerateDialog}
              disabled={actionLoading}
              title="Nhận các thực đơn được lọc và xếp hạng theo mục tiêu, bệnh lý và dị ứng"
            >
              {generatingPlan ? 'Đang xếp hạng…' : '✨ Gợi ý thực đơn'}
            </button>
          </div>
        </div>

        {(actionError || actionWarning.length > 0 || feedback) && (
          <div className="weekly-plan-feedback">
            {actionError ? (
              <AutoDismissMessage resetKey={actionError}>
                <div className="weekly-plan-alert is-error" role="alert">
                  <span>{actionError}</span>
                  <button type="button" onClick={() => setActionError(null)} aria-label="Đóng thông báo lỗi">×</button>
                </div>
              </AutoDismissMessage>
            ) : (
              <>
                {feedback && (
                  <div className="weekly-plan-alert is-success" role="status">
                    <span>{feedback}</span>
                  </div>
                )}
                {actionWarning.length > 0 && (
                  <div className="weekly-plan-alert is-warning" role="alert">
                    <div>
                      <strong>Vui lòng lưu ý trước khi dùng món này</strong>
                      <ul>
                        {actionWarning.map((warning, index) => <li key={`${index}-${warning}`}>{warning}</li>)}
                      </ul>
                    </div>
                    <button type="button" onClick={() => setActionWarning([])} aria-label="Đóng cảnh báo">×</button>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        <div className="weekly-plan-layout">
          <aside className="weekly-plan-sidebar">
            <section className="weekly-summary-card">
              <h2>Tổng quan tuần</h2>
              <p className="weekly-summary-calories">{formatNumber(totalCalories)} <span>kcal</span></p>
              <p className="weekly-summary-caption">{plans.length} ngày có kế hoạch · {totalMeals} món ăn</p>
              <div className="weekly-summary-macros">
                <div><strong>{formatNumber(weekProtein)}g</strong><span>Protein</span></div>
                <div><strong>{formatNumber(weekCarbs)}g</strong><span>Carb</span></div>
                <div><strong>{formatNumber(weekFat)}g</strong><span>Chất béo</span></div>
              </div>
              <p className="weekly-summary-note">Số liệu được tổng hợp từ các kế hoạch đã lưu.</p>
            </section>
          </aside>

          <section className="weekly-plan-content" aria-label="Lịch thực đơn tuần">
            <div className="weekly-calendar-toolbar">
              <div className="weekly-calendar-controls">
                <button type="button" onClick={() => changeWeek(-1)} aria-label="Tuần trước">‹</button>
                <h2>{weekRange}</h2>
                <button type="button" onClick={() => changeWeek(1)} aria-label="Tuần sau">›</button>
              </div>
              <button type="button" className="weekly-today-button" onClick={selectToday}>Hôm nay</button>
            </div>

            {pageError ? (
              <AutoDismissMessage resetKey={pageError}>
                <div className="weekly-plan-state is-error" role="alert">
                  <p>{pageError}</p>
                  <button type="button" onClick={() => void loadPlans()}>Thử tải lại</button>
                </div>
              </AutoDismissMessage>
            ) : loadingPlans ? (
              <div className="weekly-plan-state" role="status">Đang tải kế hoạch từ máy chủ…</div>
            ) : (
              <div className="weekly-calendar-scroll">
                <div className="weekly-calendar-grid">
                  {weekDates.map((date, index) => {
                    const dateKey = toDateKey(date);
                    const plan = plansByDate.get(dateKey);
                    const details = plan?.details ?? [];
                    const isSelected = dateKey === selectedDate;
                    const isToday = dateKey === toDateKey(new Date());

                    return (
                      <article className={`weekly-day-column ${isSelected ? 'is-selected' : ''}`} key={dateKey}>
                        <button
                          type="button"
                          className={`weekly-day-heading ${isToday ? 'is-today' : ''}`}
                          onClick={() => setSelectedDate(dateKey)}
                        >
                          <strong>{WEEKDAY_LABELS[index]}</strong>
                          <span>{formatShortDate(date)}</span>
                          {isToday && <small>Hôm nay</small>}
                        </button>
                        {MEALS.map((meal) => {
                          const mealDetails = details.filter((detail) => normalizeMealType(detail.mealType) === meal.value);
                          return (
                            <section className="weekly-meal-slot" key={meal.value}>
                              <h3>{meal.label}</h3>
                              {mealDetails.length ? (
                                <div className={`weekly-meal-items ${mealDetails.length > 1 ? 'has-multiple' : ''}`}>
                                  {mealDetails.map((detail) => (
                                    <div className="weekly-meal-item" key={detail.mealPlanDetailID}>
                                      {(detail.foodImage || foods.find((food) => food.foodID === detail.foodID)?.image || foodImages[detail.foodID]) ? (
                                        <img
                                          src={detail.foodImage || foods.find((food) => food.foodID === detail.foodID)?.image || foodImages[detail.foodID]}
                                          alt={detail.foodName || ''}
                                          loading="lazy"
                                        />
                                      ) : (
                                        <span className="weekly-meal-item-image-empty" aria-hidden="true">🍽️</span>
                                      )}
                                      <button
                                        type="button"
                                        onClick={() => void removeFood(detail.mealPlanDetailID)}
                                        disabled={actionLoading}
                                        aria-label={`Xóa ${detail.foodName || `món #${detail.foodID}`}`}
                                        title="Xóa món"
                                      >×</button>
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <p className="weekly-empty-meal">Chưa có món</p>
                              )}
                            </section>
                          );
                        })}
                        {details.some((detail) => !normalizeMealType(detail.mealType)) && (
                          <section className="weekly-meal-slot">
                            <h3>Khác</h3>
                            <div className={`weekly-meal-items ${details.filter((detail) => !normalizeMealType(detail.mealType)).length > 1 ? 'has-multiple' : ''}`}>
                              {details.filter((detail) => !normalizeMealType(detail.mealType)).map((detail) => (
                                <div className="weekly-meal-item" key={detail.mealPlanDetailID}>
                                  {(detail.foodImage || foods.find((food) => food.foodID === detail.foodID)?.image || foodImages[detail.foodID]) ? (
                                    <img
                                      src={detail.foodImage || foods.find((food) => food.foodID === detail.foodID)?.image || foodImages[detail.foodID]}
                                      alt={detail.foodName || ''}
                                      loading="lazy"
                                    />
                                  ) : (
                                    <span className="weekly-meal-item-image-empty" aria-hidden="true">🍽️</span>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => void removeFood(detail.mealPlanDetailID)}
                                    disabled={actionLoading}
                                    aria-label={`Xóa ${detail.foodName || `món #${detail.foodID}`}`}
                                    title="Xóa món"
                                  >×</button>
                                </div>
                              ))}
                            </div>
                          </section>
                        )}
                        <p className="weekly-day-total">{formatNumber(plan?.totalCalories ?? 0)} kcal</p>
                      </article>
                    );
                  })}
                </div>
              </div>
            )}
            <p className="weekly-plan-hint">
              Đang chọn: <strong>{new Intl.DateTimeFormat('vi-VN', { dateStyle: 'long' }).format(dateFromKey(selectedDate))}</strong>.
              Thêm món gợi ý bên dưới để lưu vào ngày này.
            </p>
            {scoreError && (
              <AutoDismissMessage resetKey={scoreError}>
                <p className="weekly-score-error" role="alert">{scoreError}</p>
              </AutoDismissMessage>
            )}
            {menuScore && (
              <section className="weekly-score-card" aria-live="polite" aria-label="Kết quả chấm điểm thực đơn">
                <div className="weekly-score-heading">
                  <h3>Điểm thực đơn</h3>
                  <strong>{menuScore.totalScore.toLocaleString('vi-VN', { maximumFractionDigits: 1 })}/100</strong>
                </div>
                <div className="weekly-score-breakdown">
                  <p><span>Mục tiêu kcal (50%)</span><strong>{menuScore.goalScore.toFixed(1)}</strong></p>
                  <p><span>An toàn bệnh lý/dị ứng (40%)</span><strong>{menuScore.diseaseScore.toFixed(1)}</strong></p>
                  <p><span>Cân bằng P/C/F (10%)</span><strong>{menuScore.balanceScore.toFixed(1)}</strong></p>
                  <p><span>Năng lượng</span><strong>{formatNumber(menuScore.menuCalories)} / {formatNumber(menuScore.targetCalories)} kcal</strong></p>
                  <p><span>Món không có cảnh báo bệnh lý/dị ứng</span><strong>{menuScore.safeDishCount}/{menuScore.totalDishCount}</strong></p>
                  <p><span>Tỷ lệ P/C/F</span><strong>
                    {menuScore.proteinPercentage.toFixed(1)}% / {menuScore.carbPercentage.toFixed(1)}% / {menuScore.fatPercentage.toFixed(1)}%
                  </strong></p>
                </div>
                <p className="weekly-score-note">
                  Chỉ cần một món có cảnh báo bệnh lý hoặc dị ứng, điểm an toàn giảm về 0 (giảm tối đa 40 điểm tổng). Tỷ lệ P/C/F mục tiêu là 20/50/30; cảnh báo sức khỏe chỉ mang tính tham khảo.
                </p>
              </section>
            )}
            <div className="weekly-calendar-footer">
              <button
                type="button"
                className="weekly-plan-primary-button"
                onClick={() => void scoreSelectedPlan()}
                disabled={!selectedPlan || !(selectedPlan.details?.length) || actionLoading || loadingPlans || scoreLoading}
                title={!selectedPlan ? 'Ngày đang chọn chưa có thực đơn' : 'Chấm điểm thực đơn của ngày đang chọn'}
              >
                {scoreLoading ? 'Đang chấm điểm…' : 'Chấm điểm thực đơn'}
              </button>
              <button
                type="button"
                className="weekly-plan-delete-button"
                onClick={() => void deleteSelectedPlan()}
                disabled={!selectedPlan || actionLoading || loadingPlans}
                title={!selectedPlan ? 'Ngày đang chọn chưa có thực đơn' : 'Xóa thực đơn của ngày đang chọn'}
              >
                {actionLoading ? 'Đang xử lý…' : 'Xóa thực đơn'}
              </button>
            </div>
          </section>
        </div>

        <section className="weekly-recommendations" aria-labelledby="weekly-recommendations-title">
          <div className="weekly-recommendations-heading">
            <div>
              <h2 id="weekly-recommendations-title">Danh sách món ăn</h2>
              <p>Chọn món ăn có sẵn để thêm vào thực đơn của bạn.</p>
            </div>
            <div className="weekly-recommendation-filters">
              <label className="weekly-food-search">
                Tìm món
                <input
                  type="search"
                  value={foodNameSearch}
                  onChange={(event) => {
                    setFoodNameSearch(event.target.value);
                    setFoodPage(1);
                  }}
                  placeholder="Nhập tên món ăn"
                  aria-label="Tìm món ăn theo tên"
                />
              </label>
              <label className="weekly-meal-selector">
                Thêm vào
                <select
                  value={mealType}
                  onChange={(event) => {
                    const selectedMeal = MEALS.find((meal) => meal.value === event.target.value);
                    if (selectedMeal) setMealType(selectedMeal.value);
                  }}
                >
                  {MEALS.map((meal) => <option value={meal.value} key={meal.value}>{meal.label}</option>)}
                </select>
              </label>
              <label className="weekly-category-selector">
                Danh mục
                <select
                  value={foodCategory}
                  onChange={(event) => {
                    setFoodCategory(event.target.value);
                    setFoodPage(1);
                  }}
                >
                  <option value="">Tất cả danh mục</option>
                  {foodCategories.map(([key, label]) => <option value={key} key={key}>{label}</option>)}
                </select>
              </label>
            </div>
          </div>

          {foodError ? (
            <AutoDismissMessage resetKey={foodError}>
              <div className="weekly-plan-state is-error" role="alert">
                <p>{foodError}</p>
                <button type="button" onClick={() => window.location.reload()}>Thử tải lại</button>
              </div>
            </AutoDismissMessage>
          ) : loadingFoods ? (
            <div className="weekly-plan-state" role="status">Đang tải danh sách món ăn…</div>
          ) : filteredFoods.length === 0 ? (
            <div className="weekly-plan-state">
              {foods.length === 0
                ? 'Hiện chưa có món ăn.'
                : foodNameSearch.trim()
                  ? 'Không tìm thấy món ăn có tên phù hợp.'
                  : 'Không có món ăn thuộc danh mục đã chọn.'}
            </div>
          ) : (
            <>
              <div className="weekly-food-grid">
                {visibleFoods.map((food) => (
                  <article className="weekly-food-card" key={food.foodID}>
                    {food.image ? (
                      <img className="weekly-food-image" src={food.image} alt={food.foodName} />
                    ) : (
                      <div className="weekly-food-image weekly-food-image-empty" aria-hidden="true">
                        <svg viewBox="0 0 48 48" fill="none">
                          <path d="M8 25h32a16 16 0 0 1-32 0Z" />
                          <path d="M13 18c2-4 5 3 7-1s5-4 7 0 5 2 8-1" />
                          <path d="M24 13V8m-5 7-3-4m13 4 3-4" />
                        </svg>
                      </div>
                    )}
                    <div className="weekly-food-card-content">
                      <span className="weekly-food-category">{food.categoryName}</span>
                      <h3>{food.foodName}</h3>
                      <p>{formatNumber(food.calories)} kcal · P {formatNumber(food.protein)}g · C {formatNumber(food.carb)}g · F {formatNumber(food.fat)}g</p>
                      {food.cookingTime != null && <span className="weekly-food-time">{food.cookingTime} phút</span>}
                      <div className="weekly-food-actions">
                        <button
                          type="button"
                          className="weekly-food-detail-button"
                          onClick={() => setSelectedFood(food)}
                        >
                          Chi tiết
                        </button>
                        <button
                          type="button"
                          className="weekly-food-add-button"
                          onClick={() => void addFoodToSelectedPlan(food)}
                          disabled={actionLoading}
                        >
                          {actionLoading ? 'Đang lưu…' : '+ Thêm vào thực đơn'}
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
              {foodPageCount > 1 && (
                <nav className="weekly-food-pagination" aria-label="Phân trang danh sách món ăn">
                  <button
                    type="button"
                    onClick={() => setFoodPage(currentFoodPage - 1)}
                    disabled={currentFoodPage === 1}
                    aria-label="Trang món ăn trước"
                  >
                    ← Trước
                  </button>
                  <span aria-live="polite">Trang {currentFoodPage} / {foodPageCount}</span>
                  <button
                    type="button"
                    onClick={() => setFoodPage(currentFoodPage + 1)}
                    disabled={currentFoodPage === foodPageCount}
                    aria-label="Trang món ăn sau"
                  >
                    Sau →
                  </button>
                </nav>
              )}
            </>
          )}
        </section>

        {selectedFood && (
          <div
            className="weekly-food-detail-backdrop"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setSelectedFood(null);
            }}
          >
            <section
              className="weekly-food-detail-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="weekly-food-detail-title"
            >
              <button
                type="button"
                className="weekly-food-detail-close"
                onClick={() => setSelectedFood(null)}
                aria-label="Đóng chi tiết món ăn"
              >
                ×
              </button>
              <div className="weekly-food-detail-heading">
                {(foodDetail?.image || selectedFood.image) && (
                  <img
                    src={foodDetail?.image || selectedFood.image || ''}
                    alt={foodDetail?.foodName || selectedFood.foodName}
                  />
                )}
                <div>
                  <span>{foodDetail?.categoryName || selectedFood.categoryName}</span>
                  <h2 id="weekly-food-detail-title">{foodDetail?.foodName || selectedFood.foodName}</h2>
                  {foodDetail?.description && <p>{foodDetail.description}</p>}
                </div>
              </div>
              {foodDetailLoading ? (
                <p className="weekly-food-detail-state" role="status">Đang tải chi tiết món ăn…</p>
              ) : foodDetailError ? (
                <AutoDismissMessage resetKey={foodDetailError}>
                  <p className="weekly-food-detail-state is-error" role="alert">{foodDetailError}</p>
                </AutoDismissMessage>
              ) : (
                <>
                  {foodDetail && (
                    <div className="weekly-food-detail-extra">
                      <section className="weekly-food-detail-section">
                        <h3>Thông tin món ăn</h3>
                        <div className="weekly-food-detail-grid">
                          <div><span>Mã món ăn</span><strong>{foodDetail.foodID}</strong></div>
                          <div><span>Mã danh mục</span><strong>{foodDetail.categoryID}</strong></div>
                          <div><span>Thời gian nấu</span><strong>{foodDetail.cookingTime != null ? `${foodDetail.cookingTime} phút` : 'Chưa cập nhật'}</strong></div>
                          <div><span>Độ khó</span><strong>{foodDetail.difficulty || 'Chưa cập nhật'}</strong></div>
                        </div>
                      </section>

                      <section className="weekly-food-detail-section">
                        <h3>Thành phần dinh dưỡng trên mỗi khẩu phần</h3>
                        <div className="weekly-food-detail-grid">
                          {[
                            { label: 'Calories', value: foodDetail.calories, unit: 'kcal' },
                            { label: 'Protein', value: foodDetail.protein, unit: 'g' },
                            { label: 'Carbohydrate', value: foodDetail.carb, unit: 'g' },
                            { label: 'Chất béo', value: foodDetail.fat, unit: 'g' },
                            { label: 'Chất xơ', value: foodDetail.fiber, unit: 'g' },
                            { label: 'Vitamin A', value: foodDetail.vitaminA, unit: 'µg' },
                            { label: 'Vitamin C', value: foodDetail.vitaminC, unit: 'mg' },
                            { label: 'Vitamin D', value: foodDetail.vitaminD, unit: 'µg' },
                            { label: 'Canxi', value: foodDetail.calcium, unit: 'mg' },
                            { label: 'Sắt', value: foodDetail.iron, unit: 'mg' },
                            { label: 'Kẽm', value: foodDetail.zinc, unit: 'mg' },
                            { label: 'Magie', value: foodDetail.magnesium, unit: 'mg' },
                          ].map(({ label, value, unit }) => (
                            <div key={label}>
                              <span>{label}</span>
                              <strong>{value == null ? 'Chưa cập nhật' : `${value} ${unit}`}</strong>
                            </div>
                          ))}
                        </div>
                      </section>
                    </div>
                  )}
                </>
              )}
            </section>
          </div>
        )}

        {showGenerateDialog && (
          <div
            className="weekly-dialog-backdrop"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setShowGenerateDialog(false);
            }}
          >
            <section
              className="weekly-generate-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="weekly-generate-dialog-title"
            >
              <h2 id="weekly-generate-dialog-title">Gợi ý thực đơn theo cơ sở tri thức</h2>
              <p>Hệ thống lọc dị ứng và bệnh lý, sau đó xếp hạng theo mục tiêu năng lượng và dinh dưỡng. Bạn chọn phương án muốn lưu.</p>
              <label htmlFor="weekly-generate-date">Chọn ngày trong tuần đang xem</label>
              <select
                id="weekly-generate-date"
                value={generationDate}
                onChange={(event) => {
                  setGenerationDate(event.target.value);
                  setRecommendations([]);
                  setRecommendationWarnings([]);
                  setRecommendationError(null);
                }}
              >
                {weekDates.map((date) => {
                  const dateKey = toDateKey(date);
                  const hasPlan = plansByDate.has(dateKey);
                  return (
                    <option key={dateKey} value={dateKey} disabled={hasPlan}>
                      {WEEKDAY_LABELS[(date.getDay() + 6) % 7]} · {formatShortDate(date)}
                      {hasPlan ? ' — Đã có thực đơn' : ''}
                    </option>
                  );
                })}
              </select>
              {!weekDates.some((date) => !plansByDate.has(toDateKey(date))) && (
                <p className="weekly-generate-dialog-note" role="status">
                  Tuần này đã có thực đơn cho tất cả các ngày. Hãy chọn tuần khác hoặc xóa thực đơn của ngày cần tạo lại.
                </p>
              )}
              {recommendationError && (
                <AutoDismissMessage resetKey={recommendationError}>
                  <p className="weekly-generate-dialog-note is-error" role="alert">{recommendationError}</p>
                </AutoDismissMessage>
              )}
              {recommendationWarnings.map((warning) => (
                <p className="weekly-generate-dialog-note" role="note" key={warning}>{warning}</p>
              ))}
              {recommendations.length > 0 && (
                <div className="weekly-recommendation-candidates" aria-live="polite">
                  <h3>Chọn một trong {recommendations.length} thực đơn được xếp hạng</h3>
                  {recommendations.map((recommendation, index) => (
                    <article className="weekly-recommendation-candidate" key={`${generationDate}-${index}`}>
                      <div className="weekly-recommendation-candidate-heading">
                        <h4>Phương án {index + 1}</h4>
                        <strong>{recommendation.recommendationScore?.totalScore.toFixed(1) ?? '—'}/100</strong>
                      </div>
                      <p className="weekly-recommendation-candidate-meta">
                        {formatNumber(recommendation.totalCalories)} / {formatNumber(recommendation.recommendationScore?.targetCalories)} kcal mục tiêu
                        {' · '}P {formatNumber(recommendation.totalProtein)}g
                        {' · '}C {formatNumber(recommendation.totalCarb)}g
                        {' · '}F {formatNumber(recommendation.totalFat)}g
                      </p>
                      <ul>
                        {(recommendation.details ?? []).map((detail) => (
                          <li key={`${index}-${detail.foodID}`}>
                            <span>{MEALS.find((meal) => meal.value === detail.mealType)?.label ?? detail.mealType}</span>
                            <strong>{detail.foodName ?? `Món #${detail.foodID}`}</strong>
                            <small>{formatNumber(detail.calories)} kcal</small>
                          </li>
                        ))}
                      </ul>
                      <div className="weekly-recommendation-candidate-score">
                        <span>Mục tiêu kcal: {recommendation.recommendationScore?.goalScore.toFixed(1) ?? '—'}</span>
                        <span>Bệnh lý: {recommendation.recommendationScore?.diseaseScore.toFixed(1) ?? '—'}</span>
                        <span>Cân bằng: {recommendation.recommendationScore?.balanceScore.toFixed(1) ?? '—'}</span>
                      </div>
                      <button
                        type="button"
                        className="weekly-plan-primary-button"
                        onClick={() => void saveRecommendedPlan(recommendation)}
                        disabled={actionLoading || plansByDate.has(generationDate)}
                      >
                        {actionLoading ? 'Đang lưu…' : 'Chọn và lưu thực đơn'}
                      </button>
                    </article>
                  ))}
                </div>
              )}
              <div className="weekly-generate-dialog-actions">
                <button type="button" className="weekly-plan-secondary-button" onClick={() => setShowGenerateDialog(false)}>
                  Hủy
                </button>
                <button
                  type="button"
                  className="weekly-plan-ai-button"
                  onClick={() => void generatePersonalizedPlan()}
                  disabled={actionLoading || plansByDate.has(generationDate)}
                >
                  {generatingPlan ? 'Đang lọc và xếp hạng…' : recommendations.length ? 'Tạo lại danh sách' : 'Xem thực đơn được gợi ý'}
                </button>
              </div>
            </section>
          </div>
        )}
      </main>
    </UserLayout>
  );
}
