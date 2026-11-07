import React, { useEffect, useState } from 'react';
import { adminApi } from '@/services/api/adminApi';
import AutoDismissMessage from '@/components/common/AutoDismissMessage';
import { TopUsedFood } from '@/types/admin';

export const TopUsedFoodsWidget: React.FC = () => {
  const [topFoods, setTopFoods] = useState<TopUsedFood[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTopFoods = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await adminApi.getTopUsedFoods(3);
        if (response.data.success && response.data.topFoods) {
          setTopFoods(response.data.topFoods);
        }
      } catch (err) {
        console.error('Failed to load top foods:', err);
        setError('Không thể tải danh sách món ăn yêu thích nhất.');
      } finally {
        setLoading(false);
      }
    };

    fetchTopFoods();
  }, []);

  const getRankBadgeClass = (rank: number) => {
    switch (rank) {
      case 1:
        return 'rank-badge-gold';
      case 2:
        return 'rank-badge-silver';
      case 3:
        return 'rank-badge-bronze';
      default:
        return 'rank-badge-default';
    }
  };

  return (
    <div className="admin-widget-card">
      <div className="admin-widget-header">
        <div>
          <h3 className="admin-widget-title">Món ăn được yêu thích nhất</h3>
          <p className="admin-widget-subtitle">
            Bảng xếp hạng 3 món ăn được sử dụng nhiều nhất trong thực đơn người dùng
          </p>
        </div>
        <span className="admin-widget-tag">Thực tế</span>
      </div>

      <div className="admin-widget-body">
        {loading && (
          <div className="admin-widget-loading">
            <div className="spinner-sm" />
            <span>Đang tải xếp hạng món ăn...</span>
          </div>
        )}

        {error && (
          <AutoDismissMessage resetKey={error}>
            <div className="admin-widget-error">
              <span>{error}</span>
            </div>
          </AutoDismissMessage>
        )}

        {!loading && !error && topFoods.length === 0 && (
          <div className="admin-widget-empty">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="1.5">
              <path d="M18 2v6a3 3 0 0 1-3 3 3 3 0 0 1-3-3V2" />
              <path d="M15 2v18" />
              <path d="M6 2v8a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2V2" />
              <path d="M8 12v8" />
            </svg>
            <p>Chưa có dữ liệu lượt sử dụng món ăn trong thực đơn.</p>
          </div>
        )}

        {!loading && !error && topFoods.length > 0 && (
          <div className="top-foods-list">
            {topFoods.map((food, index) => {
              const rank = food.rank || index + 1;
              return (
                <div key={food.foodID} className="top-food-item">
                  <div className={`top-food-rank ${getRankBadgeClass(rank)}`}>
                    #{rank}
                  </div>

                  <div className="top-food-img-wrap">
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
                      <div className="top-food-placeholder">🍽️</div>
                    )}
                  </div>

                  <div className="top-food-info">
                    <div className="top-food-name-row">
                      <h4 className="top-food-name">{food.foodName}</h4>
                      {food.categoryName && (
                        <span className="top-food-category">{food.categoryName}</span>
                      )}
                    </div>
                    <div className="top-food-nutrition">
                      <span>{Math.round(food.calories)} kcal</span>
                      <span>·</span>
                      <span>{Math.round(food.protein)}g Protein</span>
                      <span>·</span>
                      <span>{Math.round(food.carb)}g Carb</span>
                      <span>·</span>
                      <span>{Math.round(food.fat)}g Fat</span>
                    </div>
                  </div>

                  <div className="top-food-usage">
                    <span className="top-food-usage-count">{food.usageCount}</span>
                    <span className="top-food-usage-label">lượt sử dụng</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default TopUsedFoodsWidget;
