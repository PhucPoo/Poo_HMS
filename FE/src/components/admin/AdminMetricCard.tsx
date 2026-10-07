import React from 'react';

export interface AdminMetricCardProps {
  id: string;
  title: string;
  value: string | number;
  change: string;
  changeType: 'positive' | 'negative' | 'neutral';
  subtext: string;
  icon: 'users' | 'recipes' | 'mealPlans' | 'retention';
}

export const AdminMetricCard: React.FC<AdminMetricCardProps> = ({ id, title, value, change, changeType, subtext, icon }) => {
  const renderIcon = () => {
    switch (icon) {
      case 'users':
        return (
          <div className="admin-metric-icon-wrap admin-metric-icon-users">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </div>
        );
      case 'recipes':
        return (
          <div className="admin-metric-icon-wrap admin-metric-icon-recipes">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 2v6a3 3 0 0 1-3 3 3 3 0 0 1-3-3V2" />
              <path d="M15 2v18" />
              <path d="M6 2v8a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2V2" />
              <path d="M8 12v8" />
            </svg>
          </div>
        );
      case 'mealPlans':
        return (
          <div className="admin-metric-icon-wrap admin-metric-icon-mealPlans">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
          </div>
        );
      case 'retention':
        return (
          <div className="admin-metric-icon-wrap admin-metric-icon-retention">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
            </svg>
          </div>
        );
    }
  };

  return (
    <div className="admin-metric-card">
      <div className="admin-metric-header">
        <span className="admin-metric-title">{title}</span>
        {renderIcon()}
      </div>

      <div className="admin-metric-body">
        <div className="admin-metric-value">{value}</div>
        <div className="admin-metric-meta">
          <span className={`admin-metric-change ${changeType}`}>
            ↗ {change}
          </span>
          <span className="admin-metric-subtext">{subtext}</span>
        </div>
      </div>
    </div>
  );
};

export default AdminMetricCard;
