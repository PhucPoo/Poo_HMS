import React from 'react';
import { Link } from 'react-router-dom';

export interface TermsAgreementProps {
  id?: string;
  name?: string;
  checked?: boolean;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  termsUrl?: string;
  privacyUrl?: string;
  error?: string;
}

export const TermsAgreement: React.FC<TermsAgreementProps> = ({
  id = 'agreeTerms',
  name = 'agreeTerms',
  checked = false,
  onChange,
  termsUrl = '/terms',
  privacyUrl = '/privacy',
  error,
}) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
      <div className="auth-terms-group">
        <div className="auth-terms-checkbox-wrap">
          <input
            id={id}
            name={name}
            type="checkbox"
            className="auth-terms-checkbox"
            checked={checked}
            onChange={onChange}
          />
        </div>
        <label htmlFor={id} className="auth-terms-label">
          Tôi đồng ý với{' '}
          <Link to={termsUrl} className="auth-terms-link" onClick={(e) => e.stopPropagation()}>
            Điều khoản sử dụng
          </Link>{' '}
          và{' '}
          <Link to={privacyUrl} className="auth-terms-link" onClick={(e) => e.stopPropagation()}>
            Chính sách bảo mật
          </Link>{' '}
          của ĂN KHỎE.
        </label>
      </div>
      {error && <span className="auth-field-error" style={{ marginLeft: 26 }}>{error}</span>}
    </div>
  );
};

export default TermsAgreement;
