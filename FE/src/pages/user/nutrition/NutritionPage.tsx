import { useEffect, useState } from 'react';
import { isAxiosError } from 'axios';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import UserLayout from '@/layouts/UserLayout';
import { mealPlanApi } from '@/services/api/mealPlanApi';
import { nutritionApi, type NutritionNeedsDto } from '@/services/api/nutritionApi';
import type { MealPlanDetailDto, MealPlanDto } from '@/types/mealPlan';
import { ROUTES } from '@/constants/routes';
import AutoDismissMessage from '@/components/common/AutoDismissMessage';
import './nutrition.css';

function toDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getMonday(dateKey: string) {
  const [year, month, day] = dateKey.split('-').map(Number);
  const monday = new Date(year, month - 1, day);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  return toDateKey(monday);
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

function formatDate(dateKey: string) {
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Intl.DateTimeFormat('vi-VN', {
    weekday: 'long',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(year, month - 1, day));
}

function mealLabel(mealType: string) {
  const labels: Record<string, string> = {
    breakfast: 'Bữa sáng',
    lunch: 'Bữa trưa',
    dinner: 'Bữa tối',
    snack: 'Bữa phụ',
    dessert: 'Tráng miệng',
  };
  return labels[mealType.toLowerCase()] ?? mealType;
}

export default function NutritionPage() {
  const { user } = useAuth();
  const userId = Number(user?.id);
  const [selectedDate, setSelectedDate] = useState(() => toDateKey(new Date()));
  const [plan, setPlan] = useState<MealPlanDto | null>(null);
  const [needs, setNeeds] = useState<NutritionNeedsDto | null>(null);
  const [recommendedMeals, setRecommendedMeals] = useState<MealPlanDetailDto[]>([]);
  const [recommendationWarnings, setRecommendationWarnings] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingRecommendations, setLoadingRecommendations] = useState(true);
  const [pageError, setPageError] = useState<string | null>(null);
  const [recommendationError, setRecommendationError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadNutrition() {
      setLoading(true);
      setPageError(null);
      setPlan(null);
      setNeeds(null);

      if (!Number.isInteger(userId) || userId <= 0) {
        setPageError('Không xác định được tài khoản hiện tại. Vui lòng đăng nhập lại.');
        setLoading(false);
        return;
      }

      try {
        const [plansResponse, needsResponse] = await Promise.all([
          mealPlanApi.getByWeek(userId, getMonday(selectedDate)),
          nutritionApi.getDailyNeeds(userId),
        ]);
        if (!plansResponse.data.success) {
          throw new Error(plansResponse.data.message || 'Máy chủ không thể tải thực đơn.');
        }
        if (!needsResponse.data.success || !needsResponse.data.dailyNeeds) {
          throw new Error(needsResponse.data.message || 'Máy chủ không thể tải nhu cầu dinh dưỡng.');
        }

        const selectedPlan = (plansResponse.data.items ?? []).find(
          (item) => item.planDate.slice(0, 10) === selectedDate,
        ) ?? null;
        if (active) {
          setPlan(selectedPlan);
          setNeeds(needsResponse.data.dailyNeeds);
        }
      } catch (error) {
        if (active) {
          setPageError(getErrorMessage(error, 'Không thể tải dữ liệu dinh dưỡng từ máy chủ.'));
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    async function loadPersonalizedRecommendations() {
      setLoadingRecommendations(true);
      setRecommendationError(null);
      setRecommendedMeals([]);
      setRecommendationWarnings([]);
      if (!Number.isInteger(userId) || userId <= 0) {
        setRecommendationError('Không xác định được tài khoản hiện tại.');
        setLoadingRecommendations(false);
        return;
      }

      try {
        const response = await mealPlanApi.getPersonalizedRecommendations(userId, selectedDate);
        if (!response.data.success) {
          throw new Error(response.data.message || 'Máy chủ không thể tải thực đơn gợi ý.');
        }
        if (active) {
          const topRecommendation = response.data.items?.[0];
          const meals = topRecommendation?.details ?? [];
          const lunchAndDinner = ['Lunch', 'Dinner'].flatMap((mealType) => {
            const meal = meals.find(
              (item) => item.mealType.toLowerCase() === mealType.toLowerCase(),
            );
            return meal ? [meal] : [];
          });
          setRecommendedMeals(lunchAndDinner);
          setRecommendationWarnings(response.data.warnings ?? []);
        }
      } catch (error) {
        if (active) {
          setRecommendationError(getErrorMessage(error, 'Không thể tải thực đơn gợi ý từ máy chủ.'));
        }
      } finally {
        if (active) setLoadingRecommendations(false);
      }
    }

    void loadNutrition();
    void loadPersonalizedRecommendations();
    return () => {
      active = false;
    };
  }, [selectedDate, userId]);

  const consumed = plan
    ? {
        calories: plan.totalCalories,
        protein: plan.totalProtein,
        carb: plan.totalCarb,
        fat: plan.totalFat,
      }
    : null;
  const macros = [
    { label: 'Protein', value: consumed?.protein, target: needs?.proteinGrams, color: '#2e8050' },
    { label: 'Carbs', value: consumed?.carb, target: needs?.carbGrams, color: '#f3b644' },
    { label: 'Chất béo', value: consumed?.fat, target: needs?.fatGrams, color: '#f47e62' },
  ];

  return (
    <UserLayout>
      <div className="nutrition-page">
        <div className="nutrition-breadcrumb">Dinh dưỡng · Ăn Khỏe</div>
        <div className="nutrition-heading">
          <div>
            <h1>Dinh dưỡng</h1>
            <p>Hiểu bữa ăn của bạn, cân bằng sức khỏe mỗi ngày.</p>
          </div>
          <div className="nutrition-heading-actions">
            <label className="nutrition-date">
              <span aria-hidden="true">▦</span>
              <span className="sr-only">Chọn ngày</span>
              <input
                aria-label="Chọn ngày xem dinh dưỡng"
                type="date"
                value={selectedDate}
                onChange={(event) => setSelectedDate(event.target.value)}
              />
            </label>
            <Link className="nutrition-primary-action" to={`${ROUTES.mealPlans}?date=${selectedDate}`}>
              <span aria-hidden="true">＋</span> Ghi lại bữa ăn
            </Link>
          </div>
        </div>

        {pageError && (
          <AutoDismissMessage resetKey={pageError}>
            <div className="nutrition-alert" role="alert">
              {pageError}
            </div>
          </AutoDismissMessage>
        )}

        <section className="nutrition-main-grid" aria-label="Tổng quan dinh dưỡng">
          <article className="nutrition-card nutrition-overview">
            <div className="nutrition-card-heading">
              <h2>Tổng quan dinh dưỡng</h2>
              <span className="nutrition-flame" aria-hidden="true">♨</span>
            </div>

            {loading ? (
              <p className="nutrition-state">Đang tải dữ liệu dinh dưỡng…</p>
            ) : needs && consumed ? (
              <>
                <div className="nutrition-calorie-count">
                  <strong>{formatNumber(consumed.calories)}</strong>
                  <span>/ {formatNumber(needs.calories)} kcal</span>
                </div>
                <div className="nutrition-progress-label">
                  <span>Năng lượng trong thực đơn</span>
                  <strong>{Math.min(100, Math.round((consumed.calories / Math.max(needs.calories, 1)) * 100))}%</strong>
                </div>
                <div
                  className="nutrition-progress-track"
                  role="progressbar"
                  aria-label="Năng lượng theo mục tiêu"
                  aria-valuenow={Math.min(100, Math.round((consumed.calories / Math.max(needs.calories, 1)) * 100))}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <span
                    style={{
                      width: `${Math.min(100, (consumed.calories / Math.max(needs.calories, 1)) * 100)}%`,
                    }}
                  />
                </div>
                <p className="nutrition-calorie-caption">
                  Mục tiêu hằng ngày: {formatNumber(needs.calories)} kcal
                </p>
                <div className="nutrition-macro-rings">
                  {macros.map((macro) => {
                    const amount = macro.value ?? 0;
                    const target = macro.target ?? 0;
                    const percent = Math.min(100, target > 0 ? (amount / target) * 100 : 0);
                    return (
                      <div className="nutrition-macro" key={macro.label}>
                        <div
                          className="nutrition-macro-ring"
                          style={{
                            background: `conic-gradient(${macro.color} ${percent}%, #e9eee9 ${percent}% 100%)`,
                          }}
                          aria-label={`${macro.label}: ${formatNumber(amount)} trên ${formatNumber(target)} gam`}
                        >
                          <span>{formatNumber(amount)}g</span>
                        </div>
                        <strong>{macro.label}</strong>
                        <small>/ {formatNumber(target)}g</small>
                      </div>
                    );
                  })}
                </div>
              </>
            ) : needs ? (
              <div className="nutrition-no-plan" role="status">
                <div className="nutrition-calorie-count">
                  <strong>—</strong>
                  <span>/ {formatNumber(needs.calories)} kcal</span>
                </div>
                <p>Chưa có thực đơn được lưu cho ngày này.</p>
              </div>
            ) : (
              <p className="nutrition-state">Chưa có dữ liệu dinh dưỡng cho ngày này.</p>
            )}
          </article>

          <article className="nutrition-card nutrition-meals">
            <div className="nutrition-card-heading">
              <h2>Bữa ăn trong thực đơn</h2>
              <span className="nutrition-date-caption">{formatDate(selectedDate)}</span>
            </div>
            {loading ? (
              <p className="nutrition-state">Đang tải thực đơn…</p>
            ) : plan?.details?.length ? (
              <ul className="nutrition-meal-list">
                {plan.details.map((item) => (
                  <li className="nutrition-meal-item" key={item.mealPlanDetailID}>
                    <div>
                      <span className="nutrition-meal-type">{mealLabel(item.mealType)}</span>
                      <strong>{item.foodName || 'Món ăn'}</strong>
                      <small>{item.quantity} khẩu phần</small>
                    </div>
                    <span className="nutrition-meal-calories">
                      {formatNumber(item.calories)} kcal
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="nutrition-empty-meals">
                <p>Chưa có bữa ăn nào trong thực đơn ngày này.</p>
                <Link to={`${ROUTES.mealPlans}?date=${selectedDate}`}>Mở thực đơn tuần <span aria-hidden="true">→</span></Link>
              </div>
            )}
          </article>
        </section>

        <section className="nutrition-recommendations" aria-labelledby="nutrition-recommendations-title">
          <div className="nutrition-section-heading">
            <div>
              <h2 id="nutrition-recommendations-title">Gợi ý món ăn lành mạnh cá nhân hóa</h2>
              <p>Một món cho bữa trưa và một món cho bữa tối, phù hợp với hồ sơ sức khỏe.</p>
            </div>
            <Link to={ROUTES.mealPlans}>Khám phá thực đơn <span aria-hidden="true">→</span></Link>
          </div>

          {loadingRecommendations ? (
            <p className="nutrition-state">Đang tìm món phù hợp cho bữa trưa và bữa tối…</p>
          ) : recommendationError ? (
            <AutoDismissMessage resetKey={recommendationError}>
              <p className="nutrition-inline-error" role="alert">{recommendationError}</p>
            </AutoDismissMessage>
          ) : recommendedMeals.length ? (
            <>
              {recommendationWarnings.length > 0 && (
                <p className="nutrition-recommendation-warning" role="note">
                  {recommendationWarnings.join(' ')}
                </p>
              )}
              <div className="nutrition-food-grid">
                {recommendedMeals.map((meal) => {
                  return (
                    <article
                      className="nutrition-food-card"
                      key={`${meal.foodID}-${meal.mealType}`}
                    >
                      {meal.foodImage ? (
                        <img src={meal.foodImage} alt="" className="nutrition-food-image" />
                      ) : (
                        <div className="nutrition-food-image nutrition-food-image-empty" aria-hidden="true">
                          Ăn Khỏe
                        </div>
                      )}
                      <div className="nutrition-food-content">
                        <span className="nutrition-food-category">{mealLabel(meal.mealType)}</span>
                        <h3>{meal.foodName || 'Món ăn'}</h3>
                        <div className="nutrition-food-meta">
                          <strong>{formatNumber(meal.calories)} kcal</strong>
                          <span>Protein {formatNumber(meal.protein)}g</span>
                        </div>
                        <Link to={`${ROUTES.mealPlans}?date=${selectedDate}`}>
                          Thêm món vào thực đơn <span aria-hidden="true">→</span>
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            </>
          ) : (
            <p className="nutrition-state">Chưa tìm được món phù hợp cho bữa trưa và bữa tối trong hồ sơ sức khỏe của bạn.</p>
          )}
        </section>

        <p className="nutrition-disclaimer">
          Chỉ số được tổng hợp từ thực đơn đã lưu và nhu cầu dinh dưỡng do máy chủ cung cấp; đây không phải nhật ký ăn uống thực tế.
        </p>
      </div>
    </UserLayout>
  );
}
