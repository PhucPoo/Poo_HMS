import React from 'react';
import AuthHero from './components/AuthHero';
import './auth.css';

export const RegisterPage: React.FC = () => {
  return (
    <div className="auth-page-container">
      {/* 1. Register Hero Section */}
      <AuthHero />

      {/* Right Content Pane (will contain Header, Form, Socials, etc.) */}
      <main className="auth-content-pane">
        {/* Placeholder ready for Register Header & Form steps */}
      </main>
    </div>
  );
};

export default RegisterPage;
