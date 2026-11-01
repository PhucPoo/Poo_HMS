import React from 'react';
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

  return (
    <section className="recommendation-section" aria-labelledby="recommendation-heading">
      <div className="recommendation-header-row">
        <div className="recommendation-title-group">
          <h2 id="recommendation-heading" className="recommendation-title">
            Gợi ý dành riêng cho bạn
          </h2>
          <p className="recommendation-subtitle">
            Món ăn được gợi ý dựa trên thông tin sức khỏe của bạn
          </p>
        </div>
      </div>

      {error && <p role="alert">{error}</p>}
      {favoritesError && <p role="alert">{favoritesError}</p>}
      {favoriteActionError && <p role="alert">{favoriteActionError}</p>}
      {loading ? (
        <p role="status">Đang tải món ăn gợi ý...</p>
      ) : error ? null : foods.length === 0 ? (
        <p>Hiện chưa có món ăn gợi ý. Hãy cập nhật hồ sơ sức khỏe để nhận gợi ý phù hợp.</p>
      ) : (
        <div className="food-cards-grid">
          {foods.map((food) => (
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
      )}
    </section>
  );
};

export default RecommendationSection;
