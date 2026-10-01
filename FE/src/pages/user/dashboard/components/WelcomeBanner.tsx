import React from 'react';
import { CURRENT_USER_MOCK } from '@/constants/dashboardMockData';

interface WelcomeBannerProps {
  onCtaClick?: () => void;
}

export const WelcomeBanner: React.FC<WelcomeBannerProps> = ({ onCtaClick }) => {
  return (
    <section className="welcome-banner">
      <div className="welcome-content">
        <div className="welcome-date-badge">
          THỨ NĂM, 01 THÁNG 10
        </div>
        
        <div className="welcome-title-group">
          <h1 className="welcome-greeting">
            Chào buổi sáng, {CURRENT_USER_MOCK.displayName} 👋
          </h1>
          <h2 className="welcome-question">
            Hôm nay mình ăn gì để khỏe?
          </h2>
        </div>

        <p className="welcome-subtitle">
          Gợi ý được cá nhân hóa theo mục tiêu giảm mỡ và khẩu vị Việt của bạn.
        </p>

        <button
          type="button"
          className="welcome-cta-btn"
          onClick={onCtaClick}
        >
          <span className="welcome-cta-icon">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </span>
          <span>Xem thực đơn hôm nay</span>
        </button>
      </div>

      <div className="welcome-image-wrap">
        <img
          src="https://images.unsplash.com/photo-1540420773420-3366772f4999?w=800&auto=format&fit=crop&q=80"
          alt="Món ăn lành mạnh tươi ngon"
          className="welcome-img"
          loading="eager"
        />
      </div>
    </section>
  );
};

export default WelcomeBanner;
