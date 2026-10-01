import React from 'react';
import { Link } from 'react-router-dom';

export interface AuthHeroProps {
  quote?: string;
  authorName?: string;
  authorTitle?: string;
  authorAvatar?: string;
  rating?: number;
  heroImage?: string;
  badgeText?: string;
}

export const AuthHero: React.FC<AuthHeroProps> = ({
  quote = '“Ăn đúng không cần phức tạp. Mỗi lựa chọn nhỏ hôm nay tạo nên một phiên bản khỏe hơn của bạn.”',
  authorName = 'ThS. Nguyễn Minh An',
  authorTitle = 'Chuyên gia dinh dưỡng ĂN KHỎE',
  authorAvatar = 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=160&auto=format&fit=crop&q=80',
  rating = 5,
  heroImage = 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=1200&auto=format&fit=crop&q=80',
  badgeText = 'ĂN KHỎE',
}) => {
  return (
    <aside className="auth-hero-pane" aria-label="Giới thiệu Ăn Khỏe">
      {/* Background Image & Gradient Overlay */}
      <img
        src={heroImage}
        alt="Nấu ăn lành mạnh cùng Ăn Khỏe"
        className="auth-hero-bg"
        loading="eager"
      />
      <div className="auth-hero-overlay" />

      {/* Top Logo Badge */}
      <Link to="/" className="auth-hero-logo" title="Trang chủ Ăn Khỏe">
        <span className="auth-hero-logo-icon">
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
            <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
            <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
          </svg>
        </span>
        <span className="auth-hero-logo-text">{badgeText}</span>
      </Link>

      {/* Bottom Testimonial & Expert Quote */}
      <div className="auth-hero-quote-card">
        {/* Rating Stars */}
        <div className="auth-hero-stars" aria-label={`Đánh giá ${rating} sao`}>
          {Array.from({ length: rating }).map((_, i) => (
            <svg
              key={i}
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="currentColor"
              stroke="none"
            >
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
          ))}
        </div>

        {/* Quote Content */}
        <blockquote className="auth-hero-quote-text">
          {quote}
        </blockquote>

        {/* Author Info */}
        <div className="auth-hero-author">
          <div className="auth-hero-author-avatar">
            <img src={authorAvatar} alt={authorName} />
          </div>
          <div className="auth-hero-author-info">
            <div className="auth-hero-author-name">{authorName}</div>
            <div className="auth-hero-author-title">{authorTitle}</div>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default AuthHero;
