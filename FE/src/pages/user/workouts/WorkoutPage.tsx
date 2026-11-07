import { useEffect, useMemo, useState } from 'react';
import { isAxiosError } from 'axios';
import { useAuth } from '@/contexts/AuthContext';
import AutoDismissMessage from '@/components/common/AutoDismissMessage';
import UserLayout from '@/layouts/UserLayout';
import { exerciseApi } from '@/services/api/exerciseApi';
import type { ExerciseDto } from '@/types/exercise';
import './workout.css';

function getErrorMessage(error: unknown) {
  if (isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message || error.message;
  }
  return error instanceof Error ? error.message : 'Đã xảy ra lỗi không xác định.';
}

function ExerciseCard({ exercise }: { exercise: ExerciseDto }) {
  return (
    <article className="workout-card">
      <div className="workout-card-image">
        <div className="workout-image-placeholder" aria-hidden="true">
          <svg viewBox="0 0 48 48" fill="none">
            <path d="M8 24h8m16 0h8M16 18v12m16-12v12M20 14v20m8-20v20" />
            <path d="M20 24h8" />
          </svg>
        </div>
        {exercise.image && (
          <img
            src={exercise.image}
            alt={exercise.name}
            loading="lazy"
            onError={(event) => {
              event.currentTarget.style.display = 'none';
            }}
          />
        )}
      </div>
      <div className="workout-card-content">
        <span className="workout-group-badge">{exercise.muscleGroup}</span>
        <h2>{exercise.name}</h2>
        {exercise.description && <p>{exercise.description}</p>}
        <div className="workout-card-meta">
          {exercise.difficulty && <span>{exercise.difficulty}</span>}
          <span>{exercise.caloriesPerMinute} kcal/phút</span>
        </div>
      </div>
    </article>
  );
}

export default function WorkoutPage() {
  const { user } = useAuth();
  const [exercises, setExercises] = useState<ExerciseDto[]>([]);
  const [selectedGroup, setSelectedGroup] = useState('Tất cả');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadExercises() {
      setLoading(true);
      setError(null);

      try {
        const response = await exerciseApi.getList();
        if (active) {
          setExercises(response.data.filter((exercise) => exercise.isActive));
        }
      } catch (requestError) {
        if (active) {
          setError(getErrorMessage(requestError));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadExercises();
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const groups = useMemo(
    () => [...new Set(exercises.map((exercise) => exercise.muscleGroup).filter(Boolean))].sort(),
    [exercises],
  );

  const visibleExercises = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase('vi');
    return exercises.filter((exercise) => {
      const matchesGroup = selectedGroup === 'Tất cả' || exercise.muscleGroup === selectedGroup;
      const matchesSearch =
        !normalizedSearch ||
        exercise.name.toLocaleLowerCase('vi').includes(normalizedSearch) ||
        (exercise.description ?? '').toLocaleLowerCase('vi').includes(normalizedSearch) ||
        exercise.muscleGroup.toLocaleLowerCase('vi').includes(normalizedSearch);
      return matchesGroup && matchesSearch;
    });
  }, [exercises, search, selectedGroup]);

  const greetingName = user?.fullName?.trim().split(/\s+/).slice(-1)[0];

  return (
    <UserLayout>
      <main className="workout-page">
        <section className="workout-hero">
          <div>
            <p className="workout-eyebrow">VẬN ĐỘNG MỖI NGÀY</p>
            <h1>Chào {greetingName || 'bạn'}, cùng tập luyện nhé!</h1>
            <p className="workout-hero-description">
              Khám phá các bài tập đang có và chọn hoạt động phù hợp với bạn.
            </p>
            <button
              type="button"
              className="workout-hero-button"
              onClick={() => document.getElementById('workout-list')?.scrollIntoView({ behavior: 'smooth' })}
            >
              Khám phá bài tập <span aria-hidden="true">→</span>
            </button>
          </div>
          <div className="workout-summary" aria-live="polite">
            <span className="workout-summary-label">DANH MỤC HIỆN CÓ</span>
            <strong>{loading ? '…' : error ? '—' : exercises.length}</strong>
            <span>Bài tập</span>
            <div className="workout-summary-divider" />
            <span>{error ? 'Chưa thể tải dữ liệu' : `${groups.length} nhóm cơ`}</span>
          </div>
        </section>

        <section className="workout-catalog" id="workout-list">
          <div className="workout-catalog-heading">
            <div>
              <h2>Danh sách bài tập</h2>
              <p>Danh sách được tải trực tiếp từ hệ thống.</p>
            </div>
            <label className="workout-search">
              <span className="sr-only">Tìm bài tập</span>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m16 16 4 4" />
              </svg>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Tìm bài tập..."
              />
            </label>
          </div>

          <div className="workout-filters" aria-label="Lọc theo nhóm cơ">
            {['Tất cả', ...groups].map((group) => (
              <button
                type="button"
                key={group}
                className={`workout-filter${selectedGroup === group ? ' is-selected' : ''}`}
                aria-pressed={selectedGroup === group}
                onClick={() => setSelectedGroup(group)}
              >
                {group}
              </button>
            ))}
          </div>

          {loading ? (
            <p className="workout-state" role="status">Đang tải danh sách bài tập…</p>
          ) : error ? (
            <AutoDismissMessage resetKey={error}>
              <div className="workout-state workout-error" role="alert">
                <p>Không thể tải danh sách bài tập: {error}</p>
                <button type="button" onClick={() => setReloadKey((key) => key + 1)}>
                  Thử lại
                </button>
              </div>
            </AutoDismissMessage>
          ) : visibleExercises.length ? (
            <div className="workout-grid">
              {visibleExercises.map((exercise) => (
                <ExerciseCard key={exercise.id} exercise={exercise} />
              ))}
            </div>
          ) : (
            <p className="workout-state">
              {exercises.length
                ? 'Không tìm thấy bài tập phù hợp.'
                : 'Hiện chưa có bài tập nào trong hệ thống.'}
            </p>
          )}
        </section>
      </main>
    </UserLayout>
  );
}
