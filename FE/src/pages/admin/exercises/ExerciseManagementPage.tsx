import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { isAxiosError } from 'axios';
import AdminLayout from '@/layouts/AdminLayout';
import AdminTitleBar from '@/components/admin/AdminTitleBar';
import AutoDismissMessage from '@/components/common/AutoDismissMessage';
import { useAutoDismiss } from '@/hooks/useAutoDismiss';
import { exerciseApi } from '@/services/api/exerciseApi';
import type { ExerciseDto, ExercisePayload } from '@/types/exercise';
import '@/pages/admin/admin.css';
import './exercise-management.css';

const emptyForm: ExercisePayload = {
  name: '',
  muscleGroup: '',
  caloriesPerMinute: 0,
  difficulty: '',
  description: '',
  image: '',
  link: '',
  isActive: true,
};

function getErrorMessage(error: unknown, fallback: string) {
  if (isAxiosError<{ message?: string }>(error)) {
    const responseMessage = error.response?.data?.message;
    if (responseMessage) return responseMessage;

    if (error.response?.status === 500) {
      return `${fallback} Máy chủ gặp lỗi nội bộ. Nếu lỗi xảy ra khi lưu bài tập có link, hãy cập nhật database bằng migration AddExerciseLink rồi khởi động lại API.`;
    }

    return error.response?.status
      ? `${fallback} (HTTP ${error.response.status})`
      : error.message || fallback;
  }
  return error instanceof Error ? error.message : fallback;
}

