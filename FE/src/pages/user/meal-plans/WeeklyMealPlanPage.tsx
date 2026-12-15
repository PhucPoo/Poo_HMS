import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { isAxiosError } from 'axios';
import { toast } from 'sonner';
import { confirmAction } from '@/utils/confirm';
import { useSearchParams } from 'react-router-dom';
import UserLayout from '@/layouts/UserLayout';
import { useAuth } from '@/contexts/AuthContext';
import AutoDismissMessage from '@/components/common/AutoDismissMessage';
import SmartImage from '@/components/common/SmartImage';
import LoadingSpinner from '@/components/common/LoadingSpinner';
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
  { value: 'Dinner', label: 'Bữa tối' },
  { value: 'Dessert', label: 'Tráng miệng' },
];

const WEEKDAY_LABELS = ['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy', 'Chủ Nhật'];
const WEEKDAY_SHORT_LABELS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
const FOODS_PER_PAGE = 12;
const shortDateFormatter = new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit' });
const fullDateFormatter = new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
const longDateFormatter = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'long' });
const weeklyPlansCache = new Map<string, MealPlanDto[]>();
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
  return shortDateFormatter.format(date);
}

function normalizeMealType(value: string): MealPlanItemPayload['mealType'] | null {
  const mealType = value.trim().toLowerCase();
  if (mealType === 'breakfast' || mealType === 'bữa sáng') return 'Breakfast';
  if (mealType === 'lunch' || mealType === 'bữa trưa') return 'Lunch';
  if (mealType === 'dinner' || mealType === 'bữa tối') return 'Dinner';
  if (mealType === 'snack' || mealType === 'bữa phụ') return 'Snack';
  if (mealType === 'soup' || mealType === 'món canh' || mealType === 'canh') return 'Lunch';
  if (mealType === 'dessert' || mealType === 'tráng miệng') return 'Dessert';
  return null;
}

function isRecommendedMealPlan(plan: MealPlanDto | undefined) {
  const notes = plan?.notes?.trim().toLowerCase();
  return notes?.startsWith('thực đơn knowledge-based recommendation') === true
    || notes === 'thực đơn gợi ý theo tuần.';
}

function normalizeCategory(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .trim()
    .toLowerCase();
}

function getMealTypeRestriction(
  categoryName: string,
  mealType: MealPlanItemPayload['mealType'],
  foodName = '',
) {
  const category = normalizeCategory(categoryName);
  const isSnack = category.includes('bua phu') || category.includes('snack') || category.includes('an vat');
  const isNutritionDrink =
    (category.includes('do uong') || category.includes('thuc uong') || category.includes('nuoc uong') || category.includes('drink') || category.includes('beverage'))
    && (category.includes('dinh duong') || category.includes('nutrition'));
  const normalizedFoodName = normalizeCategory(foodName);
  const isSoup =
    category.includes('canh') || category.includes('soup')
    || normalizedFoodName.includes('canh') || normalizedFoodName.includes('soup');
  const isDessert = category.includes('trang mieng') || category.includes('dessert');

  if (isSoup && !['Lunch', 'Dinner'].includes(mealType)) {
    return 'Món canh chỉ được thêm vào bữa trưa hoặc bữa tối.';
  }
  if ((isSnack || isNutritionDrink) && ['Breakfast', 'Lunch', 'Dinner'].includes(mealType)) {
    return 'Không thể thêm món bữa phụ hoặc đồ uống dinh dưỡng vào bữa sáng, bữa trưa hoặc bữa tối.';
  }
  if (mealType === 'Dessert' && !isDessert) {
    return 'Chỉ món thuộc danh mục món tráng miệng mới có thể thêm vào món tráng miệng.';
  }
  return null;
}

function isSoup(food: FoodRecommendationDto) {
  const category = normalizeCategory(food.categoryName);
  const name = normalizeCategory(food.foodName);
  return category.includes('canh') || category.includes('soup')
    || name.includes('canh') || name.includes('soup');
}

function isRainbowVegetable(food: FoodRecommendationDto) {
  return normalizeCategory(food.foodName).includes('rau cu ngu sac');
}

