import React, { useEffect, useState } from 'react';
import { isAxiosError } from 'axios';
import AutoDismissMessage from '@/components/common/AutoDismissMessage';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import SmartImage from '@/components/common/SmartImage';
import { useAuth } from '@/contexts/AuthContext';
import UserLayout from '@/layouts/UserLayout';
import { foodApi } from '@/services/api/foodApi';
import { mealPlanApi } from '@/services/api/mealPlanApi';
import { nutritionApi, type NutritionNeedsDto } from '@/services/api/nutritionApi';
import type { FoodDetailDto, FoodRecommendationDto, MealPlanDto } from '@/types/mealPlan';
import WelcomeBanner from './components/WelcomeBanner';
import DailyOverview from './components/DailyOverview';
import RecommendationSection from './components/RecommendationSection';
import WeeklyMealPlanCTA from './components/WeeklyMealPlanCTA';
import './dashboard.css';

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

export const UserDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const userId = Number(user?.id);
  const today = toDateKey(new Date());
  const [needs, setNeeds] = useState<NutritionNeedsDto | null>(null);
  const [todayPlan, setTodayPlan] = useState<MealPlanDto | null>(null);
  const [nutritionLoading, setNutritionLoading] = useState(true);
  const [nutritionError, setNutritionError] = useState<string | null>(null);
  const [recommendations, setRecommendations] = useState<FoodRecommendationDto[]>(() => foodApi.peekAll() ?? []);
  const [recommendationsLoading, setRecommendationsLoading] = useState(() => foodApi.peekAll() === null);
  const [recommendationsError, setRecommendationsError] = useState<string | null>(null);
  const [favoriteIds, setFavoriteIds] = useState<Set<number>>(() => new Set());
  const [favoritesLoading, setFavoritesLoading] = useState(true);
  const [favoritesError, setFavoritesError] = useState<string | null>(null);
  const [favoriteActionError, setFavoriteActionError] = useState<string | null>(null);
  const [updatingFavoriteIds, setUpdatingFavoriteIds] = useState<Set<number>>(() => new Set());
  const [selectedFood, setSelectedFood] = useState<FoodRecommendationDto | null>(null);
  const [foodDetail, setFoodDetail] = useState<FoodDetailDto | null>(null);
  const [foodDetailLoading, setFoodDetailLoading] = useState(false);
  const [foodDetailError, setFoodDetailError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    if (!Number.isInteger(userId) || userId <= 0) {
      setNutritionError('Không xác định được tài khoản hiện tại. Vui lòng đăng nhập lại.');
      setRecommendationsError('Không xác định được tài khoản hiện tại. Vui lòng đăng nhập lại.');
      setFavoritesError('Không xác định được tài khoản hiện tại. Vui lòng đăng nhập lại.');
      setNutritionLoading(false);
      setRecommendationsLoading(false);
      setFavoritesLoading(false);
      return () => {
        active = false;
      };
    }

    async function loadNutrition() {
      setNutritionLoading(true);
      setNutritionError(null);
      try {
        const [needsResponse, plansResponse] = await Promise.all([
          nutritionApi.getDailyNeeds(userId),
          mealPlanApi.getByWeek(userId, getMonday(today)),
        ]);

        if (!needsResponse.data.success || !needsResponse.data.dailyNeeds) {
          throw new Error(needsResponse.data.message || 'Máy chủ không thể tải nhu cầu dinh dưỡng.');
        }
        if (!plansResponse.data.success) {
          throw new Error(plansResponse.data.message || 'Máy chủ không thể tải thực đơn.');
        }

        if (active) {
          setNeeds(needsResponse.data.dailyNeeds);
          setTodayPlan(
            (plansResponse.data.items ?? []).find((plan) => plan.planDate.slice(0, 10) === today) ?? null,
          );
        }
      } catch (error) {
        if (active) {
          console.error('Failed to load dashboard nutrition:', error);
          setNutritionError(getErrorMessage(error, 'Không thể tải dữ liệu dinh dưỡng từ máy chủ.'));
        }
      } finally {
        if (active) setNutritionLoading(false);
      }
    }

    async function loadFoods() {
      setRecommendationsLoading(foodApi.peekAll() === null);
      setRecommendationsError(null);
      try {
        const response = await foodApi.getAll();
        if (!response.data.success) {
          throw new Error(response.data.message || 'Máy chủ không thể tải danh sách món ăn.');
        }
        if (active) setRecommendations(response.data.foods ?? []);
      } catch (error) {
        if (active) {
          console.error('Failed to load dashboard foods:', error);
          setRecommendationsError(getErrorMessage(error, 'Không thể tải danh sách món ăn từ máy chủ.'));
        }
      } finally {
        if (active) setRecommendationsLoading(false);
      }
    }

    async function loadFavorites() {
      setFavoritesLoading(true);
      setFavoritesError(null);
      try {
        const response = await foodApi.getFavorites(userId);
        if (!response.data.success) {
          throw new Error(response.data.message || 'Máy chủ không thể tải danh sách món đã lưu.');
        }
        if (active) {
          setFavoriteIds(new Set((response.data.foods ?? []).map((food) => food.foodID)));
        }
      } catch (error) {
        if (active) {
          console.error('Failed to load dashboard favorites:', error);
          setFavoritesError(getErrorMessage(error, 'Không thể tải danh sách món đã lưu.'));
        }
      } finally {
        if (active) setFavoritesLoading(false);
      }
    }

    void loadNutrition();
    void loadFoods();
    void loadFavorites();

    return () => {
      active = false;
    };
  }, [today, userId]);

  useEffect(() => {
    const food = selectedFood;
    if (!food) return;
    const foodId = food.foodID;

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
          console.error('Failed to load food details:', error);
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

  const handleToggleFavorite = async (food: FoodRecommendationDto) => {
    if (favoritesLoading || favoritesError || updatingFavoriteIds.has(food.foodID)) return;

    setFavoriteActionError(null);
    const wasFavorite = favoriteIds.has(food.foodID);
    const applyFavorite = (isFavorite: boolean) => setFavoriteIds((current) => {
      const next = new Set(current);
      if (isFavorite) next.add(food.foodID);
      else next.delete(food.foodID);
      return next;
    });
    applyFavorite(!wasFavorite);
    setUpdatingFavoriteIds((current) => new Set(current).add(food.foodID));
    try {
      const response = wasFavorite
        ? await foodApi.removeFavorite(userId, food.foodID)
        : await foodApi.addFavorite(userId, food.foodID);

      if (!response.data.success) {
        throw new Error(response.data.message || 'Không thể cập nhật danh sách món đã lưu.');
      }
    } catch (error) {
      applyFavorite(wasFavorite);
      console.error('Failed to update dashboard favorite:', error);
      setFavoriteActionError(getErrorMessage(error, 'Không thể cập nhật danh sách món đã lưu.'));
    } finally {
      setUpdatingFavoriteIds((current) => {
        const next = new Set(current);
        next.delete(food.foodID);
        return next;
      });
    }
  };

  const fullNameParts = user?.fullName?.trim().split(/\s+/) ?? [];
  const displayName = fullNameParts[fullNameParts.length - 1] || 'bạn';

  const handleViewMenuToday = () => {
    const el = document.getElementById('recommendation-heading');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <UserLayout>
      <div className="dashboard-page">
        {updatingFavoriteIds.size > 0 && <div className="busy-overlay" aria-hidden="true" />}
        {/* Top Hero Section: Welcome & Daily Overview */}
        <div className="dashboard-top-grid">
          <WelcomeBanner displayName={displayName} onCtaClick={handleViewMenuToday} />
          <DailyOverview
            plan={todayPlan}
            needs={needs}
            loading={nutritionLoading}
            error={nutritionError}
          />
        </div>

        {/* Food Recommendation Section */}
        <RecommendationSection
          foods={recommendations}
          favorites={favoriteIds}
          loading={recommendationsLoading}
          favoritesLoading={favoritesLoading}
          error={recommendationsError}
          favoritesError={favoritesError}
          favoriteActionError={favoriteActionError}
          updatingFavoriteIds={updatingFavoriteIds}
          onToggleFavorite={handleToggleFavorite}
          onViewDetails={setSelectedFood}
        />

        {/* Weekly Meal Plan CTA */}
        <WeeklyMealPlanCTA />

        {selectedFood && (
          <div
            className="food-detail-backdrop"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setSelectedFood(null);
            }}
          >
            <section
              className="food-detail-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="food-detail-title"
            >
              <button
                type="button"
                className="food-detail-close"
                onClick={() => setSelectedFood(null)}
                aria-label="Đóng chi tiết món ăn"
              >
                ×
              </button>
              <div className="food-detail-heading">
                {(foodDetail?.image || selectedFood.image) && (
                  <SmartImage
                    src={foodDetail?.image || selectedFood.image || ''}
                    alt={foodDetail?.foodName || selectedFood.foodName}
                  />
                )}
                <div>
                  <span>{foodDetail?.categoryName || selectedFood.categoryName}</span>
                  <h2 id="food-detail-title">{foodDetail?.foodName || selectedFood.foodName}</h2>
                  {foodDetail?.description && <p>{foodDetail.description}</p>}
                </div>
              </div>
              {foodDetailLoading ? (
                <LoadingSpinner label="Đang tải chi tiết món ăn…" />
              ) : foodDetailError ? (
                <AutoDismissMessage resetKey={foodDetailError}>
                  <p className="food-detail-state is-error" role="alert">{foodDetailError}</p>
                </AutoDismissMessage>
              ) : (
                <>
                  <div className="food-detail-nutrition">
                    <div><strong>{foodDetail?.calories ?? selectedFood.calories}</strong><span>kcal</span></div>
                    <div><strong>{foodDetail?.protein ?? selectedFood.protein}g</strong><span>Protein</span></div>
                    <div><strong>{foodDetail?.carb ?? selectedFood.carb}g</strong><span>Carb</span></div>
                    <div><strong>{foodDetail?.fat ?? selectedFood.fat}g</strong><span>Chất béo</span></div>
                    {foodDetail?.fiber != null && <div><strong>{foodDetail.fiber}g</strong><span>Chất xơ</span></div>}
                  </div>
                  {foodDetail && (
                    <div className="food-detail-extra">
                      {(foodDetail.cookingTime != null || foodDetail.difficulty) && (
                        <p>
                          {foodDetail.cookingTime != null && `Thời gian: ${foodDetail.cookingTime} phút`}
                          {foodDetail.cookingTime != null && foodDetail.difficulty && ' · '}
                          {foodDetail.difficulty && `Độ khó: ${foodDetail.difficulty}`}
                        </p>
                      )}
                      {foodDetail.ingredients.length > 0 && (
                        <div>
                          <h3>Nguyên liệu</h3>
                          <ul>
                            {foodDetail.ingredients.map((ingredient) => (
                              <li key={ingredient.ingredientID}>
                                {ingredient.ingredientName}
                                {ingredient.quantity > 0 && ` · ${ingredient.quantity} ${ingredient.unit || ''}`}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </section>
          </div>
        )}
      </div>
    </UserLayout>
  );
};

export default UserDashboardPage;
