import React, { useEffect, useState } from 'react';
import AutoDismissMessage from '@/components/common/AutoDismissMessage';
import FeedbackToast from '@/components/common/FeedbackToast';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import type { FoodRecommendationDto } from '@/types/mealPlan';
import FoodCard from './FoodCard';

interface RecommendationSectionProps {
  foods: FoodRecommendationDto[];
  favorites: Set<number>;
  loading: boolean;
  favoritesLoading: boolean;
  error: string | null;
  favoritesError: string | null;
  favoriteActionError: string | null;
  updatingFavoriteIds: Set<number>;
  onToggleFavorite: (food: FoodRecommendationDto) => void;
  onViewDetails: (food: FoodRecommendationDto) => void;
}

export const RecommendationSection: React.FC<RecommendationSectionProps> = ({
  foods,
  favorites,
  loading,
  favoritesLoading,
  error,
  favoritesError,
  favoriteActionError,
  updatingFavoriteIds,
  onToggleFavorite,
  onViewDetails,
}) => {
  const [page, setPage] = useState(1);
  const foodsPerPage = 12;
  const pageCount = Math.max(1, Math.ceil(foods.length / foodsPerPage));
  const currentPage = Math.min(page, pageCount);
  const visibleFoods = foods.slice((currentPage - 1) * foodsPerPage, currentPage * foodsPerPage);

  useEffect(() => {
    setPage(1);
  }, [foods]);

  return (
    <section className="recommendation-section" aria-labelledby="recommendation-heading">
      <div className="recommendation-header-row">
        <div className="recommendation-title-group">
          <h2 id="recommendation-heading" className="recommendation-title">
            Khám phá món ăn
          </h2>
          <p className="recommendation-subtitle">
            Danh sách các món ăn hiện có
          </p>
        </div>
      </div>

      {error && (
        <AutoDismissMessage resetKey={error}>
          <p role="alert">{error}</p>
        </AutoDismissMessage>
      )}
      {favoritesError && (
        <AutoDismissMessage resetKey={favoritesError}>
          <p role="alert">{favoritesError}</p>
        </AutoDismissMessage>
      )}
      {favoriteActionError && (
        <FeedbackToast message={favoriteActionError} type="error" />
      )}
      {loading ? (
        <LoadingSpinner label="Đang tải danh sách món ăn…" />
      ) : error ? null : foods.length === 0 ? (
        <p>Hiện chưa có món ăn.</p>
      ) : (
        <>
          <div className="food-cards-grid">
            {visibleFoods.map((food) => (
              <FoodCard
                key={food.foodID}
                food={food}
                isFavorite={favorites.has(food.foodID)}
                favoriteDisabled={favoritesLoading || Boolean(favoritesError)}
                isUpdatingFavorite={updatingFavoriteIds.has(food.foodID)}
                onToggleFavorite={onToggleFavorite}
                onViewDetails={onViewDetails}
              />
            ))}
          </div>
          {pageCount > 1 && (
            <nav className="recommendation-pagination" aria-label="Phân trang món ăn">
              <button
                type="button"
                onClick={() => setPage(currentPage - 1)}
                disabled={currentPage === 1}
                aria-label="Trang trước"
              >
                ←
              </button>
              <span aria-live="polite">Trang {currentPage} / {pageCount}</span>
              <button
                type="button"
                onClick={() => setPage(currentPage + 1)}
                disabled={currentPage === pageCount}
                aria-label="Trang sau"
              >
                →
              </button>
            </nav>
          )}
        </>
      )}
    </section>
  );
};

export default RecommendationSection;
