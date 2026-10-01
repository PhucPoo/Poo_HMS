import React from 'react';
import { WEEKLY_PLAN_BANNER_MOCK } from '@/constants/dashboardMockData';

interface WeeklyMealPlanCTAProps {
  onCreatePlanClick?: () => void;
}

export const WeeklyMealPlanCTA: React.FC<WeeklyMealPlanCTAProps> = ({
  onCreatePlanClick,
}) => {
  return (
    <section className="weekly-plan-card" aria-label="Lập thực đơn tuần">
      <div className="weekly-plan-left">
        <div className="weekly-plan-icon-wrap">
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
        </div>

        <div className="weekly-plan-info">
          <h3 className="weekly-plan-title">{WEEKLY_PLAN_BANNER_MOCK.title}</h3>
          <p className="weekly-plan-sub">{WEEKLY_PLAN_BANNER_MOCK.subtitle}</p>
        </div>
      </div>

      <button
        type="button"
        className="weekly-plan-btn"
        onClick={onCreatePlanClick}
      >
        <svg
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z" />
        </svg>
        <span>{WEEKLY_PLAN_BANNER_MOCK.buttonText}</span>
      </button>
    </section>
  );
};

export default WeeklyMealPlanCTA;
