import React, { useCallback, useEffect, useState, useMemo } from 'react';
import { isAxiosError } from 'axios';
import AdminLayout from '@/layouts/AdminLayout';
import AdminTitleBar from '@/components/admin/AdminTitleBar';
import AutoDismissMessage from '@/components/common/AutoDismissMessage';
import { useAutoDismiss } from '@/hooks/useAutoDismiss';
import { adminApi } from '@/services/api/adminApi';
import { AdminMealPlanDto } from '@/types/admin';
import defaultAvatar from '@/assets/images/avatar_basic.png';
import '@/pages/admin/admin.css';
import './meal-review.css';

function getErrorMessage(error: unknown, fallback: string) {
  if (isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message || error.message || fallback;
  }
  return error instanceof Error ? error.message : fallback;
}

function getLocalDateValue(value?: string | null) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

interface MealPlanManagementPageProps {
  reviewOnly?: boolean;
}

export const MealPlanManagementPage: React.FC<MealPlanManagementPageProps> = ({ reviewOnly = false }) => {
  const [mealPlans, setMealPlans] = useState<AdminMealPlanDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [keyword, setKeyword] = useState('');
  const [appliedKeyword, setAppliedKeyword] = useState('');
  const [createdDate, setCreatedDate] = useState('');
  const [appliedCreatedDate, setAppliedCreatedDate] = useState('');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 6;

  // Modals
  const [selectedPlan, setSelectedPlan] = useState<AdminMealPlanDto | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [deleteConfirmPlan, setDeleteConfirmPlan] = useState<AdminMealPlanDto | null>(null);
  const [rejectingPlan, setRejectingPlan] = useState<AdminMealPlanDto | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  useAutoDismiss(Boolean(feedbackMessage), () => setFeedbackMessage(null), feedbackMessage);

  const fetchMealPlans = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const params: { keyword?: string; status?: string } = {};
      if (reviewOnly) params.status = 'Pending';
      if (appliedKeyword) params.keyword = appliedKeyword;

      const response = await adminApi.getMealPlans(params);
      if (response.data.success && response.data.items) {
        setMealPlans(response.data.items);
      } else {
        setMealPlans([]);
      }
    } catch (err) {
      console.error('Failed to load meal plans:', err);
      setError('Không thể tải danh sách thực đơn từ máy chủ.');
    } finally {
      setLoading(false);
    }
  }, [appliedKeyword, reviewOnly]);

  useEffect(() => {
    void fetchMealPlans();
  }, [fetchMealPlans]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
    setAppliedKeyword(keyword.trim());
    setAppliedCreatedDate(createdDate);
  };

  const filteredMealPlans = useMemo(() => {
    const searchTerm = appliedKeyword.toLocaleLowerCase();
    return mealPlans.filter((plan) => {
      const matchesKeyword = !searchTerm || [plan.userName, plan.userEmail, plan.notes]
        .some((value) => value?.toLocaleLowerCase().includes(searchTerm));
      const matchesCreatedDate =
        !reviewOnly || !appliedCreatedDate || getLocalDateValue(plan.createdAt) === appliedCreatedDate;
      return matchesKeyword && matchesCreatedDate;
    });
  }, [mealPlans, appliedKeyword, appliedCreatedDate, reviewOnly]);

  const totalPages = Math.ceil(filteredMealPlans.length / pageSize) || 1;
  const paginatedMealPlans = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredMealPlans.slice(start, start + pageSize);
  }, [filteredMealPlans, currentPage, pageSize]);

  // View Detail
  const handleViewDetail = async (plan: AdminMealPlanDto) => {
    try {
      setLoadingDetail(true);
      setDetailError(null);
      setSelectedPlan(plan);
      const res = await adminApi.getMealPlanDetail(plan.mealPlanID);
      if (res.data.success && res.data.data) {
        setSelectedPlan(res.data.data);
      } else {
        setSelectedPlan(plan);
      }
    } catch (err) {
      console.error('Failed to load plan detail:', err);
      setSelectedPlan(plan);
      setDetailError(getErrorMessage(err, 'Không thể tải chi tiết thực đơn.'));
    } finally {
      setLoadingDetail(false);
    }
  };

  // Delete Meal Plan
  const handleConfirmDelete = async () => {
    if (!deleteConfirmPlan) return;
    try {
      setActionLoading(true);
      const res = await adminApi.deleteMealPlan(deleteConfirmPlan.mealPlanID);
      if (res.data.success) {
        setFeedbackMessage({
          type: 'success',
          text: `Đã xóa thực đơn #${deleteConfirmPlan.mealPlanID} thành công.`,
        });
        setDeleteConfirmPlan(null);
        setMealPlans((plans) => plans.filter((plan) => plan.mealPlanID !== deleteConfirmPlan.mealPlanID));
        if (paginatedMealPlans.length === 1 && currentPage > 1) {
          setCurrentPage((page) => page - 1);
        }
      }
    } catch (err) {
      console.error('Failed to delete meal plan:', err);
      setFeedbackMessage({
        type: 'error',
        text: 'Không thể xóa thực đơn.',
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleApprove = async (plan: AdminMealPlanDto) => {
    if (!window.confirm(`Duyệt thực đơn ngày ${plan.planDate} của ${plan.userName || `người dùng #${plan.userID}`}?`)) return;
    setActionLoading(true);
    try {
      const response = await adminApi.approveMealPlan(plan.mealPlanID);
      if (!response.data.success) throw new Error(response.data.message || 'Không thể duyệt thực đơn.');
      setSelectedPlan(null);
      setFeedbackMessage({ type: 'success', text: 'Đã duyệt thực đơn. Người dùng sẽ nhận được thông báo.' });
      await fetchMealPlans();
    } catch (err) {
      setFeedbackMessage({
        type: 'error',
        text: getErrorMessage(err, 'Không thể duyệt thực đơn.'),
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    if (!rejectingPlan) return;
    const reason = rejectionReason.trim();
    if (!reason) {
      setFeedbackMessage({ type: 'error', text: 'Vui lòng nhập lý do từ chối thực đơn.' });
      return;
    }

    setActionLoading(true);
    try {
      const response = await adminApi.rejectMealPlan(rejectingPlan.mealPlanID, reason);
      if (!response.data.success) throw new Error(response.data.message || 'Không thể từ chối thực đơn.');
      setRejectingPlan(null);
      setSelectedPlan(null);
      setRejectionReason('');
      setFeedbackMessage({ type: 'success', text: 'Đã từ chối thực đơn. Người dùng sẽ nhận được lý do qua thông báo.' });
      await fetchMealPlans();
    } catch (err) {
      setFeedbackMessage({
        type: 'error',
        text: getErrorMessage(err, 'Không thể từ chối thực đơn.'),
      });
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <AdminLayout>
      <div className="admin-page-content">
        {/* Title and Action Bar */}
        <AdminTitleBar
          title={reviewOnly ? 'Duyệt thực đơn chờ duyệt' : 'Quản lý Thực đơn'}
          subtitle={
            reviewOnly
              ? 'Kiểm tra thành phần và thông tin dinh dưỡng trước khi xác nhận hoặc từ chối thực đơn.'
              : 'Theo dõi và quản lý kế hoạch bữa ăn, khẩu phần dinh dưỡng của người dùng'
          }
        />

        {/* Feedback Alert */}
        {feedbackMessage && (
          <div
            style={{
              padding: '0.85rem 1.25rem',
              borderRadius: '8px',
              backgroundColor: feedbackMessage.type === 'success' ? '#ecfdf5' : '#fef2f2',
              color: feedbackMessage.type === 'success' ? '#15803d' : '#dc2626',
              border: `1px solid ${feedbackMessage.type === 'success' ? '#a7f3d0' : '#fecaca'}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontWeight: 600,
              fontSize: '0.88rem',
            }}
          >
            <span>{feedbackMessage.text}</span>
            <button
              onClick={() => setFeedbackMessage(null)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1rem', color: 'inherit' }}
            >
              ✕
            </button>
          </div>
        )}

        {/* Card Table Container */}
        <div className="admin-card">
          <div className="admin-card-header">
            <form onSubmit={handleSearchSubmit} className="admin-filter-bar">
              <div className="admin-search-box">
                <span className="admin-search-box-icon">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                </span>
                <input
                  type="text"
                  placeholder="Tìm theo người dùng, ghi chú thực đơn..."
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                />
              </div>
              <button type="submit" className="admin-btn-primary">
                Tìm kiếm
              </button>
              {reviewOnly && (
                <div className="meal-review-date-row">
                  <label className="meal-review-date-filter">
                    <span>Ngày tạo</span>
                    <input
                      type="date"
                      value={createdDate}
                      onChange={(event) => setCreatedDate(event.target.value)}
                    />
                  </label>
                </div>
              )}
            </form>
          </div>

          {/* Table Body */}
          <div className="admin-table-container">
            {loading ? (
              <div className="admin-widget-loading">
                <span>Đang tải danh sách thực đơn...</span>
              </div>
            ) : error ? (
              <AutoDismissMessage resetKey={error}>
                <div className="admin-widget-error" style={{ margin: '1rem' }}>
                  <span>{error}</span>
                  <button
                    onClick={fetchMealPlans}
                    className="admin-btn-secondary"
                    style={{ marginTop: '0.5rem' }}
                  >
                    Thử lại
                  </button>
                </div>
              </AutoDismissMessage>
            ) : paginatedMealPlans.length === 0 ? (
              <div className="admin-widget-empty">
                <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="1.5">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
                <p>Không tìm thấy thực đơn nào phù hợp.</p>
              </div>
            ) : (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>STT</th>
                    <th>Người dùng</th>
                    <th>Ngày áp dụng</th>
                    <th>Tổng Calories</th>
                    <th>Macros (P / C / F)</th>
                    {/* <th>Số món ăn</th> */}
                    <th>Tổng điểm</th>
                    <th>Ngày tạo</th>
                    <th>Trạng thái</th>
                    <th className={reviewOnly ? 'meal-review-actions-header' : undefined}>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedMealPlans.map((mp, index) => (
                    <tr key={mp.mealPlanID}>
                      <td style={{ fontWeight: 700, color: '#64748b' }}>
                        {(currentPage - 1) * pageSize + index + 1}
                      </td>
                      <td>
                        <div className="admin-table-user-cell">
                          <div className="admin-table-avatar">
                            <img
                              src={mp.userAvatar || defaultAvatar}
                              alt={mp.userName || `Người dùng #${mp.userID}`}
                              onError={(event) => {
                                event.currentTarget.src = defaultAvatar;
                              }}
                            />
                          </div>
                          <div>
                            <div className="admin-table-user-name">{mp.userName || `User #${mp.userID}`}</div>
                            {mp.userEmail && (
                              <div className="admin-table-user-sub">{mp.userEmail}</div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td style={{ fontWeight: 600, color: '#0f172a' }}>
                        {mp.planDate}
                      </td>
                      <td style={{ fontWeight: 700, color: '#15803d' }}>
                        {Math.round(mp.totalCalories)} kcal
                      </td>
                      <td style={{ fontSize: '0.8rem', color: '#475569' }}>
                        <strong>{Math.round(mp.totalProtein)}g</strong> P ·{' '}
                        <strong>{Math.round(mp.totalCarb)}g</strong> C ·{' '}
                        <strong>{Math.round(mp.totalFat)}g</strong> F
                      </td>
                      {/* <td>
                        <span className="admin-badge badge-active" style={{ background: '#f0fdf4' }}>
                          {mp.details?.length || 0} món
                        </span>
                      </td> */}
                      <td style={{ color: mp.mealPlanScore == null ? '#94a3b8' : '#15803d', fontSize: '0.82rem', fontWeight: 700 }}>
                        {mp.mealPlanScore == null ? 'Chưa tính' : `${mp.mealPlanScore.toFixed(1)} / 100`}
                      </td>
                      <td style={{ color: '#64748b', fontSize: '0.82rem' }}>
                        {mp.createdAt ? new Date(mp.createdAt).toLocaleDateString('vi-VN') : '—'}
                      </td>
                      <td>
                        <span className={`admin-badge meal-status-badge is-${mp.status.toLowerCase()}`}>
                          {mp.status === 'Pending' ? 'Chờ duyệt' : mp.status === 'Active' ? 'Đang sử dụng' : 'Bị từ chối'}
                        </span>
                      </td>
                      <td className={reviewOnly ? 'meal-review-actions-cell' : undefined}>
                        <div
                          className="admin-actions-cell"
                          style={{ justifyContent: reviewOnly ? 'center' : 'flex-end' }}
                        >
                          <button
                            onClick={() => void handleViewDetail(mp)}
                            className="admin-action-btn"
                            title="Xem chi tiết thực đơn"
                          >
                            Chi tiết
                          </button>
                          {reviewOnly && mp.status === 'Pending' && (
                            <>
                              <button
                                type="button"
                                className="admin-action-btn meal-review-approve"
                                onClick={() => void handleApprove(mp)}
                                disabled={actionLoading}
                              >
                                Duyệt
                              </button>
                              <button
                                type="button"
                                className="admin-action-btn admin-action-btn-danger"
                                onClick={() => {
                                  setRejectingPlan(mp);
                                  setRejectionReason('');
                                }}
                                disabled={actionLoading}
                              >
                                Từ chối
                              </button>
                            </>
                          )}

                          {!reviewOnly && (
                            <button
                              onClick={() => setDeleteConfirmPlan(mp)}
                              className="admin-action-btn admin-action-btn-danger"
                              title="Xóa thực đơn"
                            >
                              Xóa
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Pagination Footer */}
          {!loading && filteredMealPlans.length > 0 && (
            <div className="admin-pagination">
              <div>
                Hiển thị{' '}
                <strong>
                  {Math.min((currentPage - 1) * pageSize + 1, filteredMealPlans.length)} -{' '}
                  {Math.min(currentPage * pageSize, filteredMealPlans.length)}
                </strong>{' '}
                trong tổng số <strong>{filteredMealPlans.length}</strong> thực đơn
              </div>

              <div className="admin-pagination-btns">
                <button
                  className="admin-page-btn"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                >
                  ‹
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                  <button
                    key={pageNum}
                    className={`admin-page-btn ${pageNum === currentPage ? 'active' : ''}`}
                    onClick={() => setCurrentPage(pageNum)}
                  >
                    {pageNum}
                  </button>
                ))}

                <button
                  className="admin-page-btn"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                >
                  ›
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Modal: View Meal Plan Detail */}
        {selectedPlan && (
          <div className="admin-modal-overlay">
            <div className="admin-modal" style={{ maxWidth: 640 }} onClick={(e) => e.stopPropagation()}>
              <div className="admin-modal-header">
                <h3 className="admin-modal-title">Chi tiết thực đơn #{selectedPlan.mealPlanID}</h3>
                <button className="admin-modal-close-btn" onClick={() => setSelectedPlan(null)}>
                  ✕
                </button>
              </div>

              <div className="admin-modal-body">
                {loadingDetail && (
                  <p className="admin-widget-loading" role="status">Đang tải chi tiết món ăn...</p>
                )}
                {detailError && (
                  <div className="admin-widget-error" role="alert">
                    <span>{detailError}</span>
                    <button
                      type="button"
                      className="admin-btn-secondary"
                      onClick={() => void handleViewDetail(selectedPlan)}
                    >
                      Tải lại chi tiết
                    </button>
                  </div>
                )}
                {/* Header info */}
                <div style={{ paddingBottom: '1rem', borderBottom: '1px solid #f1f5f9' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <div className="admin-table-avatar" style={{ width: 44, height: 44 }}>
                            <img
                              src={selectedPlan.userAvatar || defaultAvatar}
                              alt={selectedPlan.userName || `Người dùng #${selectedPlan.userID}`}
                              onError={(event) => {
                                event.currentTarget.src = defaultAvatar;
                              }}
                            />
                          </div>
                          <div>
                            <h4 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700 }}>
                              {selectedPlan.userName || `Người dùng #${selectedPlan.userID}`}
                            </h4>
                            <p style={{ margin: 0, color: '#64748b', fontSize: '0.82rem' }}>{selectedPlan.userEmail}</p>
                          </div>
                        </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span className="admin-badge badge-active" style={{ fontSize: '0.82rem' }}>
                        Ngày: {selectedPlan.planDate}
                      </span>
                    </div>
                  </div>
                  {selectedPlan.notes && (
                    <p style={{ margin: '0.75rem 0 0', fontSize: '0.85rem', color: '#475569', background: '#f8fafc', padding: '0.5rem 0.75rem', borderRadius: 6 }}>
                      📝 {selectedPlan.notes}
                    </p>
                  )}
                </div>

                {/* Macro Summary */}
                <div className="admin-detail-field">
                  <span className="admin-detail-label">Trạng thái</span>
                  <span className={`admin-badge meal-status-badge is-${selectedPlan.status.toLowerCase()}`}>
                    {selectedPlan.status === 'Pending' ? 'Chờ duyệt' : selectedPlan.status === 'Active' ? 'Đang sử dụng' : 'Bị từ chối'}
                  </span>
                </div>
                {selectedPlan.rejectionReason && (
                  <div className="meal-rejection-reason">
                    <strong>Lý do từ chối</strong>
                    <p>{selectedPlan.rejectionReason}</p>
                  </div>
                )}
                <div className="admin-detail-grid">
                  <div className="admin-detail-field">
                    <span className="admin-detail-label">Tổng điểm</span>
                    <span className="admin-detail-value" style={{ color: selectedPlan.mealPlanScore == null ? '#94a3b8' : '#15803d' }}>
                      {selectedPlan.mealPlanScore == null ? 'Chưa tính' : `${selectedPlan.mealPlanScore.toFixed(1)} / 100`}
                    </span>
                  </div>
                  <div className="admin-detail-field">
                    <span className="admin-detail-label">Tổng Calories</span>
                    <span className="admin-detail-value" style={{ color: '#15803d' }}>
                      {Math.round(selectedPlan.totalCalories)} kcal
                    </span>
                  </div>
                  <div className="admin-detail-field">
                    <span className="admin-detail-label">Protein / Carb / Fat</span>
                    <span className="admin-detail-value">
                      {Math.round(selectedPlan.totalProtein)}g P · {Math.round(selectedPlan.totalCarb)}g C · {Math.round(selectedPlan.totalFat)}g F
                    </span>
                  </div>
                </div>

                {/* Detail Items */}
                <div>
                  <h5 style={{ fontSize: '0.9rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.75rem' }}>
                    Danh sách món ăn ({selectedPlan.details?.length || 0} món)
                  </h5>

                  {!selectedPlan.details || selectedPlan.details.length === 0 ? (
                    <p style={{ color: '#94a3b8', fontSize: '0.85rem', textAlign: 'center', margin: '1rem 0' }}>
                      Thực đơn chưa có chi tiết món ăn nào.
                    </p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                      {selectedPlan.details.map((item, idx) => (
                        <div
                          key={item.mealPlanDetailID || idx}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '0.65rem 0.85rem',
                            background: '#f8fafc',
                            borderRadius: 8,
                            border: '1px solid #e2e8f0',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                            <span className="top-food-category" style={{ fontSize: '0.7rem' }}>
                              {item.mealType}
                            </span>
                            <span style={{ fontWeight: 700, fontSize: '0.88rem', color: '#1e293b' }}>
                              {item.foodName || `Món ăn #${item.foodID}`}
                            </span>
                          </div>

                          <div style={{ fontSize: '0.82rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <span>SL: {item.quantity}</span>
                            <strong style={{ color: '#15803d' }}>
                              {Math.round((item.calories ?? 0) * item.quantity)} kcal ·
                              {' '}P {Math.round((item.protein ?? 0) * item.quantity)}g ·
                              {' '}C {Math.round((item.carb ?? 0) * item.quantity)}g ·
                              {' '}F {Math.round((item.fat ?? 0) * item.quantity)}g
                            </strong>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="admin-modal-footer">
                {reviewOnly && selectedPlan.status === 'Pending' && (
                  <>
                    <button
                      type="button"
                      className="admin-action-btn admin-action-btn-danger"
                      onClick={() => {
                        setRejectingPlan(selectedPlan);
                        setRejectionReason('');
                      }}
                    >
                      Từ chối
                    </button>
                    <button
                      type="button"
                      className="admin-btn-primary"
                      onClick={() => void handleApprove(selectedPlan)}
                      disabled={actionLoading}
                    >
                      {actionLoading ? 'Đang xử lý...' : 'Duyệt thực đơn'}
                    </button>
                  </>
                )}
                <button className="admin-btn-secondary" onClick={() => setSelectedPlan(null)}>
                  Đóng
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal: Delete Meal Plan Confirm */}
        {!reviewOnly && deleteConfirmPlan && (
          <div className="admin-modal-overlay">
            <div className="admin-modal" style={{ maxWidth: 460 }} onClick={(e) => e.stopPropagation()}>
              <div className="admin-modal-header">
                <h3 className="admin-modal-title" style={{ color: '#dc2626' }}>Xác nhận xóa thực đơn</h3>
                <button className="admin-modal-close-btn" onClick={() => setDeleteConfirmPlan(null)}>
                  ✕
                </button>
              </div>

              <div className="admin-modal-body">
                <p style={{ margin: 0, fontSize: '0.9rem', color: '#334155' }}>
                  Bạn có chắc chắn muốn xóa thực đơn <strong>#{deleteConfirmPlan.mealPlanID}</strong> (Ngày:{' '}
                  {deleteConfirmPlan.planDate}) không?
                </p>
                <p style={{ margin: 0, fontSize: '0.82rem', color: '#dc2626', fontWeight: 600 }}>
                  ⚠️ Toàn bộ các mục món ăn trong thực đơn này sẽ bị xóa khỏi cơ sở dữ liệu.
                </p>
              </div>

              <div className="admin-modal-footer">
                <button
                  className="admin-btn-secondary"
                  onClick={() => setDeleteConfirmPlan(null)}
                  disabled={actionLoading}
                >
                  Hủy
                </button>
                <button
                  className="admin-btn-primary"
                  style={{ backgroundColor: '#dc2626' }}
                  onClick={handleConfirmDelete}
                  disabled={actionLoading}
                >
                  {actionLoading ? 'Đang xóa...' : 'Xóa vĩnh viễn'}
                </button>
              </div>
            </div>
          </div>
        )}
        {reviewOnly && rejectingPlan && (
          <div className="admin-modal-overlay" onClick={() => !actionLoading && setRejectingPlan(null)}>
            <form
              className="admin-modal meal-reject-modal"
              onSubmit={(event) => {
                event.preventDefault();
                void handleReject();
              }}
              onClick={(event) => event.stopPropagation()}
            >
              <div className="admin-modal-header">
                <h3 className="admin-modal-title">Từ chối thực đơn</h3>
                <button type="button" className="admin-modal-close-btn" onClick={() => setRejectingPlan(null)} disabled={actionLoading}>
                  ×
                </button>
              </div>
              <div className="admin-modal-body">
                <p>Vui lòng nêu rõ lý do để người dùng biết cách điều chỉnh thực đơn.</p>
                <label className="admin-form-group">
                  <span className="admin-form-label">Lý do từ chối <b>*</b></span>
                  <textarea
                    className="admin-form-input admin-form-textarea"
                    value={rejectionReason}
                    onChange={(event) => setRejectionReason(event.target.value)}
                    maxLength={1000}
                    rows={5}
                    required
                    autoFocus
                  />
                </label>
              </div>
              <div className="admin-modal-footer">
                <button type="button" className="admin-btn-secondary" onClick={() => setRejectingPlan(null)} disabled={actionLoading}>Hủy</button>
                <button type="submit" className="admin-btn-primary meal-reject-submit" disabled={actionLoading || !rejectionReason.trim()}>
                  {actionLoading ? 'Đang gửi...' : 'Xác nhận từ chối'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default MealPlanManagementPage;
