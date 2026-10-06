import React from 'react';
import { ADMIN_METRICS_MOCK } from '@/constants/adminMockData';
import AdminMetricCard from './AdminMetricCard';

export const AdminMetricCards: React.FC = () => {
  return (
    <section className="admin-metrics-grid" aria-label="Tổng quan số liệu">
      {ADMIN_METRICS_MOCK.map((metric) => (
        <AdminMetricCard key={metric.id} metric={metric} />
      ))}
    </section>
  );
};

export default AdminMetricCards;
