import React from 'react';
import type { FoodRecommendationDto } from '@/types/mealPlan';

interface FoodCardProps {
  food: FoodRecommendationDto;
  isFavorite: boolean;
  favoriteDisabled: boolean;
  isUpdatingFavorite: boolean;
  onToggleFavorite: (food: FoodRecommendationDto) => void;
  onViewDetails: (food: FoodRecommendationDto) => void;
}

export const FoodCard: React.FC<FoodCardProps> = ({
  food,
  isFavorite,
  favoriteDisabled,
  isUpdatingFavorite,
  onToggleFavorite,
  onViewDetails,
}) => {
  return (
    <article className="food-card">
      <div className="food-card-media">
        <button
          type="button"
          className="food-card-image-button"
          onClick={() => onViewDetails(food)}
          aria-label={`Xem chi tiết ${food.foodName}`}
        >
          {food.image ? (
            <img src={food.image} alt={food.foodName} className="food-card-img" loading="lazy" />
          ) : (
            <span className="food-card-img" role="img" aria-label={`Chưa có ảnh cho ${food.foodName}`} />
          )}
        </button>

        <button
          type="button"
          className={`food-fav-btn ${isFavorite ? 'active' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(food);
          }}
          disabled={favoriteDisabled || isUpdatingFavorite}
          aria-label={isFavorite ? 'Bỏ lưu món ăn' : 'Lưu món ăn'}
          title={isFavorite ? 'Bỏ lưu' : 'Lưu món'}
          aria-busy={isUpdatingFavorite}
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill={isFavorite ? '#ef4444' : 'none'}
            stroke={isFavorite ? '#ef4444' : 'currentColor'}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
          </svg>
        </button>
      </div>

      <div className="food-card-body">
        <div className="food-card-header">
          <span className="food-card-category">{food.categoryName}</span>
          <h3 className="food-card-title" title={food.foodName}>
            {food.foodName}
          </h3>
        </div>

        <div className="food-card-meta">
          <div className="food-card-stats">
            <div className="food-stat-item">
              <span className="food-stat-val">{food.calories.toLocaleString('vi-VN')}</span>
              <span className="food-stat-label">kcal</span>
            </div>
            <div className="food-stat-item">
              <span className="food-stat-val">{food.protein}g</span>
              <span className="food-stat-label">protein</span>
            </div>
            <div className="food-stat-item">
              <span className="food-stat-val">{food.carb}g</span>
              <span className="food-stat-label">carbs</span>
            </div>
          </div>

          {food.cookingTime != null && (
            <div className="food-card-time" title={`Thời gian chuẩn bị: ${food.cookingTime} phút`}>
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              <span>{food.cookingTime} phút</span>
            </div>
          )}
        </div>
      </div>
    </article>
  );
};

export default FoodCard;
