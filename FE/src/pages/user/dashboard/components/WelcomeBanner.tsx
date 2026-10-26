import React from 'react';

interface WelcomeBannerProps {
  displayName: string;
  onCtaClick?: () => void;
}

export const WelcomeBanner: React.FC<WelcomeBannerProps> = ({ displayName, onCtaClick }) => {
  const dateLabel = new Intl.DateTimeFormat('vi-VN', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
  }).format(new Date());

  return (
    <section className="welcome-banner">
      <div className="welcome-content">
        <div className="welcome-date-badge">
          {dateLabel}
        </div>
        
        <div className="welcome-title-group">
          <h1 className="welcome-greeting">
            Xin chào, {displayName} 👋
          </h1>
          <h2 className="welcome-question">
            Hôm nay mình ăn gì để khỏe?
          </h2>
        </div>

        <p className="welcome-subtitle">
          Khám phá những gợi ý dinh dưỡng và món ăn phù hợp cho ngày hôm nay.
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
