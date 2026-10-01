import React, { useState } from 'react';
import {
  FILTER_CHIPS_MOCK,
  FOOD_RECOMMENDATIONS_MOCK,
  type FilterChipOption,
} from '@/constants/dashboardMockData';
import FoodCard from './FoodCard';

export const RecommendationSection: React.FC = () => {
  const [selectedFilter, setSelectedFilter] = useState<string>('all');
  const [favorites, setFavorites] = useState<Record<string, boolean>>({
    'rec-2': true,
  });

  const handleToggleFavorite = (id: string) => {
    setFavorites((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const filteredFoods = FOOD_RECOMMENDATIONS_MOCK.filter((food) => {
    if (selectedFilter === 'all') return true;
    return food.tags.includes(selectedFilter);
  });

  const renderChipIcon = (type?: FilterChipOption['icon']) => {
    switch (type) {
      case 'leaf':
        return (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
            <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
          </svg>
        );
      case 'protein':
        return (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="m6.5 6.5 11 11" />
            <path d="m21 21-1-1a5 5 0 0 0-7.07 0l-.93.93a5 5 0 0 1-7.07 0L4 20" />
            <path d="m3 3 1 1a5 5 0 0 0 7.07 0l.93-.93a5 5 0 0 1 7.07 0L20 4" />
          </svg>
        );
      case 'clock':
        return (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
        );
      case 'vietnam':
        return (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
          </svg>
        );
      default:
        return null;
    }
  };

  return (
    <section className="recommendation-section" aria-labelledby="recommendation-heading">
      {/* Header Row */}
      <div className="recommendation-header-row">
        <div className="recommendation-title-group">
          <h2 id="recommendation-heading" className="recommendation-title">
            Gợi ý dành riêng cho bạn
          </h2>
          <p className="recommendation-subtitle">
            Dựa trên mục tiêu, sở thích và lịch sử bữa ăn
          </p>
        </div>

        {/* Filter Chips */}
        <div className="filter-chips-wrap" role="tablist">
          {FILTER_CHIPS_MOCK.map((chip) => {
            const isActive = selectedFilter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`filter-chip ${isActive ? 'active' : ''}`}
                onClick={() => setSelectedFilter(chip.id)}
              >
                {renderChipIcon(chip.icon)}
                <span>{chip.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Food Cards Grid */}
      <div className="food-cards-grid">
        {filteredFoods.map((food) => (
          <FoodCard
            key={food.id}
            food={food}
            isFavorite={!!favorites[food.id]}
            onToggleFavorite={handleToggleFavorite}
          />
        ))}
      </div>
    </section>
  );
};

export default RecommendationSection;
