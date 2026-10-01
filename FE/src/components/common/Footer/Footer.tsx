import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

export const Footer: React.FC = () => {
  return (
    <footer className="site-footer">
      <div className="footer-container">
        <div className="footer-top">
          <div className="footer-brand">
            <div className="footer-logo">
              <div
                style={{
                  width: 30,
                  height: 30,
                  background: 'linear-gradient(135deg, #22c55e, #15803d)',
                  borderRadius: 8,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#fff',
                }}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                >
                  <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
                  <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
                </svg>
              </div>
              <span style={{ fontSize: '1.1rem', fontWeight: 800, color: '#14532d' }}>ĂN KHỎE</span>
            </div>
            <p className="footer-slogan">
              Hệ thống dinh dưỡng thông minh và cá nhân hóa thực đơn lành mạnh dành riêng cho người Việt.
            </p>
          </div>

          <div>
            <h4 className="footer-heading">Khám phá</h4>
            <ul className="footer-links">
              <li>
                <Link to="/" className="footer-link">
                  Trang chủ
                </Link>
              </li>
              <li>
                <Link to="/foods" className="footer-link">
                  Thực đơn chuẩn
                </Link>
              </li>
              <li>
                <Link to="/nutrition" className="footer-link">
                  Tính toán Macro & TDEE
                </Link>
              </li>
              <li>
                <Link to="/progress" className="footer-link">
                  Theo dõi tiến độ
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="footer-heading">Cộng đồng</h4>
            <ul className="footer-links">
              <li>
                <Link to="/community" className="footer-link">
                  Chia sẻ bữa ăn
                </Link>
              </li>
              <li>
                <Link to="/recipes" className="footer-link">
                  Công thức Eat Clean
                </Link>
              </li>
              <li>
                <Link to="/blogs" className="footer-link">
                  Cẩm nang sức khỏe
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="footer-heading">Hỗ trợ & Liên hệ</h4>
            <ul className="footer-links">
              <li className="footer-link">Hotline: 1900 8888</li>
              <li className="footer-link">Email: support@ankhoe.vn</li>
              <li className="footer-link">Thứ 2 - Chủ Nhật (8:00 - 21:00)</li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} ĂN KHỎE - All rights reserved. Sức khỏe cho mọi gia đình Việt.</p>
          <p>Điều khoản sử dụng · Chính sách bảo mật</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
