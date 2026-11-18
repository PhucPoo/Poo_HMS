import React from 'react';
import AutoDismissMessage from '@/components/common/AutoDismissMessage';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import type { NutritionNeedsDto } from '@/services/api/nutritionApi';
import type { MealPlanDto } from '@/types/mealPlan';

interface DailyOverviewProps {
  plan: MealPlanDto | null;
  needs: NutritionNeedsDto | null;
  loading: boolean;
  error: string | null;
}

export const DailyOverview: React.FC<DailyOverviewProps> = ({ plan, needs, loading, error }) => {
  const calories = {
    current: plan?.totalCalories ?? 0,
    target: needs?.calories ?? 0,
    percentage: needs?.calories ? Math.min(100, Math.round(((plan?.totalCalories ?? 0) / needs.calories) * 100)) : 0,
  };
  const macros = [
    {
      label: 'Protein',
      current: plan?.totalProtein ?? 0,
      target: needs?.proteinGrams ?? 0,
      unit: 'g',
      color: '#166534',
    },
    {
      label: 'Carbs',
      current: plan?.totalCarb ?? 0,
      target: needs?.carbGrams ?? 0,
      unit: 'g',
      color: '#f59e0b',
    },
    {
      label: 'Chất béo',
      current: plan?.totalFat ?? 0,
      target: needs?.fatGrams ?? 0,
      unit: 'g',
      color: '#f97316',
    },
  ];

  // Circular progress calculations
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (calories.percentage / 100) * circumference;

  return (
    <div className="daily-overview-card">
      {error && (
        <AutoDismissMessage resetKey={error}>
          <p role="alert">{error}</p>
        </AutoDismissMessage>
      )}
      {loading ? (
        <LoadingSpinner label="Đang tải tổng quan dinh dưỡng…" />
      ) : error || !needs ? (
        <p>Chưa có dữ liệu tổng quan dinh dưỡng.</p>
      ) : (
        <>
          <div className="overview-header">
            <div className="overview-calories-meta">
              <span className="overview-label">THỰC ĐƠN HÔM NAY</span>
              <div className="overview-calories-val">
                <strong>{Math.round(calories.current).toLocaleString('vi-VN')}</strong>
                <span> / {Math.round(calories.target).toLocaleString('vi-VN')} kcal</span>
              </div>
              <span className="overview-label">
                {plan ? 'Tổng dinh dưỡng theo thực đơn đã lập' : 'Bạn chưa có thực đơn cho hôm nay'}
              </span>
            </div>

            <div className="circle-progress-wrap" title={`Đạt ${calories.percentage}% mục tiêu calories trong thực đơn`}>
              <svg className="circle-progress-svg" viewBox="0 0 64 64">
                <circle
                  className="circle-progress-bg"
                  cx="32"
                  cy="32"
                  r={radius}
                  strokeWidth="6"
                  fill="transparent"
                />
                <circle
                  className="circle-progress-bar"
                  cx="32"
                  cy="32"
                  r={radius}
                  strokeWidth="6"
                  fill="transparent"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                />
              </svg>
              <span className="circle-progress-text">{calories.percentage}%</span>
            </div>
          </div>

          <div className="overview-macros-list">
            {macros.map((macro) => {
              const ratio = macro.target > 0 ? Math.min(100, Math.round((macro.current / macro.target) * 100)) : 0;
              return (
                <div key={macro.label} className="macro-item">
                  <div className="macro-item-meta">
                    <span className="macro-item-label">{macro.label}</span>
                    <span className="macro-item-val">
                      {macro.current}
                      {macro.unit}{' '}
                      <span className="macro-item-target">
                        / {macro.target}
                        {macro.unit}
                      </span>
                    </span>
                  </div>
                  <div className="macro-progress-track">
                    <div
                      className="macro-progress-fill"
                      style={{
                        width: `${ratio}%`,
                        backgroundColor: macro.color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};

export default DailyOverview;
