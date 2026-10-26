import React, { useEffect, useState } from 'react';
import { isAxiosError } from 'axios';
import { useAuth } from '@/contexts/AuthContext';
import UserLayout from '@/layouts/UserLayout';
import { foodApi } from '@/services/api/foodApi';
import { mealPlanApi } from '@/services/api/mealPlanApi';
import { nutritionApi, type NutritionNeedsDto } from '@/services/api/nutritionApi';
import type { FoodRecommendationDto, MealPlanDto } from '@/types/mealPlan';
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
  const [recommendations, setRecommendations] = useState<FoodRecommendationDto[]>([]);
  const [recommendationsLoading, setRecommendationsLoading] = useState(true);
  const [recommendationsError, setRecommendationsError] = useState<string | null>(null);
  const [favoriteIds, setFavoriteIds] = useState<Set<number>>(() => new Set());
  const [favoritesLoading, setFavoritesLoading] = useState(true);
  const [favoritesError, setFavoritesError] = useState<string | null>(null);
  const [favoriteActionError, setFavoriteActionError] = useState<string | null>(null);
  const [updatingFavoriteIds, setUpdatingFavoriteIds] = useState<Set<number>>(() => new Set());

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

    async function loadRecommendations() {
      setRecommendationsLoading(true);
      setRecommendationsError(null);
      try {
        const response = await foodApi.getRecommended(userId);
        if (!response.data.success) {
          throw new Error(response.data.message || 'Máy chủ không thể tải món ăn gợi ý.');
        }
        if (active) setRecommendations(response.data.foods ?? []);
      } catch (error) {
        if (active) {
          console.error('Failed to load dashboard recommendations:', error);
          setRecommendationsError(getErrorMessage(error, 'Không thể tải món ăn gợi ý từ máy chủ.'));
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
    void loadRecommendations();
    void loadFavorites();

    return () => {
      active = false;
    };
  }, [today, userId]);

  const handleToggleFavorite = async (food: FoodRecommendationDto) => {
    if (favoritesLoading || favoritesError || updatingFavoriteIds.has(food.foodID)) return;

    setFavoriteActionError(null);
    setUpdatingFavoriteIds((current) => new Set(current).add(food.foodID));
    try {
      const response = favoriteIds.has(food.foodID)
        ? await foodApi.removeFavorite(userId, food.foodID)
        : await foodApi.addFavorite(userId, food.foodID);

      if (!response.data.success) {
        throw new Error(response.data.message || 'Không thể cập nhật danh sách món đã lưu.');
      }

      setFavoriteIds((current) => {
        const next = new Set(current);
        if (next.has(food.foodID)) next.delete(food.foodID);
        else next.add(food.foodID);
        return next;
      });
    } catch (error) {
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
        />

        {/* Weekly Meal Plan CTA */}
        <WeeklyMealPlanCTA />
      </div>
    </UserLayout>
  );
};

export default UserDashboardPage;
