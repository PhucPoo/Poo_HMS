import React from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';

export const WeeklyMealPlanCTA: React.FC = () => {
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
          <h3 className="weekly-plan-title">Lên kế hoạch dinh dưỡng cho cả tuần</h3>
          <p className="weekly-plan-sub">Xem, tạo và quản lý thực đơn phù hợp với mục tiêu của bạn.</p>
        </div>
      </div>

      <Link to={ROUTES.mealPlans} className="weekly-plan-btn">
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
        <span>Xem thực đơn</span>
      </Link>
    </section>
  );
};

export default WeeklyMealPlanCTA;
