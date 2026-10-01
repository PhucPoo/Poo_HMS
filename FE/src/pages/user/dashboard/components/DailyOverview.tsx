import React from 'react';
import { DAILY_OVERVIEW_MOCK } from '@/constants/dashboardMockData';

export const DailyOverview: React.FC = () => {
  const { calories, macros } = DAILY_OVERVIEW_MOCK;

  // Circular progress calculations
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (calories.percentage / 100) * circumference;

  return (
    <div className="daily-overview-card">
      <div className="overview-header">
        <div className="overview-calories-meta">
          <span className="overview-label">TỔNG QUAN HÔM NAY</span>
          <div className="overview-calories-val">
            <strong>{calories.current.toLocaleString('vi-VN')}</strong>
            <span> / {calories.target.toLocaleString('vi-VN')} kcal</span>
          </div>
        </div>

        {/* Circular Progress Gauge */}
        <div className="circle-progress-wrap" title={`Đã đạt ${calories.percentage}% mục tiêu calories hôm nay`}>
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

      {/* Macro Nutrient Bars */}
      <div className="overview-macros-list">
        {macros.map((macro) => {
          const ratio = Math.min(100, Math.round((macro.current / macro.target) * 100));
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
    </div>
  );
};

export default DailyOverview;
