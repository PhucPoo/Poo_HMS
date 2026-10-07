import React, { useEffect, useState } from 'react';
import AdminMetricCard, { AdminMetricCardProps } from './AdminMetricCard';
import { userApi } from '@/services/api/userApi';
import { foodApi } from '@/services/api/foodApi';
import { mealPlanApi } from '@/services/api/mealPlanApi';

export const AdminMetricCards: React.FC = () => {
  const [metrics, setMetrics] = useState<AdminMetricCardProps[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadMetrics = async () => {
      try {
        const [usersResponse, foodsResponse, mealPlansResponse] =
          await Promise.all([
            userApi.getAll(),
            foodApi.getAll(),
            mealPlanApi.getAll(),
          ]);

        const users = usersResponse.data.data;
        const foods = foodsResponse.data.data;
        const mealPlans = mealPlansResponse.data.data;

        setMetrics([
          {
            id: 'users',
            title: 'Người dùng',
            value: users.length,
            change: '',
            changeType: 'positive',
            subtext: 'Tổng số người dùng',
            icon: 'users',
          },
          {
            id: 'recipes',
            title: 'Món ăn & công thức',
            value: foods.length,
            change: '',
            changeType: 'positive',
            subtext: 'Tổng số món ăn',
            icon: 'recipes',
          },
          {
            id: 'mealPlans',
            title: 'Thực đơn',
            value: mealPlans.length,
            change: '',
            changeType: 'positive',
            subtext: 'Tổng số thực đơn',
            icon: 'mealPlans',
          },
          {
            id: 'retention',
            title: 'Tỷ lệ duy trì',
            value: '—',
            change: '',
            changeType: 'neutral',
            subtext: 'Chưa có dữ liệu',
            icon: 'retention',
          },
        ]);
      } catch (error) {
        console.error('Failed to load admin metrics:', error);
      } finally {
        setLoading(false);
      }
    };

    loadMetrics();
  }, []);

  if (loading) {
    return (
      <section className="admin-metrics-grid">
        <div>Đang tải số liệu...</div>
      </section>
    );
  }

  return (
    <section
      className="admin-metrics-grid"
      aria-label="Tổng quan số liệu"
    >
      {metrics.map((metric) => (
        <AdminMetricCard
          key={metric.id}
          {...metric}
        />
      ))}
    </section>
  );
};

export default AdminMetricCards;