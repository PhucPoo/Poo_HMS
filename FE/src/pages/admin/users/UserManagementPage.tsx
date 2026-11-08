import React, { useEffect, useState, useMemo } from 'react';
import AdminLayout from '@/layouts/AdminLayout';
import AdminTitleBar from '@/components/admin/AdminTitleBar';
import AutoDismissMessage from '@/components/common/AutoDismissMessage';
import { adminApi } from '@/services/api/adminApi';
import { useAutoDismiss } from '@/hooks/useAutoDismiss';
import { AdminUserDto, AdminUserDetailDto } from '@/types/admin';
import defaultAvatar from '@/assets/images/avatar_basic.png';
import '@/pages/admin/admin.css';

export const UserManagementPage: React.FC = () => {
  const [users, setUsers] = useState<AdminUserDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [keyword, setKeyword] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 6;

  // Selected User for Detail Modal
  const [selectedUser, setSelectedUser] = useState<AdminUserDetailDto | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  // Action states
  const [actionLoading, setActionLoading] = useState(false);
  const [roleChangeModalUser, setRoleChangeModalUser] = useState<AdminUserDto | null>(null);
  const [newRoleId, setNewRoleId] = useState<number>(1);
  const [deleteConfirmUser, setDeleteConfirmUser] = useState<AdminUserDto | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  useAutoDismiss(Boolean(feedbackMessage), () => setFeedbackMessage(null), feedbackMessage);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const params: { keyword?: string; roleId?: number; status?: string } = {};
      if (keyword.trim()) params.keyword = keyword.trim();
      if (roleFilter !== 'all') params.roleId = parseInt(roleFilter, 10);
      if (statusFilter !== 'all') params.status = statusFilter;

      const response = await adminApi.getUsers(params);
      const fetchedUsers = response.data.users;
      if (response.data.success && fetchedUsers) {
        setUsers(fetchedUsers);
        setCurrentPage((page) => Math.min(
          page,
          Math.max(1, Math.ceil(fetchedUsers.length / pageSize)),
        ));
      } else {
        setUsers([]);
        setCurrentPage(1);
      }
    } catch (err) {
      console.error('Failed to load users:', err);
      setError('Không thể tải danh sách người dùng từ máy chủ.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [roleFilter, statusFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchUsers();
  };

  // Pagination calculation
  const totalPages = Math.ceil(users.length / pageSize) || 1;
  const paginatedUsers = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return users.slice(start, start + pageSize);
  }, [users, currentPage, pageSize]);

  // View user detail
  const handleViewDetail = async (user: AdminUserDto) => {
    try {
      setLoadingDetail(true);
      setSelectedUser(null);
      const response = await adminApi.getUserDetail(user.userID);
      if (response.data.success && response.data.userDetail) {
        setSelectedUser(response.data.userDetail);
      } else {
        setSelectedUser({
          ...user,
        });
      }
    } catch (err) {
      console.error('Failed to fetch user detail:', err);
      setSelectedUser({ ...user });
    } finally {
      setLoadingDetail(false);
    }
  };

  // Toggle Lock/Unlock
  const handleToggleLock = async (user: AdminUserDto) => {
    try {
      setActionLoading(true);
      const isCurrentlyLocked = user.status.toLowerCase() === 'locked';
      const res = isCurrentlyLocked
        ? await adminApi.unlockUser(user.userID)
        : await adminApi.lockUser(user.userID);

      if (res.data.success) {
        setFeedbackMessage({
          type: 'success',
          text: isCurrentlyLocked
            ? `Đã mở khóa tài khoản của ${user.fullName}.`
            : `Đã khóa tài khoản của ${user.fullName}.`,
        });
        fetchUsers();
      }
    } catch (err) {
      console.error('Failed to update account lock status:', err);
      setFeedbackMessage({
        type: 'error',
        text: 'Không thể thay đổi trạng thái khóa tài khoản.',
      });
    } finally {
      setActionLoading(false);
    }
  };

  // Handle Role Change
  const handleConfirmRoleChange = async () => {
    if (!roleChangeModalUser) return;
    try {
      setActionLoading(true);
      const res = await adminApi.changeUserRole(roleChangeModalUser.userID, newRoleId);
      if (res.data.success) {
        setFeedbackMessage({
          type: 'success',
          text: `Đã cập nhật vai trò cho ${roleChangeModalUser.fullName}.`,
        });
        setRoleChangeModalUser(null);
        fetchUsers();
      }
    } catch (err) {
      console.error('Failed to change role:', err);
      setFeedbackMessage({
        type: 'error',
        text: 'Không thể thay đổi vai trò người dùng.',
      });
    } finally {
      setActionLoading(false);
    }
  };

  // Handle Delete Account
  const handleConfirmDelete = async () => {
    if (!deleteConfirmUser) return;
    try {
      setActionLoading(true);
      const res = await adminApi.deleteUser(deleteConfirmUser.userID);
      if (res.data.success) {
        setFeedbackMessage({
          type: 'success',
          text: `Đã chuyển tài khoản ${deleteConfirmUser.fullName} sang trạng thái không hoạt động.`,
        });
        setDeleteConfirmUser(null);
        fetchUsers();
      }
    } catch (err) {
      console.error('Failed to delete user:', err);
      setFeedbackMessage({
        type: 'error',
        text: 'Không thể xóa tài khoản. Vui lòng kiểm tra lại.',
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
          title="Quản lý Người dùng"
          subtitle="Quản lý thông tin tài khoản, phân quyền và trạng thái hoạt động của thành viên"
        />

        {/* Feedback message */}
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
                  placeholder="Tìm theo tên, email, số điện thoại..."
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                />
              </div>

              <select
                className="admin-select"
                value={roleFilter}
                onChange={(e) => {
                  setRoleFilter(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="all">Tất cả vai trò</option>
                <option value="1">Thành viên (User)</option>
                <option value="2">Quản trị viên (Admin)</option>
              </select>

              <select
                className="admin-select"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="all">Tất cả trạng thái</option>
                <option value="Active">Đang hoạt động (Active)</option>
                <option value="Inactive">Ngừng hoạt động (Inactive)</option>
                <option value="Locked">Đã bị khóa (Locked)</option>
              </select>

              <button type="submit" className="admin-btn-primary">
                Tìm kiếm
              </button>
            </form>
          </div>

          {/* Table Body */}
          <div className="admin-table-container">
            {loading ? (
              <div className="admin-widget-loading">
                <span>Đang tải danh sách người dùng...</span>
              </div>
            ) : error ? (
              <AutoDismissMessage resetKey={error}>
                <div className="admin-widget-error" style={{ margin: '1rem' }}>
                  <span>{error}</span>
                  <button
                    onClick={fetchUsers}
                    className="admin-btn-secondary"
                    style={{ marginTop: '0.5rem' }}
                  >
                    Thử lại
                  </button>
                </div>
              </AutoDismissMessage>
            ) : paginatedUsers.length === 0 ? (
              <div className="admin-widget-empty">
                <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="1.5">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                </svg>
                <p>Không tìm thấy người dùng phù hợp với tiêu chí tìm kiếm.</p>
              </div>
            ) : (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>STT</th>
                    <th>Người dùng</th>
                    <th>Email</th>
                    <th>Số điện thoại</th>
                    <th>Vai trò</th>
                    <th>Trạng thái</th>
                    <th>Email xác thực</th>
                    <th>Ngày tham gia</th>
                    <th style={{ textAlign: 'right' }}>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedUsers.map((u, index) => {
                    const isLocked = u.status.toLowerCase() === 'locked';
                    const isAdmin = u.roleID === 2 || u.roleName.toLowerCase() === 'admin';

                    return (
                      <tr key={u.userID}>
                        <td style={{ fontWeight: 700, color: '#64748b' }}>
                          {(currentPage - 1) * pageSize + index + 1}
                        </td>
                        <td>
                          <div className="admin-table-user-cell">
                            <div className="admin-table-avatar">
                              <img src={u.avatar || defaultAvatar} alt={u.fullName} />
                            </div>
                            <div>
                              <div className="admin-table-user-name">{u.fullName}</div>
                            </div>
                          </div>
                        </td>
                        <td style={{ color: '#334155' }}>{u.email}</td>
                        <td style={{ color: '#64748b' }}>{u.phone || '—'}</td>
                        <td>
                          <span className={`admin-badge ${isAdmin ? 'badge-role-admin' : 'badge-role-user'}`}>
                            {isAdmin ? 'Quản trị viên' : 'Thành viên'}
                          </span>
                        </td>
                        <td>
                          <span
                            className={`admin-badge ${
                              u.status.toLowerCase() === 'active'
                                ? 'badge-active'
                                : u.status.toLowerCase() === 'locked'
                                ? 'badge-locked'
                                : 'badge-inactive'
                            }`}
                          >
                            {u.status === 'Active'
                              ? 'Hoạt động'
                              : u.status === 'Locked'
                              ? 'Đã khóa'
                              : 'Không hoạt động'}
                          </span>
                        </td>
                        <td>
                          <span className={u.isEmailVerified ? 'badge-verified' : 'badge-unverified'}>
                            {u.isEmailVerified ? '✓ Đã xác thực' : '✕ Chưa xác thực'}
                          </span>
                        </td>
                        <td style={{ color: '#64748b', fontSize: '0.82rem' }}>
                          {new Date(u.createdAt).toLocaleDateString('vi-VN')}
                        </td>
                        <td>
                          <div className="admin-actions-cell user-management-actions" style={{ justifyContent: 'flex-end' }}>
                            <button
                              onClick={() => handleViewDetail(u)}
                              className="admin-action-btn"
                              title="Xem chi tiết"
                            >
                              Chi tiết
                            </button>

                            <button
                              onClick={() => {
                                setRoleChangeModalUser(u);
                                setNewRoleId(u.roleID === 2 ? 1 : 2);
                              }}
                              className="admin-action-btn"
                              title="Thay đổi vai trò"
                            >
                              Đổi quyền
                            </button>

                            <button
                              onClick={() => handleToggleLock(u)}
                              disabled={actionLoading}
                              className={`admin-action-btn ${isLocked ? '' : 'admin-action-btn-danger'}`}
                              title={isLocked ? 'Mở khóa tài khoản' : 'Khóa tài khoản'}
                            >
                              {isLocked ? 'Mở khóa' : 'Khóa'}
                            </button>

                            <button
                              onClick={() => setDeleteConfirmUser(u)}
                              className="admin-action-btn admin-action-btn-danger"
                              title="Xóa tài khoản"
                            >
                              Xóa
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

          {/* Pagination Footer */}
          {!loading && users.length > 0 && (
            <div className="admin-pagination">
              <div>
                Hiển thị{' '}
                <strong>
                  {Math.min((currentPage - 1) * pageSize + 1, users.length)} -{' '}
                  {Math.min(currentPage * pageSize, users.length)}
                </strong>{' '}
                trong tổng số <strong>{users.length}</strong> người dùng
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

        {/* Modal: View User Detail */}
        {selectedUser && (
          <div className="admin-modal-overlay">
            <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
              <div className="admin-modal-header">
                <h3 className="admin-modal-title">Chi tiết người dùng</h3>
                <button className="admin-modal-close-btn" onClick={() => setSelectedUser(null)}>
                  ✕
                </button>
              </div>

              <div className="admin-modal-body">
                {/* Basic user info */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', paddingBottom: '1rem', borderBottom: '1px solid #f1f5f9' }}>
                  <img
                    src={selectedUser.avatar || defaultAvatar}
                    alt={selectedUser.fullName}
                    style={{ width: 56, height: 56, borderRadius: '50%', objectFit: 'cover' }}
                  />
                  <div>
                    <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800 }}>{selectedUser.fullName}</h4>
                    <p style={{ margin: 0, color: '#64748b', fontSize: '0.85rem' }}>{selectedUser.email}</p>
                    <div style={{ marginTop: '0.35rem', display: 'flex', gap: '0.5rem' }}>
                      <span className={`admin-badge ${selectedUser.roleID === 2 ? 'badge-role-admin' : 'badge-role-user'}`}>
                        {selectedUser.roleName || (selectedUser.roleID === 2 ? 'Admin' : 'User')}
                      </span>
                      <span className={`admin-badge ${selectedUser.status === 'Active' ? 'badge-active' : 'badge-locked'}`}>
                        {selectedUser.status}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Account Details */}
                <div>
                  <h5 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '0.65rem', color: '#15803d' }}>
                    Thông tin tài khoản
                  </h5>
                  <div className="admin-detail-grid">
                    <div className="admin-detail-field">
                      <span className="admin-detail-label">Số điện thoại</span>
                      <span className="admin-detail-value">{selectedUser.phone || 'Chưa cập nhật'}</span>
                    </div>
                    <div className="admin-detail-field">
                      <span className="admin-detail-label">Trạng thái xác thực email</span>
                      <span className="admin-detail-value">{selectedUser.isEmailVerified ? 'Đã xác thực' : 'Chưa xác thực'}</span>
                    </div>
                    <div className="admin-detail-field">
                      <span className="admin-detail-label">Ngày tạo tài khoản</span>
                      <span className="admin-detail-value">{new Date(selectedUser.createdAt).toLocaleString('vi-VN')}</span>
                    </div>
                    <div className="admin-detail-field">
                      <span className="admin-detail-label">Cập nhật lần cuối</span>
                      <span className="admin-detail-value">{selectedUser.updatedAt ? new Date(selectedUser.updatedAt).toLocaleString('vi-VN') : '—'}</span>
                    </div>
                  </div>
                </div>

                {/* Health Profile */}
                <div>
                  <h5 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '0.65rem', color: '#15803d' }}>
                    Hồ sơ sức khỏe
                  </h5>
                  <div className="admin-detail-grid">
                    <div className="admin-detail-field">
                      <span className="admin-detail-label">Tuổi & Giới tính</span>
                      <span className="admin-detail-value">
                        {selectedUser.age ? `${selectedUser.age} tuổi` : '—'} / {selectedUser.gender || '—'}
                      </span>
                    </div>
                    <div className="admin-detail-field">
                      <span className="admin-detail-label">Chiều cao & Cân nặng</span>
                      <span className="admin-detail-value">
                        {selectedUser.height ? `${selectedUser.height} cm` : '—'} / {selectedUser.weight ? `${selectedUser.weight} kg` : '—'}
                      </span>
                    </div>
                    <div className="admin-detail-field">
                      <span className="admin-detail-label">Chỉ số BMI</span>
                      <span className="admin-detail-value">{selectedUser.bmi ? selectedUser.bmi.toFixed(1) : '—'}</span>
                    </div>
                    <div className="admin-detail-field">
                      <span className="admin-detail-label">TDEE (Năng lượng tiêu hao)</span>
                      <span className="admin-detail-value">{selectedUser.tdee ? `${Math.round(selectedUser.tdee)} kcal/ngày` : '—'}</span>
                    </div>
                    <div className="admin-detail-field">
                      <span className="admin-detail-label">Mức độ vận động</span>
                      <span className="admin-detail-value">{selectedUser.activityLevel || '—'}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="admin-modal-footer">
                <button className="admin-btn-secondary" onClick={() => setSelectedUser(null)}>
                  Đóng
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal: Change Role */}
        {roleChangeModalUser && (
          <div className="admin-modal-overlay">
            <div className="admin-modal" style={{ maxWidth: 460 }} onClick={(e) => e.stopPropagation()}>
              <div className="admin-modal-header">
                <h3 className="admin-modal-title">Thay đổi vai trò</h3>
                <button className="admin-modal-close-btn" onClick={() => setRoleChangeModalUser(null)}>
                  ✕
                </button>
              </div>

              <div className="admin-modal-body">
                <p style={{ margin: 0, fontSize: '0.9rem', color: '#475569' }}>
                  Bạn đang thay đổi vai trò cho người dùng: <strong>{roleChangeModalUser.fullName}</strong> ({roleChangeModalUser.email})
                </p>

                <div className="admin-form-group">
                  <label className="admin-form-label">Chọn vai trò mới</label>
                  <select
                    className="admin-select"
                    value={newRoleId}
                    onChange={(e) => setNewRoleId(parseInt(e.target.value, 10))}
                  >
                    <option value={1}>Thành viên (User)</option>
                    <option value={2}>Quản trị viên (Admin)</option>
                  </select>
                </div>
              </div>

              <div className="admin-modal-footer">
                <button
                  className="admin-btn-secondary"
                  onClick={() => setRoleChangeModalUser(null)}
                  disabled={actionLoading}
                >
                  Hủy
                </button>
                <button
                  className="admin-btn-primary"
                  onClick={handleConfirmRoleChange}
                  disabled={actionLoading}
                >
                  {actionLoading ? 'Đang cập nhật...' : 'Xác nhận'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal: Delete User Confirm */}
        {deleteConfirmUser && (
          <div className="admin-modal-overlay">
            <div className="admin-modal" style={{ maxWidth: 460 }} onClick={(e) => e.stopPropagation()}>
              <div className="admin-modal-header">
                <h3 className="admin-modal-title" style={{ color: '#dc2626' }}>Xác nhận xóa tài khoản</h3>
                <button className="admin-modal-close-btn" onClick={() => setDeleteConfirmUser(null)}>
                  ✕
                </button>
              </div>

              <div className="admin-modal-body">
                <p style={{ margin: 0, fontSize: '0.9rem', color: '#334155' }}>
                  Bạn có chắc chắn muốn xóa tài khoản <strong>{deleteConfirmUser.fullName}</strong> (
                  {deleteConfirmUser.email}) không?
                </p>
                <p style={{ margin: 0, fontSize: '0.82rem', color: '#dc2626', fontWeight: 600 }}>
                  Tài khoản sẽ chuyển sang trạng thái không hoạt động và không thể đăng nhập. Dữ liệu vẫn được giữ nguyên.
                </p>
              </div>

              <div className="admin-modal-footer">
                <button
                  className="admin-btn-secondary"
                  onClick={() => setDeleteConfirmUser(null)}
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
                  {actionLoading ? 'Đang cập nhật...' : 'Xác nhận'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default UserManagementPage;
