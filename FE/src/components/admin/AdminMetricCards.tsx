import React, { useEffect, useState } from 'react';
import AdminMetricCard, { AdminMetricCardProps } from './AdminMetricCard';
import { adminApi } from '@/services/api/adminApi';

export const AdminMetricCards: React.FC = () => {
  const [metrics, setMetrics] = useState<AdminMetricCardProps[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadMetrics = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await adminApi.getDashboardMetrics();
        const data = response.data?.metrics;

        if (data) {
          setMetrics([
            {
              id: 'users',
              title: 'Người dùng',
              value: data.totalUsers.toLocaleString('vi-VN'),
              change: data.newUsersThisMonth > 0 ? `+${data.newUsersThisMonth} tháng này` : 'Ổn định',
              changeType: 'positive',
              subtext: `${data.activeUsers} đang hoạt động`,
              icon: 'users',
            },
            {
              id: 'recipes',
              title: 'Món ăn & công thức',
              value: data.totalFoods.toLocaleString('vi-VN'),
              change: data.newFoodsThisMonth > 0 ? `+${data.newFoodsThisMonth} tháng này` : 'Ổn định',
              changeType: 'positive',
              subtext: 'Tổng số món ăn hệ thống',
              icon: 'recipes',
            },
            {
              id: 'mealPlans',
              title: 'Thực đơn',
              value: data.totalMealPlans.toLocaleString('vi-VN'),
              change: data.newMealPlansThisMonth > 0 ? `+${data.newMealPlansThisMonth} tháng này` : 'Ổn định',
              changeType: 'positive',
              subtext: 'Tổng số kế hoạch bữa ăn',
              icon: 'mealPlans',
            },
            {
              id: 'retention',
              title: 'Tỷ lệ duy trì',
              value: `${data.retentionRate}%`,
              change: `${data.activeUsers}/${data.totalUsers}`,
              changeType: data.retentionRate >= 50 ? 'positive' : 'neutral',
              subtext: 'Người dùng đang hoạt động',
              icon: 'retention',
            },
          ]);
        }
      } catch (err) {
        console.error('Failed to load admin metrics:', err);
        setError('Không thể tải dữ liệu thống kê từ máy chủ.');
      } finally {
        setLoading(false);
      }
    };

    loadMetrics();
  }, []);

  if (loading) {
    return (
      <section className="admin-metrics-grid" aria-label="Đang tải dữ liệu">
        <div style={{ padding: '1.5rem', background: '#fff', borderRadius: '12px', gridColumn: 'span 4', textAlign: 'center', color: '#64748b' }}>
          Đang tải số liệu thống kê...
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="admin-metrics-grid" aria-label="Lỗi tải dữ liệu">
        <div style={{ padding: '1.5rem', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '12px', gridColumn: 'span 4', textAlign: 'center', color: '#dc2626' }}>
          {error}
        </div>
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