export default function ExerciseManagementPage() {
  const [exercises, setExercises] = useState<ExerciseDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [keyword, setKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingExercise, setEditingExercise] = useState<ExerciseDto | null>(null);
  const [form, setForm] = useState<ExercisePayload>(emptyForm);
  const [formError, setFormError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  useAutoDismiss(Boolean(feedback), () => setFeedback(null), feedback);
  const [actionLoading, setActionLoading] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const loadExercises = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const response = await exerciseApi.getAll();
      setExercises(response.data);
    } catch (error) {
      setLoadError(getErrorMessage(error, 'Không thể tải danh sách bài tập.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadExercises();
  }, [loadExercises, reloadKey]);

  const visibleExercises = useMemo(() => {
    const normalizedKeyword = keyword.trim().toLocaleLowerCase('vi');
    return exercises.filter((exercise) => {
      const matchesKeyword =
        !normalizedKeyword ||
        exercise.name.toLocaleLowerCase('vi').includes(normalizedKeyword) ||
        exercise.muscleGroup.toLocaleLowerCase('vi').includes(normalizedKeyword);
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' ? exercise.isActive : !exercise.isActive);
      return matchesKeyword && matchesStatus;
    });
  }, [exercises, keyword, statusFilter]);

  const openCreateDialog = () => {
    setEditingExercise(null);
    setForm(emptyForm);
    setFormError(null);
    setDialogOpen(true);
  };

  const openEditDialog = (exercise: ExerciseDto) => {
    setEditingExercise(exercise);
    setForm({
      name: exercise.name,
      muscleGroup: exercise.muscleGroup,
      caloriesPerMinute: exercise.caloriesPerMinute,
      difficulty: exercise.difficulty ?? '',
      description: exercise.description ?? '',
      image: exercise.image ?? '',
      link: exercise.link ?? '',
      isActive: exercise.isActive,
    });
    setFormError(null);
    setDialogOpen(true);
  };

  const saveExercise = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    setFeedback(null);
    setActionLoading(true);
    const payload: ExercisePayload = {
      ...form,
      name: form.name.trim(),
      muscleGroup: form.muscleGroup.trim(),
      difficulty: form.difficulty?.trim() || null,
      description: form.description?.trim() || null,
      image: form.image?.trim() || null,
      link: form.link?.trim() || null,
    };

    try {
      if (editingExercise) {
        await exerciseApi.update(editingExercise.id, payload);
        setFeedback({ type: 'success', message: `Đã cập nhật bài tập "${payload.name}".` });
      } else {
        await exerciseApi.create(payload);
        setFeedback({ type: 'success', message: `Đã thêm bài tập "${payload.name}".` });
      }
      setDialogOpen(false);
      await loadExercises();
    } catch (error) {
      setFormError(getErrorMessage(error, 'Không thể lưu bài tập. Vui lòng thử lại.'));
    } finally {
      setActionLoading(false);
    }
  };

  const toggleExerciseStatus = async (exercise: ExerciseDto) => {
    setActionLoading(true);
    setFeedback(null);
    const payload: ExercisePayload = {
      name: exercise.name,
      muscleGroup: exercise.muscleGroup,
      caloriesPerMinute: exercise.caloriesPerMinute,
      difficulty: exercise.difficulty,
      description: exercise.description,
      image: exercise.image,
      link: exercise.link,
      isActive: !exercise.isActive,
    };
    try {
      await exerciseApi.update(exercise.id, payload);
      setFeedback({
        type: 'success',
        message: `Đã ${payload.isActive ? 'kích hoạt' : 'tạm ẩn'} bài tập "${exercise.name}".`,
      });
      await loadExercises();
    } catch (error) {
      setFeedback({
        type: 'error',
        message: getErrorMessage(error, 'Không thể thay đổi trạng thái bài tập.'),
      });
    } finally {
      setActionLoading(false);
    }
  };

  const deleteExercise = async (exercise: ExerciseDto) => {
    if (!window.confirm(`Bạn có chắc muốn xóa bài tập "${exercise.name}" không?`)) return;
    setActionLoading(true);
    setFeedback(null);
    try {
      await exerciseApi.delete(exercise.id);
      setFeedback({ type: 'success', message: `Đã xóa bài tập "${exercise.name}".` });
      await loadExercises();
    } catch (error) {
      setFeedback({
        type: 'error',
        message: getErrorMessage(error, 'Không thể xóa bài tập.'),
      });
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <AdminLayout>
      <div className="admin-page-content exercise-admin-page">
        <AdminTitleBar
          title="Quản lý bài tập"
          subtitle="Thêm, cập nhật và quản lý danh sách bài tập trong hệ thống"
        />

        {feedback && (
          <div className={`exercise-feedback is-${feedback.type}`} role="status">
            <span>{feedback.message}</span>
            <button type="button" aria-label="Đóng thông báo" onClick={() => setFeedback(null)}>
              ×
            </button>
          </div>
        )}

        <section className="admin-card">
          <div className="admin-card-header">
            <div className="exercise-admin-toolbar">
              <label className="admin-search-box">
                <span className="admin-search-box-icon" aria-hidden="true">⌕</span>
                <input
                  type="search"
                  value={keyword}
                  onChange={(event) => setKeyword(event.target.value)}
                  placeholder="Tìm tên bài tập hoặc nhóm cơ..."
                  aria-label="Tìm bài tập"
                />
              </label>
              <select
                className="admin-select"
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                aria-label="Lọc theo trạng thái"
              >
                <option value="all">Tất cả trạng thái</option>
                <option value="active">Đang hoạt động</option>
                <option value="inactive">Đang tạm ẩn</option>
              </select>
              <button type="button" className="admin-btn-primary" onClick={openCreateDialog}>
                + Thêm bài tập
              </button>
            </div>
          </div>

          <div className="admin-table-container">
            {loading ? (
              <div className="admin-widget-loading" role="status">Đang tải danh sách bài tập…</div>
            ) : loadError ? (
              <AutoDismissMessage resetKey={loadError}>
                <div className="admin-widget-error">
                  <span>{loadError}</span>
                  <button
                    type="button"
                    className="admin-btn-secondary"
                    onClick={() => setReloadKey((key) => key + 1)}
                  >
                    Thử lại
                  </button>
                </div>
              </AutoDismissMessage>
            ) : visibleExercises.length === 0 ? (
              <div className="admin-widget-empty">
                <p>{exercises.length ? 'Không tìm thấy bài tập phù hợp.' : 'Chưa có bài tập nào.'}</p>
              </div>
            ) : (
              <table className="admin-table exercise-admin-table">
                <thead>
                  <tr>
                    <th>STT</th>
                    <th>Bài tập</th>
                    <th>Nhóm cơ</th>
                    <th>Độ khó</th>
                    <th>Kcal / phút</th>
                    <th>Link bài tập</th>
                    <th>Trạng thái</th>
                    <th className="exercise-actions-heading">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleExercises.map((exercise, index) => (
                    <tr key={exercise.id}>
                      <td className="exercise-id">{index + 1}</td>
                      <td>
                        <div className="exercise-name-cell">
                          <strong>{exercise.name}</strong>
                          {exercise.description && <span>{exercise.description}</span>}
                        </div>
                      </td>
                      <td>{exercise.muscleGroup}</td>
                      <td>{exercise.difficulty || '—'}</td>
                      <td>{exercise.caloriesPerMinute}</td>
                      <td>
                        {exercise.link ? (
                          <a
                            className="exercise-link"
                            href={exercise.link}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Xem link
                          </a>
                        ) : '—'}
                      </td>
                      <td>
                        <span className={`exercise-status ${exercise.isActive ? 'is-active' : 'is-inactive'}`}>
                          {exercise.isActive ? 'Đang hoạt động' : 'Đang tạm ẩn'}
                        </span>
                      </td>
                      <td>
                        <div className="exercise-row-actions">
                          <button
                            type="button"
                            className="exercise-action-button"
                            disabled={actionLoading}
                            onClick={() => openEditDialog(exercise)}
                          >
                            Sửa
                          </button>
                          <button
                            type="button"
                            className="exercise-action-button"
                            disabled={actionLoading}
                            onClick={() => void toggleExerciseStatus(exercise)}
                          >
                            {exercise.isActive ? 'Tạm ẩn' : 'Kích hoạt'}
                          </button>
                          <button
                            type="button"
                            className="exercise-action-button is-danger"
                            disabled={actionLoading}
                            onClick={() => void deleteExercise(exercise)}
                          >
                            Xóa
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </div>

      {dialogOpen && (
        <div className="exercise-modal-backdrop" role="presentation">
          <section
            className="exercise-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="exercise-modal-title"
          >
            <div className="exercise-modal-heading">
              <div>
                <h2 id="exercise-modal-title">
                  {editingExercise ? 'Cập nhật bài tập' : 'Thêm bài tập mới'}
                </h2>
                <p>Thông tin được lưu trực tiếp vào hệ thống.</p>
              </div>
              <button
                type="button"
                className="exercise-modal-close"
                aria-label="Đóng"
                onClick={() => setDialogOpen(false)}
              >
                ×
              </button>
            </div>
            <form className="exercise-form" onSubmit={saveExercise}>
              <label>
                <span className="exercise-field-label">
                  Tên bài tập <span className="exercise-required-marker" aria-hidden="true">*</span>
                </span>
                <input
                  required
                  maxLength={150}
                  value={form.name}
                  onChange={(event) => setForm({ ...form, name: event.target.value })}
                />
              </label>
              <div className="exercise-form-row">
                <label>
                  <span className="exercise-field-label">
                    Nhóm cơ <span className="exercise-required-marker" aria-hidden="true">*</span>
                  </span>
                  <input
                    required
                    maxLength={100}
                    value={form.muscleGroup}
                    onChange={(event) => setForm({ ...form, muscleGroup: event.target.value })}
                    placeholder="Ví dụ: Cardio, Strength"
                  />
                </label>
                <label>
                  Độ khó
                  <select
                    value={form.difficulty ?? ''}
                    onChange={(event) => setForm({ ...form, difficulty: event.target.value })}
                  >
                    <option value="">Chưa phân loại</option>
                    <option value="Easy">Dễ</option>
                    <option value="Medium">Trung bình</option>
                    <option value="Hard">Khó</option>
                  </select>
                </label>
              </div>
              <label>
                Calories tiêu hao mỗi phút
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  required
                  value={form.caloriesPerMinute}
                  onChange={(event) =>
                    setForm({ ...form, caloriesPerMinute: Number(event.target.value) })
                  }
                />
              </label>
              <label>
                Mô tả
                <textarea
                  rows={3}
                  value={form.description ?? ''}
                  onChange={(event) => setForm({ ...form, description: event.target.value })}
                />
              </label>
              <label>
                Đường dẫn hình ảnh
                <input
                  type="url"
                  value={form.image ?? ''}
                  onChange={(event) => setForm({ ...form, image: event.target.value })}
                  placeholder="https://..."
                />
              </label>
              <label>
                Link bài tập
                <input
                  type="url"
                  value={form.link ?? ''}
                  onChange={(event) => setForm({ ...form, link: event.target.value })}
                  placeholder="https://..."
                />
              </label>
              <label className="exercise-active-control">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(event) => setForm({ ...form, isActive: event.target.checked })}
                />
                Hiển thị bài tập cho người dùng
              </label>

              {formError && (
                <AutoDismissMessage resetKey={formError}>
                  <p className="exercise-form-error" role="alert">{formError}</p>
                </AutoDismissMessage>
              )}

              <div className="exercise-form-actions">
                <button
                  type="button"
                  className="admin-btn-secondary"
                  disabled={actionLoading}
                  onClick={() => setDialogOpen(false)}
                >
                  Hủy
                </button>
                <button type="submit" className="admin-btn-primary" disabled={actionLoading}>
                  {actionLoading ? 'Đang lưu…' : editingExercise ? 'Lưu thay đổi' : 'Thêm bài tập'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </AdminLayout>
  );
}
