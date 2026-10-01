import React from 'react';
import UserLayout from '@/layouts/UserLayout';
import WelcomeBanner from './components/WelcomeBanner';
import DailyOverview from './components/DailyOverview';
import RecommendationSection from './components/RecommendationSection';
import WeeklyMealPlanCTA from './components/WeeklyMealPlanCTA';
import './dashboard.css';

export const UserDashboardPage: React.FC = () => {
  const handleViewMenuToday = () => {
    const el = document.getElementById('recommendation-heading');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleCreateMealPlan = () => {
    alert('Tính năng lập thực đơn thông minh cho cả tuần đang được kết nối!');
  };

  return (
    <UserLayout>
      <div className="dashboard-page">
        {/* Top Hero Section: Welcome & Daily Overview */}
        <div className="dashboard-top-grid">
          <WelcomeBanner onCtaClick={handleViewMenuToday} />
          <DailyOverview />
        </div>

        {/* Food Recommendation Section */}
        <RecommendationSection />

        {/* Weekly Meal Plan CTA */}
        <WeeklyMealPlanCTA onCreatePlanClick={handleCreateMealPlan} />
      </div>
    </UserLayout>
  );
};

export default UserDashboardPage;