export default function WeeklyMealPlanPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const userId = Number(user?.id);
  const [initialSelectedDate] = useState(() => getInitialSelectedDate(searchParams.get('date')));
  const [weekStart, setWeekStart] = useState(() => getMonday(initialSelectedDate));
  const [selectedDate, setSelectedDate] = useState(() => toDateKey(initialSelectedDate));
  const [plans, setPlans] = useState<MealPlanDto[]>(
    () => weeklyPlansCache.get(`${Number(user?.id)}:${toDateKey(getMonday(initialSelectedDate))}`) ?? [],
  );
  const [draftPlans, setDraftPlans] = useState<Record<string, MealPlanDto['details']>>({});
  const [detailPlan, setDetailPlan] = useState<MealPlanDto | null>(null);
  const [showPlanDetails, setShowPlanDetails] = useState(false);
  const [foods, setFoods] = useState<FoodRecommendationDto[]>(() => foodApi.peekAll() ?? []);
  const [selectedFood, setSelectedFood] = useState<FoodRecommendationDto | null>(null);
  const [foodDetail, setFoodDetail] = useState<FoodDetailDto | null>(null);
  const [foodDetailLoading, setFoodDetailLoading] = useState(false);
  const [foodDetailError, setFoodDetailError] = useState<string | null>(null);
  const [foodCategory, setFoodCategory] = useState('');
  const [foodNameSearch, setFoodNameSearch] = useState('');
  const [foodPage, setFoodPage] = useState(1);
  const [mealType, setMealType] = useState<MealPlanItemPayload['mealType']>('Breakfast');
  const [loadingPlans, setLoadingPlans] = useState(
    () => !weeklyPlansCache.has(`${Number(user?.id)}:${toDateKey(getMonday(initialSelectedDate))}`),
  );
  const [loadingFoods, setLoadingFoods] = useState(() => foodApi.peekAll() === null);
  const [pageError, setPageError] = useState<string | null>(null);
  const [foodError, setFoodError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionWarning, setActionWarning] = useState<string[]>([]);
  const [actionLoading, setActionLoading] = useState(false);
  const [generatingPlan, setGeneratingPlan] = useState(false);
  const [scoreLoading, setScoreLoading] = useState(false);
  const [scoreError, setScoreError] = useState<string | null>(null);
  const [menuScore, setMenuScore] = useState<MealPlanScoreDto | null>(null);
  const [calorieTarget, setCalorieTarget] = useState<{ date: string; value: number } | null>(null);
  const [calorieTargetError, setCalorieTargetError] = useState<string | null>(null);
  const [calorieTargetRetry, setCalorieTargetRetry] = useState(0);
  const [recommendations, setRecommendations] = useState<MealPlanDto[]>([]);
  const [recommendationWarnings, setRecommendationWarnings] = useState<string[]>([]);
  const [recommendationError, setRecommendationError] = useState<string | null>(null);
  const [showGenerateDialog, setShowGenerateDialog] = useState(false);
  const [showWeeklyDialog, setShowWeeklyDialog] = useState(false);
  const [weeklySuggestions, setWeeklySuggestions] = useState<MealPlanDto[]>([]);
  const [weeklyWarnings, setWeeklyWarnings] = useState<string[]>([]);
  const [weeklyError, setWeeklyError] = useState<string | null>(null);
  const [generationDate, setGenerationDate] = useState(() => toDateKey(initialSelectedDate));
  const weekKey = toDateKey(weekStart);
  const activeRequestKey = `${userId}:${weekKey}`;
  const activeRequestKeyRef = useRef(activeRequestKey);
  activeRequestKeyRef.current = activeRequestKey;
  const plansRequestId = useRef(0);
  const scoreRequestId = useRef(0);

  const weekDates = useMemo(
    () => Array.from({ length: 7 }, (_, index) => addDays(weekStart, index)),
    [weekStart],
  );
  const plansByDate = useMemo(
    () => new Map(plans.map((plan) => [plan.planDate.slice(0, 10), plan])),
    [plans],
  );
  const totalCalories = useMemo(
    () => plans
      .filter((plan) => plan.status === 'Active')
      .reduce((total, plan) => total + plan.totalCalories, 0),
    [plans],
  );
  const totalMeals = useMemo(
    () => plans
      .filter((plan) => plan.status === 'Active')
      .reduce((total, plan) => total + (plan.details?.length ?? 0), 0),
    [plans],
  );
  const selectedPlan = plansByDate.get(selectedDate);
  const selectedDraftDetails = draftPlans[selectedDate];
  const selectedPlanLocked = selectedPlan?.status === 'Pending';
  const selectedPlanItemsLocked = selectedPlan?.status !== 'Rejected' && isRecommendedMealPlan(selectedPlan);
  const selectedDetails = selectedDraftDetails ?? selectedPlan?.details ?? [];
  const hasSelectedItems = selectedDetails.length > 0;
  const selectedCalories = hasSelectedItems && selectedDetails.every((item) => item.calories != null)
    ? selectedDetails.reduce((total, item) => total + (item.calories ?? 0) * item.quantity, 0)
    : null;
  const calorieDifference = calorieTarget?.date === selectedDate && selectedCalories !== null
    ? selectedCalories - calorieTarget.value
    : null;

  useEffect(() => {
    scoreRequestId.current += 1;
    setMenuScore(null);
    setScoreError(null);
    setScoreLoading(false);
  }, [userId, selectedDate, selectedPlan, selectedDraftDetails]);

  useEffect(() => {
    if (!hasSelectedItems || !Number.isInteger(userId) || userId <= 0) return;
    let active = true;
    setCalorieTarget(null);
    setCalorieTargetError(null);
    void mealPlanApi.getTargetCalories(userId, selectedDate)
      .then((response) => {
        const target = response.data.targetCalories;
        if (!response.data.success || typeof target !== 'number' || !Number.isFinite(target) || target <= 0) {
          throw new Error(response.data.message || 'Không thể xác định mục tiêu kcal.');
        }
        if (active) setCalorieTarget({ date: selectedDate, value: target });
      })
      .catch((error: unknown) => {
        if (active) setCalorieTargetError(getErrorMessage(error, 'Không thể xác định mục tiêu kcal.'));
      });
    return () => { active = false; };
  }, [userId, selectedDate, hasSelectedItems, calorieTargetRetry]);
  const foodCategories = useMemo(() => {
    const categories = new Map<string, string>();
    foods.forEach((food) => {
      const key = normalizeCategory(food.categoryName);
      if (key && !categories.has(key)) categories.set(key, food.categoryName.trim());
    });
    return [...categories.entries()];
  }, [foods]);
  const foodImagesById = useMemo(
    () => new Map(foods.map((food) => [food.foodID, food.image])),
    [foods],
  );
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
    if (activeRequestKeyRef.current !== activeRequestKey) return;
    const requestId = ++plansRequestId.current;
    const isCurrentRequest = () =>
      plansRequestId.current === requestId && activeRequestKeyRef.current === activeRequestKey;

    if (!Number.isInteger(userId) || userId <= 0) {
      setPageError('Không xác định được tài khoản hiện tại. Vui lòng đăng nhập lại.');
      setLoadingPlans(false);
      return;
    }

    setLoadingPlans(!weeklyPlansCache.has(activeRequestKey));
    setPageError(null);
    try {
      const response = await mealPlanApi.getByWeek(userId, weekKey);
      if (!response.data.success) {
        throw new Error(response.data.message || 'Máy chủ không thể tải kế hoạch tuần.');
      }
      const weeklyPlans = response.data.items ?? [];
      const plansWithDetails = await Promise.all(
        weeklyPlans.map(async (plan) => {
          if (plan.details != null) return plan;

          const detailResponse = await mealPlanApi.getById(plan.mealPlanID);
          if (!detailResponse.data.success || !detailResponse.data.data) {
            throw new Error(detailResponse.data.message || 'Không thể tải món ăn trong kế hoạch.');
          }
          return detailResponse.data.data;
        }),
      );
      if (isCurrentRequest()) {
        weeklyPlansCache.set(activeRequestKey, plansWithDetails);
        setPlans(plansWithDetails);
      }
    } catch (error) {
      if (isCurrentRequest()) setPageError(getErrorMessage(error, 'Không thể tải kế hoạch tuần từ máy chủ.'));
    } finally {
      if (isCurrentRequest()) setLoadingPlans(false);
    }
  }, [activeRequestKey, userId, weekKey]);

  useEffect(() => {
    void loadPlans();
    return () => {
      plansRequestId.current += 1;
    };
  }, [loadPlans]);

  useEffect(() => {
    let active = true;

    async function loadFoods() {
      if (!Number.isInteger(userId) || userId <= 0) {
        setFoodError('Không xác định được tài khoản hiện tại. Vui lòng đăng nhập lại.');
        setLoadingFoods(false);
        return;
      }

      setLoadingFoods(foodApi.peekAll() === null);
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
    const cached = weeklyPlansCache.get(`${userId}:${toDateKey(nextWeek)}`);
    setPlans(cached ?? []);
    setLoadingPlans(!cached);
    setPageError(null);
    setWeekStart(nextWeek);
    setSelectedDate(toDateKey(nextWeek));
  };

  const selectToday = () => {
    const today = new Date();
    const todayWeek = getMonday(today);
    if (toDateKey(todayWeek) !== weekKey) {
      const cached = weeklyPlansCache.get(`${userId}:${toDateKey(todayWeek)}`);
      setPlans(cached ?? []);
      setLoadingPlans(!cached);
      setPageError(null);
      setWeekStart(todayWeek);
    }
    setSelectedDate(toDateKey(today));
  };

  const saveSelectedPlan = async () => {
    if (!Number.isInteger(userId) || userId <= 0) return;
    const items = selectedDraftDetails ?? [];
    if (items.length === 0 || selectedPlanLocked) return;

    const mealCalories = new Map<string, number>();
    for (const item of items) {
      const normalizedMealType = normalizeMealType(item.mealType);
      if (normalizedMealType) {
        mealCalories.set(
          normalizedMealType,
          (mealCalories.get(normalizedMealType) ?? 0) + (item.calories ?? 0) * item.quantity,
        );
      }
    }
    const mainMealCalories = ['Lunch', 'Dinner'].map(
      (mainMealType) => mealCalories.get(mainMealType) ?? 0,
    );
    const supplementCalories = ['Snack', 'Dessert'].map(
      (supplementType) => mealCalories.get(supplementType) ?? 0,
    );
    if (
      supplementCalories.some((calories, index) =>
        items.some((item) => normalizeMealType(item.mealType) === ['Snack', 'Dessert'][index])
        && mainMealCalories.some((mainCalories) => mainCalories <= calories))
    ) {
      toast.error('Bữa phụ và tráng miệng phải ít kcal hơn từng bữa trưa và bữa tối.');
      return;
    }

    setActionLoading(true);
    setActionError(null);
    try {
      const payload = {
        planDate: selectedDate,
        items: items.map((item) => ({
          foodID: item.foodID,
          mealType: normalizeMealType(item.mealType) ?? item.mealType as MealPlanItemPayload['mealType'],
          quantity: item.quantity,
        })),
      };
      const response = selectedPlan
        ? await mealPlanApi.submitForReview(userId, selectedPlan.mealPlanID, payload)
        : await mealPlanApi.createForUser(userId, payload);
      if (!response.data.success) {
        throw new Error(response.data.message || 'Không thể gửi thực đơn để duyệt.');
      }
      setDraftPlans((current) => {
        const next = { ...current };
        delete next[selectedDate];
        return next;
      });
      toast.success('Đã lưu thực đơn và gửi Admin chờ duyệt. Trong thời gian này bạn chưa thể chỉnh sửa thực đơn ngày này.');
      await loadPlans();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Không thể gửi thực đơn để duyệt.'));
    } finally {
      setActionLoading(false);
    }
  };

  const openGenerateDialog = () => {
    const isAvailable = (date: Date) => {
      const dateKey = toDateKey(date);
      return !plansByDate.has(dateKey) && !draftPlans[dateKey]?.length;
    };
    const firstAvailableDate = weekDates.find(isAvailable);
    setGenerationDate(
      isAvailable(dateFromKey(selectedDate)) ? selectedDate : firstAvailableDate ? toDateKey(firstAvailableDate) : selectedDate,
    );
    setRecommendations([]);
    setRecommendationWarnings([]);
    setRecommendationError(null);
    setShowGenerateDialog(true);
  };

  const openWeeklyDialog = () => {
    setWeeklySuggestions([]);
    setWeeklyWarnings([]);
    if (weekKey < toDateKey(getMonday(new Date()))) {
      setWeeklyError('Vui lòng chọn tuần hiện tại hoặc tuần trong tương lai.');
    } else if (weekDates.some((date) => plansByDate.has(toDateKey(date)) || draftPlans[toDateKey(date)]?.length)) {
      setWeeklyError('Tuần bạn chọn đã có ngày có thực đơn hoặc bản nháp. Vui lòng chọn tuần khác.');
    } else {
      setWeeklyError(null);
    }
    setShowWeeklyDialog(true);
  };

  const generateWeeklyPlan = async () => {
    if (!Number.isInteger(userId) || userId <= 0) return;
    if (weekKey < toDateKey(getMonday(new Date()))) {
      setWeeklyError('Vui lòng chọn tuần hiện tại hoặc tuần trong tương lai.');
      return;
    }
    if (weekDates.some((date) => plansByDate.has(toDateKey(date)) || draftPlans[toDateKey(date)]?.length)) {
      setWeeklyError('Tuần bạn chọn đã có ngày có thực đơn hoặc bản nháp. Vui lòng chọn tuần khác.');
      return;
    }
    setActionLoading(true);
    setGeneratingPlan(true);
    setWeeklyError(null);
    setWeeklySuggestions([]);
    setWeeklyWarnings([]);
    try {
      const response = await mealPlanApi.getWeeklyRecommendations(userId, weekKey);
      if (!response.data.success || response.data.items?.length !== 7) {
        throw new Error(response.data.message || 'Không thể tạo đủ thực đơn cho 7 ngày.');
      }
      setWeeklySuggestions(response.data.items);
      setWeeklyWarnings(response.data.warnings ?? []);
    } catch (error) {
      setWeeklyError(getErrorMessage(error, 'Không thể gợi ý thực đơn tuần.'));
    } finally {
      setGeneratingPlan(false);
      setActionLoading(false);
    }
  };

  const saveWeeklyPlan = async () => {
    if (!Number.isInteger(userId) || userId <= 0 || weeklySuggestions.length !== 7) return;
    setActionLoading(true);
    setWeeklyError(null);
    try {
      const plans = weeklySuggestions.map((plan) => {
        const items = (plan.details ?? []).map((detail) => {
          const mealType = normalizeMealType(detail.mealType);
          if (!mealType) throw new Error(`Loại bữa "${detail.mealType}" không hợp lệ.`);
          return { foodID: detail.foodID, mealType, quantity: detail.quantity };
        });
        if (items.length === 0) throw new Error('Thực đơn gợi ý không có món ăn.');
        return { planDate: plan.planDate, items, notes: 'Thực đơn gợi ý theo tuần.' };
      });
      const response = await mealPlanApi.saveWeeklyRecommendations(userId, weekKey, plans);
      if (!response.data.success) throw new Error(response.data.message || 'Không thể lưu thực đơn tuần.');
      setShowWeeklyDialog(false);
      setWeeklySuggestions([]);
      setActionWarning(response.data.warnings ?? []);
      toast.success('Đã lưu 7 thực đơn và gửi Admin chờ duyệt.');
      await loadPlans();
    } catch (error) {
      setWeeklyError(getErrorMessage(error, 'Không thể lưu thực đơn tuần.'));
    } finally {
      setActionLoading(false);
    }
  };

  const generatePersonalizedPlan = async () => {
    if (!Number.isInteger(userId) || userId <= 0) return;
    if (plansByDate.has(generationDate) || draftPlans[generationDate]?.length) {
      setRecommendationError('Ngày đã chọn đã có thực đơn hoặc bản nháp. Hãy chọn một ngày còn trống.');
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
      toast.error(getErrorMessage(error, 'Không thể gợi ý thực đơn cho ngày đã chọn.'));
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
        const normalizedMealType = normalizeMealType(detail.mealType);
        const meal = MEALS.find((option) => option.value === normalizedMealType);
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
      toast.success('Đã lưu thực đơn gợi ý và gửi Admin chờ duyệt.');
      setActionWarning(response.data.warnings ?? []);
      await loadPlans();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Không thể lưu thực đơn được chọn.'));
    } finally {
      setActionLoading(false);
    }
  };

  const addFoodToSelectedPlan = async (food: FoodRecommendationDto) => {
    if (!Number.isInteger(userId) || userId <= 0) return;
    if (selectedPlanLocked) {
      toast.error('Thực đơn đang chờ Admin duyệt nên không thể chỉnh sửa.');
      return;
    }
    const targetMealType = mealType;
    const mealLabel = MEALS.find((meal) => meal.value === targetMealType)?.label ?? targetMealType;
    const restriction = getMealTypeRestriction(food.categoryName, targetMealType, food.foodName);
    if (restriction) {
      toast.error(`Món "${food.foodName}" không được thêm vào ${mealLabel}.`);
      return;
    }

    setActionLoading(true);
    setActionError(null);
    setActionWarning([]);
    try {
      const warningResponse = await mealPlanApi.getFoodWarnings(userId, food.foodID);
      if (!warningResponse.data.success) {
        throw new Error(warningResponse.data.message || 'Không thể kiểm tra lưu ý sức khỏe cho món ăn.');
      }

      const warnings = warningResponse.data.warnings ?? [];
      setActionWarning(warnings);
      if (
        warnings.length > 0 &&
        !await confirmAction(`${warnings.join('\n\n')}\n\nBạn vẫn muốn thêm món này vào thực đơn?`)
      ) {
        return;
      }

      const currentDetails = draftPlans[selectedDate] ?? selectedPlan?.details ?? [];
      const existingSameFood = currentDetails.find(
        (detail) =>
          detail.foodID === food.foodID
          && normalizeMealType(detail.mealType) === targetMealType,
      );
      if (existingSameFood && existingSameFood.quantity + 1 > 2) {
        toast.error('Mỗi món chỉ được có số lượng tối đa là 2. Hãy chọn món khác cho bữa ăn này.');
        return;
      }
      if (
        targetMealType === 'Dinner'
        && isRainbowVegetable(food)
        && (existingSameFood?.quantity ?? 0) >= 2
      ) {
        toast.error('Món rau củ ngũ sắc ở bữa tối chỉ được có số lượng tối đa là 2.');
        return;
      }
      const existingFoods = currentDetails
        .map((detail) => foods.find((item) => item.foodID === detail.foodID))
        .filter((item): item is FoodRecommendationDto => item !== undefined);

      if (isSoup(food) && targetMealType !== 'Lunch' && targetMealType !== 'Dinner') {
        toast.error('Món canh chỉ được thêm vào bữa trưa hoặc bữa tối.');
        return;
      }
      if (
        isSoup(food)
        && currentDetails.some((detail) =>
          normalizeMealType(detail.mealType) === targetMealType
          && existingFoods.some((item) => item.foodID === detail.foodID && isSoup(item)),
        )
      ) {
        toast.error('Mỗi bữa trưa hoặc tối chỉ được có một món canh với số lượng tối đa là 1.');
        return;
      }
      if (targetMealType === 'Snack') {
        const snackQuantity = currentDetails
          .filter((detail) => normalizeMealType(detail.mealType) === 'Snack')
          .reduce((total, detail) => total + detail.quantity, 0);
        if (snackQuantity + 1 > 2) {
          toast.error('Bữa phụ chỉ được có tổng số lượng tối đa là 2 món.');
          return;
        }
      }

      const nextItemId = Math.min(0, ...currentDetails.map((detail) => detail.mealPlanDetailID)) - 1;
      const newDetail = {
        mealPlanDetailID: nextItemId,
        mealPlanID: selectedPlan?.mealPlanID ?? 0,
        foodID: food.foodID,
        mealType: targetMealType,
        quantity: 1,
        calories: food.calories,
        protein: food.protein,
        carb: food.carb,
        fat: food.fat,
        foodName: food.foodName,
        foodImage: food.image,
      };
      setDraftPlans((current) => ({
        ...current,
        [selectedDate]: existingSameFood
          ? (current[selectedDate] ?? selectedPlan?.details ?? []).map((detail) =>
              detail.mealPlanDetailID === existingSameFood.mealPlanDetailID
                ? { ...detail, quantity: detail.quantity + 1 }
                : detail,
            )
          : [...(current[selectedDate] ?? selectedPlan?.details ?? []), newDetail],
      }));
      toast.success(existingSameFood
        ? `Đã tăng số lượng "${food.foodName}" lên ${existingSameFood.quantity + 1}.`
        : `Đã thêm "${food.foodName}" vào bản nháp. Nhấn “Lưu thực đơn” để gửi Admin duyệt.`);
      setActionWarning(warnings);
    } catch (error) {
      const message = getErrorMessage(error, 'Không thể thêm món vào kế hoạch.');
      if (
        message.startsWith('Không thể thêm món bữa phụ hoặc đồ uống dinh dưỡng')
        || message.startsWith('Món thuộc danh mục bữa trưa hoặc bữa tối')
        || message.startsWith('Món canh chỉ được thêm vào bữa trưa hoặc bữa tối')
        || message.startsWith('Chỉ món thuộc danh mục món canh')
        || message.startsWith('Chỉ món thuộc danh mục món tráng miệng')
      ) {
        toast.error(`Món "${food.foodName}" không được thêm vào ${mealLabel}.`);
      } else {
        toast.error(message);
      }
    } finally {
      setActionLoading(false);
    }
  };

  const removeFood = async (mealPlanDetailId: number) => {
    if (selectedPlanLocked || selectedPlanItemsLocked) return;
    const currentDetails = draftPlans[selectedDate] ?? selectedPlan?.details ?? [];
    setDraftPlans((current) => ({
      ...current,
      [selectedDate]: currentDetails.filter((detail) => detail.mealPlanDetailID !== mealPlanDetailId),
    }));
    toast.success('Đã xóa món khỏi bản nháp. Nhấn “Lưu thực đơn” để gửi thay đổi duyệt.');
    setActionError(null);
    setActionWarning([]);
  };

  const scoreSelectedPlan = async () => {
    if (!Number.isInteger(userId) || userId <= 0 || !hasSelectedItems) return;

    const requestId = ++scoreRequestId.current;
    setScoreLoading(true);
    setScoreError(null);
    setMenuScore(null);
    try {
      const response = selectedPlan?.status === 'Active' && !selectedDraftDetails
        ? await mealPlanApi.getScoreForDate(userId, selectedDate)
        : await mealPlanApi.previewScore(userId, {
            planDate: selectedDate,
            items: selectedDetails.map((item) => ({
              foodID: item.foodID,
              mealType: normalizeMealType(item.mealType) ?? item.mealType as MealPlanItemPayload['mealType'],
              quantity: item.quantity,
            })),
          });
      if (requestId !== scoreRequestId.current) return;
      if (!response.data.success || !response.data.score) {
        throw new Error(response.data.message || 'Không thể chấm điểm thực đơn.');
      }
      setMenuScore(response.data.score);
    } catch (error) {
      if (requestId === scoreRequestId.current) {
        setScoreError(getErrorMessage(error, 'Không thể chấm điểm thực đơn.'));
      }
    } finally {
      if (requestId === scoreRequestId.current) setScoreLoading(false);
    }
  };

  const deleteSelectedPlan = async () => {
    if (!selectedPlan) return;

    const confirmed = await confirmAction(
      `Bạn có chắc muốn xóa thực đơn ngày ${longDateFormatter.format(dateFromKey(selectedDate))}? Dữ liệu đã tạo sẽ bị xóa.`,
    );
    if (!confirmed) return;

    setActionLoading(true);
    setActionError(null);
    try {
      const response = await mealPlanApi.deletePlan(selectedPlan.mealPlanID);
      if (!response.data.success) {
        throw new Error(response.data.message || 'Không thể xóa thực đơn.');
      }
      toast.success('Đã xóa thực đơn của ngày đã chọn.');
      const remainingPlans = plans.filter((plan) => plan.mealPlanID !== selectedPlan.mealPlanID);
      weeklyPlansCache.set(activeRequestKey, remainingPlans);
      setPlans(remainingPlans);
      void loadPlans();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Không thể xóa thực đơn.'));
    } finally {
      setActionLoading(false);
    }
  };

  const weekRange = `${fullDateFormatter.format(weekDates[0])} – ${fullDateFormatter.format(weekDates[6])}`;
  const activePlans = plans.filter((plan) => plan.status === 'Active');
  const weekProtein = activePlans.reduce((total, plan) => total + plan.totalProtein, 0);
  const weekCarbs = activePlans.reduce((total, plan) => total + plan.totalCarb, 0);
  const weekFat = activePlans.reduce((total, plan) => total + plan.totalFat, 0);

  return (
    <UserLayout>
      <main className="weekly-plan-page">
        {(actionLoading || generatingPlan) && <div className="busy-overlay" aria-hidden="true" />}
        <div className="weekly-plan-heading">
          <div>
            <h1>Lập kế hoạch bữa ăn tuần</h1>
            <p>Chọn món ăn gợi ý và sắp xếp thực đơn theo ngày.</p>
          </div>
          <div className="weekly-plan-heading-actions">
            <button
              type="button"
              className="weekly-plan-secondary-button"
              onClick={() => window.print()}
              disabled={activePlans.length === 0}
              title={activePlans.length === 0 ? 'Chưa có thực đơn đang sử dụng để in' : undefined}
            >
              In kế hoạch
            </button>
            <button
              type="button"
              className="weekly-plan-primary-button"
              onClick={() => void saveSelectedPlan()}
              disabled={actionLoading || selectedPlanLocked || !selectedDraftDetails?.length}
              title={selectedPlanLocked
                ? 'Thực đơn đang chờ duyệt không thể chỉnh sửa'
                : !selectedDraftDetails?.length
                  ? 'Thêm món ăn vào bản nháp trước khi lưu'
                  : 'Gửi thực đơn trong ngày đang chọn để Admin duyệt'}
            >
              {actionLoading ? 'Đang lưu…' : 'Lưu thực đơn'}
            </button>
            <button
              type="button"
              className="weekly-plan-ai-button"
              onClick={openGenerateDialog}
              disabled={actionLoading}
              title="Nhận các thực đơn được lọc và xếp hạng theo mục tiêu, bệnh lý và dị ứng"
            >
              {generatingPlan && showGenerateDialog ? 'Đang xếp hạng…' : '✨ Gợi ý thực đơn theo ngày'}
            </button>
            <button
              type="button"
              className="weekly-plan-ai-button"
              onClick={openWeeklyDialog}
              disabled={actionLoading || loadingPlans}
              title="Gợi ý thực đơn cho cả tuần đang xem"
            >
              ✨ Gợi ý thực đơn theo tuần
            </button>
          </div>
        </div>

        {(actionError || actionWarning.length > 0) && (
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
                {actionWarning.length > 0 && (
                  <div className="weekly-plan-alert is-warning" role="alert">
                    <div>
                      <strong>Lưu ý</strong>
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
              <p className="weekly-summary-caption">{activePlans.length} ngày được duyệt · {totalMeals} món ăn</p>
              <div className="weekly-summary-macros">
                <div><strong>{formatNumber(weekProtein)}g</strong><span>Protein</span></div>
                <div><strong>{formatNumber(weekCarbs)}g</strong><span>Carb</span></div>
                <div><strong>{formatNumber(weekFat)}g</strong><span>Chất béo</span></div>
              </div>
              <p className="weekly-summary-note">Chỉ tính thực đơn đang sử dụng đã được Admin duyệt.</p>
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
            <nav className="weekly-mobile-day-picker" aria-label="Chọn ngày trong tuần">
              {weekDates.map((date, index) => {
                const dateKey = toDateKey(date);
                const isSelected = dateKey === selectedDate;
                return (
                  <button
                    type="button"
                    className={isSelected ? 'is-selected' : undefined}
                    key={dateKey}
                    aria-label={`${WEEKDAY_LABELS[index]} ${formatShortDate(date)}`}
                    aria-pressed={isSelected}
                    onClick={() => setSelectedDate(dateKey)}
                  >
                    <strong>{WEEKDAY_SHORT_LABELS[index]}</strong>
                    <span>{date.getDate()}</span>
                  </button>
                );
              })}
            </nav>

            {pageError ? (
              <AutoDismissMessage resetKey={pageError}>
                <div className="weekly-plan-state is-error" role="alert">
                  <p>{pageError}</p>
                  <button type="button" onClick={() => void loadPlans()}>Thử tải lại</button>
                </div>
              </AutoDismissMessage>
            ) : loadingPlans ? (
              <LoadingSpinner label="Đang tải kế hoạch…" />
            ) : (
              <div className="weekly-calendar-scroll">
                <div className="weekly-calendar-grid">
                  {weekDates.map((date, index) => {
                    const dateKey = toDateKey(date);
                    const plan = plansByDate.get(dateKey);
                    const details = draftPlans[dateKey] ?? plan?.details ?? [];
                    const isSelected = dateKey === selectedDate;
                    const isToday = dateKey === toDateKey(new Date());
                    const visibleCalories = details.length > 0
                      ? draftPlans[dateKey]
                        ? details.reduce((total, detail) =>
                            total + (detail.calories ?? 0) * detail.quantity, 0)
                        : plan?.totalCalories ?? null
                      : null;

                    return (
                      <article
                        className={`weekly-day-column ${isSelected ? 'is-selected' : ''}`}
                        key={dateKey}
                        data-plan-status={plan?.status ?? 'Empty'}
                        data-has-draft={Boolean(draftPlans[dateKey])}
                      >
                        <button
                          type="button"
                          className={`weekly-day-heading ${isToday ? 'is-today' : ''}`}
                          onClick={() => setSelectedDate(dateKey)}
                        >
                          <strong>{WEEKDAY_LABELS[index]}</strong>
                          <span>{formatShortDate(date)}</span>
                          {isToday && <small>Hôm nay</small>}
                        </button>
                        {plan && (
                          <div className={`weekly-plan-status is-${plan.status?.toLowerCase() ?? 'pending'}`}>
                            <span>{plan.status === 'Pending' ? 'Chờ duyệt' : plan.status === 'Active' ? 'Đang sử dụng' : 'Bị từ chối'}</span>
                            <button
                              type="button"
                              onClick={() => {
                                setDetailPlan(plan);
                                setShowPlanDetails(false);
                              }}
                            >
                              Xem thực đơn
                            </button>
                          </div>
                        )}
                        {draftPlans[dateKey] && (
                          <p className="weekly-plan-draft-note">Bản nháp · chưa gửi duyệt</p>
                        )}
                        {MEALS.map((meal) => {
                          const mealDetails = details.filter((detail) => normalizeMealType(detail.mealType) === meal.value);
                          return (
                            <section className="weekly-meal-slot" key={meal.value}>
                              <h3>{meal.label}</h3>
                              {mealDetails.length ? (
                                <div className={`weekly-meal-items ${mealDetails.length > 1 ? 'has-multiple' : ''}`}>
                                  {mealDetails.map((detail) => (
                                    <div className="weekly-meal-item" key={detail.mealPlanDetailID}>
                                      {(detail.foodImage || foodImagesById.get(detail.foodID)) ? (
                                        <SmartImage
                                          src={detail.foodImage || foodImagesById.get(detail.foodID) || undefined}
                                          alt={detail.foodName || ''}
                                        />
                                      ) : (
                                        <span className="weekly-meal-item-image-empty" aria-hidden="true">🍽️</span>
                                      )}
                                      {detail.quantity > 1 && (
                                        <span className="weekly-meal-quantity">×{detail.quantity}</span>
                                      )}
                                      <button
                                        type="button"
                                        onClick={() => void removeFood(detail.mealPlanDetailID)}
                                        disabled={actionLoading || !isSelected || selectedPlanLocked || selectedPlanItemsLocked}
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
                                  {(detail.foodImage || foodImagesById.get(detail.foodID)) ? (
                                    <SmartImage
                                      src={detail.foodImage || foodImagesById.get(detail.foodID) || undefined}
                                      alt={detail.foodName || ''}
                                    />
                                  ) : (
                                    <span className="weekly-meal-item-image-empty" aria-hidden="true">🍽️</span>
                                  )}
                                  {detail.quantity > 1 && (
                                    <span className="weekly-meal-quantity">×{detail.quantity}</span>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => void removeFood(detail.mealPlanDetailID)}
                                    disabled={actionLoading || !isSelected || selectedPlanLocked || selectedPlanItemsLocked}
                                    aria-label={`Xóa ${detail.foodName || `món #${detail.foodID}`}`}
                                    title="Xóa món"
                                  >×</button>
                                </div>
                              ))}
                            </div>
                          </section>
                        )}
                        {visibleCalories !== null && (
                          <p className="weekly-day-total">
                            Tổng năng lượng <strong>{formatNumber(visibleCalories)} kcal</strong>
                          </p>
                        )}
                      </article>
                    );
                  })}
                </div>
              </div>
            )}
            <p className="weekly-plan-hint">
              Đang chọn: <strong>{longDateFormatter.format(dateFromKey(selectedDate))}</strong>.
              {selectedPlan?.status === 'Pending'
                ? 'Thực đơn đang chờ Admin duyệt, bạn chưa thể chỉnh sửa ngày này.'
                : selectedPlan?.status === 'Rejected'
                  ? `Thực đơn đã bị từ chối${selectedPlan.rejectionReason ? `: ${selectedPlan.rejectionReason}` : '.'} Hãy chỉnh sửa món ăn và nhấn “Lưu thực đơn” để gửi duyệt lại.`
                  : selectedDraftDetails?.length
                    ? 'Bản nháp chưa được lưu. Nhấn “Lưu thực đơn” để gửi Admin duyệt.'
                    : 'Thêm món ăn bên dưới để tạo hoặc cập nhật bản nháp thực đơn.'}
            </p>
            {hasSelectedItems && selectedCalories === null ? (
              <p className="weekly-score-error" role="alert">
                Không thể tính kcal thực đơn vì có món chưa có thông tin năng lượng.
              </p>
            ) : hasSelectedItems && calorieTargetError ? (
              <div className="weekly-score-error" role="alert">
                <p>Không thể kiểm tra kcal thực đơn: {calorieTargetError}</p>
                <button type="button" onClick={() => setCalorieTargetRetry((current) => current + 1)}>
                  Thử lại
                </button>
              </div>
            ) : calorieDifference !== null && Math.abs(calorieDifference) > 500 && (
              <p className="weekly-recommendation-calorie-warning weekly-current-calorie-warning" role="status">
                Cảnh báo: Thực đơn hiện tại {calorieDifference < 0 ? 'thiếu' : 'thừa'} hơn 500 kcal
                so với mục tiêu {formatNumber(calorieTarget?.value)} kcal.
              </p>
            )}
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
                  <p><span>Mục tiêu kcal (45%)</span><strong>{menuScore.goalScore.toFixed(1)}</strong></p>
                  <p><span>An toàn bệnh lý/dị ứng (35%)</span><strong>{menuScore.diseaseScore.toFixed(1)}</strong></p>
                  <p><span>Cân bằng P/C/F (10%)</span><strong>{menuScore.balanceScore.toFixed(1)}</strong></p>
                  <p><span>Sở thích (10%)</span><strong>{menuScore.favoriteScore?.toFixed(1) ?? '—'}</strong></p>
                  <p><span>Năng lượng</span><strong>{formatNumber(menuScore.menuCalories)} / {formatNumber(menuScore.targetCalories)} kcal</strong></p>
                  <p><span>Món không có cảnh báo bệnh lý/dị ứng</span><strong>{menuScore.safeDishCount}/{menuScore.totalDishCount}</strong></p>
                  <p><span>Tỷ lệ P/C/F</span><strong>
                    {menuScore.proteinPercentage.toFixed(1)}% / {menuScore.carbPercentage.toFixed(1)}% / {menuScore.fatPercentage.toFixed(1)}%
                  </strong></p>
                </div>
                {/* <p className="weekly-score-note">
                  Chỉ cần một món có cảnh báo bệnh lý hoặc dị ứng, điểm an toàn giảm về 0 (giảm tối đa 35 điểm tổng). Nếu chưa thiết lập sở thích, điểm sở thích là 100. Tỷ lệ P/C/F mục tiêu là 20/50/30; cảnh báo sức khỏe chỉ mang tính tham khảo.
                </p> */}
              </section>
            )}
            <div className="weekly-calendar-footer">
              <button
                type="button"
                className="weekly-plan-primary-button"
                onClick={() => void scoreSelectedPlan()}
                disabled={!hasSelectedItems || actionLoading || loadingPlans || scoreLoading}
                title={!hasSelectedItems ? 'Hãy chọn món ăn để chấm điểm' : 'Chấm điểm thực đơn của ngày đang chọn'}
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
              <p>Chọn món ăn có sẵn để thêm vào bản nháp của ngày đang chọn, sau đó lưu để gửi Admin duyệt.</p>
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
            <LoadingSpinner label="Đang tải danh sách món ăn…" />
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
                    <SmartImage className="weekly-food-image" src={food.image} alt={food.foodName} />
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
                          disabled={actionLoading || selectedPlanLocked}
                          title={selectedPlanLocked
                            ? 'Thực đơn đang chờ duyệt không thể chỉnh sửa'
                            : undefined}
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

        {detailPlan && (
          <div
            className="weekly-dialog-backdrop"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setDetailPlan(null);
            }}
          >
            <section
              className="weekly-plan-detail-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="weekly-plan-detail-title"
            >
              <button
                type="button"
                className="weekly-food-detail-close"
                onClick={() => setDetailPlan(null)}
                aria-label="Đóng chi tiết thực đơn"
              >
                ×
              </button>
              <h2 id="weekly-plan-detail-title">Thực đơn ngày {detailPlan.planDate}</h2>
              <p className={`weekly-plan-status is-${detailPlan.status?.toLowerCase() ?? 'pending'}`}>
                Trạng thái: {detailPlan.status === 'Pending'
                  ? 'Chờ Admin duyệt — thực đơn chưa được xác nhận.'
                  : detailPlan.status === 'Active'
                    ? 'Đã được Admin duyệt và đang sử dụng.'
                    : 'Bị từ chối — vui lòng xem lý do bên dưới.'}
              </p>
              {detailPlan.status === 'Rejected' && detailPlan.rejectionReason && (
                <div className="weekly-plan-rejection-reason">
                  <strong>Lý do từ chối</strong>
                  <p>{detailPlan.rejectionReason}</p>
                </div>
              )}
              <button
                type="button"
                className="weekly-plan-primary-button"
                onClick={() => setShowPlanDetails((visible) => !visible)}
              >
                {showPlanDetails ? 'Ẩn chi tiết thực đơn' : 'Xem chi tiết thực đơn'}
              </button>
              {showPlanDetails && (
                <div className="weekly-plan-detail-items">
                  {(detailPlan.details ?? []).length === 0 ? (
                    <p>Thực đơn chưa có món ăn.</p>
                  ) : (detailPlan.details ?? []).map((item) => (
                    <article className="weekly-plan-detail-item" key={item.mealPlanDetailID}>
                      <div>
                        <span>
                          {MEALS.find((meal) => meal.value === normalizeMealType(item.mealType))?.label ?? item.mealType}
                        </span>
                        <strong>{item.foodName || `Món ăn #${item.foodID}`}</strong>
                        <small>Số lượng: {item.quantity}</small>
                      </div>
                      <p>
                        {formatNumber((item.calories ?? 0) * item.quantity)} kcal ·
                        {' '}P {formatNumber((item.protein ?? 0) * item.quantity)}g ·
                        {' '}C {formatNumber((item.carb ?? 0) * item.quantity)}g ·
                        {' '}F {formatNumber((item.fat ?? 0) * item.quantity)}g
                      </p>
                    </article>
                  ))}
                  <div className="weekly-plan-detail-total">
                    <span>Tổng năng lượng thực đơn</span>
                    <strong>{formatNumber(detailPlan.totalCalories)} kcal</strong>
                  </div>
                </div>
              )}
            </section>
          </div>
        )}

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
                  <SmartImage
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
                <LoadingSpinner label="Đang tải chi tiết món ăn…" />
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
              <h2 id="weekly-generate-dialog-title">Gợi ý thực đơn theo ngày</h2>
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
                  const hasPlan = plansByDate.has(dateKey) || Boolean(draftPlans[dateKey]?.length);
                  return (
                    <option key={dateKey} value={dateKey} disabled={hasPlan}>
                      {WEEKDAY_LABELS[(date.getDay() + 6) % 7]} · {formatShortDate(date)}
                      {hasPlan ? ' — Đã có thực đơn' : ''}
                    </option>
                  );
                })}
              </select>
              {!weekDates.some((date) =>
                !plansByDate.has(toDateKey(date)) && !draftPlans[toDateKey(date)]?.length,
              ) && (
                <p className="weekly-generate-dialog-note" role="status">
                  Tuần này đã có thực đơn hoặc bản nháp cho tất cả các ngày. Hãy chọn tuần khác hoặc xóa thực đơn của ngày cần tạo lại.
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
                      {recommendation.recommendationScore &&
                        Math.abs(recommendation.recommendationScore.menuCalories - recommendation.recommendationScore.targetCalories) >= 500 && (
                        <p className="weekly-recommendation-calorie-warning" role="note">
                          Cảnh báo: Thực đơn {recommendation.recommendationScore.menuCalories < recommendation.recommendationScore.targetCalories ? 'thiếu' : 'thừa'}{' '}
                          {formatNumber(Math.abs(recommendation.recommendationScore.menuCalories - recommendation.recommendationScore.targetCalories))} kcal
                          so với mục tiêu hàng ngày. Ăn như vậy có thể khiến bạn không đạt mục tiêu mong muốn.
                        </p>
                      )}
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
                        <span>Sở thích: {recommendation.recommendationScore?.favoriteScore?.toFixed(1) ?? 'Chưa thiết lập'}</span>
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
        {showWeeklyDialog && (
          <div className="weekly-dialog-backdrop" onMouseDown={(event) => {
            if (event.target === event.currentTarget && !actionLoading) setShowWeeklyDialog(false);
          }}>
            <section className="weekly-generate-dialog" role="dialog" aria-modal="true"
              aria-labelledby="weekly-suggestions-title" aria-busy={generatingPlan}>
              <h2 id="weekly-suggestions-title">Gợi ý thực đơn theo tuần</h2>
              <p>Tuần {weekRange}</p>
              {weeklyError && <p className="weekly-generate-dialog-note is-error" role="alert">{weeklyError}</p>}
              {generatingPlan && (
                <div className="weekly-recommendation-loading" role="status" aria-live="polite">
                  <span className="weekly-recommendation-spinner" aria-hidden="true" />
                  <span>Đang tìm kiếm dữ liệu để gợi ý, xin chờ trong giây lát.</span>
                </div>
              )}
              {weeklyWarnings.map((warning) => (
                <p className="weekly-generate-dialog-note" role="note" key={warning}>{warning}</p>
              ))}
              {weeklySuggestions.length > 0 && (
                <div className="weekly-recommendation-candidates" aria-live="polite">
                  {weeklySuggestions.map((plan, index) => (
                    <article className="weekly-recommendation-candidate" key={plan.planDate}>
                      <div className="weekly-recommendation-candidate-heading">
                        <h4>{WEEKDAY_LABELS[index]} · {formatShortDate(dateFromKey(plan.planDate.slice(0, 10)))}</h4>
                        <strong>{plan.recommendationScore?.totalScore.toFixed(1) ?? '—'}/100</strong>
                      </div>
                      <p className="weekly-recommendation-candidate-meta">
                        {formatNumber(plan.totalCalories)} / {formatNumber(plan.recommendationScore?.targetCalories)} kcal mục tiêu
                        {' · '}P {formatNumber(plan.totalProtein)}g · C {formatNumber(plan.totalCarb)}g · F {formatNumber(plan.totalFat)}g
                      </p>
                      {plan.recommendationScore && Math.abs(plan.recommendationScore.menuCalories - plan.recommendationScore.targetCalories) >= 500 && (
                        <p className="weekly-recommendation-calorie-warning" role="note">
                          Cảnh báo: Thực đơn {plan.recommendationScore.menuCalories < plan.recommendationScore.targetCalories ? 'thiếu' : 'thừa'}{' '}
                          {formatNumber(Math.abs(plan.recommendationScore.menuCalories - plan.recommendationScore.targetCalories))} kcal
                          so với mục tiêu hàng ngày. Ăn như vậy có thể khiến bạn không đạt mục tiêu mong muốn.
                        </p>
                      )}
                      <ul>
                        {(plan.details ?? []).map((detail, detailIndex) => (
                          <li key={`${detail.mealType}-${detail.foodID}-${detailIndex}`}>
                            <span>{MEALS.find((meal) => meal.value === detail.mealType)?.label ?? detail.mealType}</span>
                            <strong>{detail.foodName ?? `Món #${detail.foodID}`}</strong>
                            <small>{formatNumber(detail.calories)} kcal</small>
                          </li>
                        ))}
                      </ul>
                      <div className="weekly-recommendation-candidate-score">
                        <span>Mục tiêu kcal: {plan.recommendationScore?.goalScore.toFixed(1) ?? '—'}</span>
                        <span>Bệnh lý: {plan.recommendationScore?.diseaseScore.toFixed(1) ?? '—'}</span>
                        <span>Cân bằng: {plan.recommendationScore?.balanceScore.toFixed(1) ?? '—'}</span>
                        <span>Sở thích: {plan.recommendationScore?.favoriteScore?.toFixed(1) ?? 'Chưa thiết lập'}</span>
                      </div>
                    </article>
                  ))}
                </div>
              )}
              <div className="weekly-generate-dialog-actions">
                <button type="button" className="weekly-plan-secondary-button"
                  disabled={actionLoading} onClick={() => setShowWeeklyDialog(false)}>Hủy</button>
                <button type="button" className="weekly-plan-ai-button"
                  disabled={actionLoading || loadingPlans} onClick={() => void generateWeeklyPlan()}>
                  {generatingPlan ? 'Đang tạo gợi ý…' : weeklySuggestions.length ? 'Tạo lại gợi ý' : 'Xem gợi ý 7 ngày'}
                </button>
                {weeklySuggestions.length === 7 && (
                  <button type="button" className="weekly-plan-primary-button"
                    disabled={actionLoading} onClick={() => void saveWeeklyPlan()}>
                    {actionLoading ? 'Đang lưu…' : 'Lưu cả tuần'}
                  </button>
                )}
              </div>
            </section>
          </div>
        )}
      </main>
    </UserLayout>
  );
}
