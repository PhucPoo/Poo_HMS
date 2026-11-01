import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { ROUTES } from '@/constants/routes';
import {
  healthProfileApi,
  type HealthProfilePayload,
} from '@/services/api/healthProfileApi';
import styles from './HealthProfilePage.module.css';

interface HealthProfile {
  age: number;
  gender: string;
  height: number;
  weight: number;
  activityLevel: string;
  dietaryConditions?: string[];
  avoidedIngredients?: string[];
}

const DIETARY_CONDITIONS = [
  { value: 'Diabetes', label: 'Tiểu đường', icon: '◉', description: 'Nên hạn chế nước ngọt, trà sữa, bánh kẹo, chè ngọt và món nhiều tinh bột tinh chế.' },
  { value: 'Cardiovascular', label: 'Tim mạch', icon: '♡', description: 'Nên hạn chế thịt chế biến, món chiên, đồ muối và thực phẩm nhiều muối hoặc chất béo bão hòa.' },
];
const SUGGESTED_INGREDIENTS = ['Hành lá', 'Cà rốt', 'Đậu phộng'];

function getApiMessage(error: unknown): string {
  if (
    typeof error === 'object' &&
    error !== null &&
    'response' in error &&
    typeof error.response === 'object' &&
    error.response !== null &&
    'data' in error.response &&
    typeof error.response.data === 'object' &&
    error.response.data !== null &&
    'message' in error.response.data &&
    typeof error.response.data.message === 'string'
  ) {
    return error.response.data.message;
  }
  return 'Không thể lưu thông tin. Vui lòng thử lại.';
}

export default function HealthProfilePage() {
  const { user, isAuthenticated, setHealthProfileComplete } = useAuth();
  const navigate = useNavigate();
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('');
  const [dietaryConditions, setDietaryConditions] = useState<string[]>([]);
  const [avoidedIngredients, setAvoidedIngredients] = useState('');
  const [isNewProfile, setIsNewProfile] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;

    const loadHealthProfile = async () => {
      setLoading(true);
      setLoadFailed(false);
      setErrorMessage('');

      if (!isAuthenticated || !user) {
        setLoading(false);
        return;
      }

      if (!/^\d+$/.test(user.id)) {
        setErrorMessage('Không xác định được tài khoản để tải hồ sơ sức khỏe.');
        setLoadFailed(true);
        setLoading(false);
        return;
      }

      try {
        const response = await healthProfileApi.getById(user.id);
        if (!active) return;

        const profile = response.data?.data as HealthProfile | undefined;
        if (!profile) {
          throw new Error('API không trả về dữ liệu hồ sơ sức khỏe.');
        }

        setHeight(profile.height ? String(profile.height) : '');
        setWeight(profile.weight ? String(profile.weight) : '');
        setAge(String(profile.age ?? ''));
        setGender(profile.gender ?? '');
        setDietaryConditions(profile.dietaryConditions ?? []);
        setAvoidedIngredients((profile.avoidedIngredients ?? []).join(', '));
        setIsNewProfile(false);
        setErrorMessage('');
        setLoadFailed(false);
      } catch (error) {
        if (!active) return;

        const status =
          typeof error === 'object' &&
          error !== null &&
          'response' in error &&
          typeof error.response === 'object' &&
          error.response !== null &&
          'status' in error.response
            ? error.response.status
            : undefined;

        if (status === 404) {
          setIsNewProfile(true);
          setErrorMessage('');
          setLoadFailed(false);
        } else {
          console.error('Failed to load health profile:', error);
          setErrorMessage('Không thể tải hồ sơ sức khỏe. Vui lòng tải lại trang.');
          setLoadFailed(true);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadHealthProfile();
    return () => {
      active = false;
    };
  }, [isAuthenticated, retryCount, user]);

  const parseMeasurement = (value: string) =>
    Number(value.trim().replace(',', '.'));

  const toggleDietaryCondition = (condition: string) => {
    setDietaryConditions((current) =>
      current.includes(condition)
        ? current.filter((value) => value !== condition)
        : [...current, condition],
    );
  };

  const addAvoidedIngredient = (ingredient: string) => {
    const currentIngredients = avoidedIngredients
      .split(/[,\n;]/)
      .map((value) => value.trim())
      .filter(Boolean);
    if (currentIngredients.some((value) => value.localeCompare(ingredient, 'vi', { sensitivity: 'base' }) === 0)) {
      return;
    }
    setAvoidedIngredients([...currentIngredients, ingredient].join(', '));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage('');

    const heightValue = parseMeasurement(height);
    const weightValue = parseMeasurement(weight);
    const ageValue = Number(age);

    if (!Number.isFinite(heightValue) || heightValue < 80 || heightValue > 250) {
      setErrorMessage('Chiều cao cần nằm trong khoảng từ 80 đến 250 cm.');
      return;
    }
    if (!Number.isFinite(weightValue) || weightValue < 20 || weightValue > 300) {
      setErrorMessage('Cân nặng cần nằm trong khoảng từ 20 đến 300 kg.');
      return;
    }
    if (isNewProfile && (!Number.isInteger(ageValue) || ageValue < 1 || ageValue > 120)) {
      setErrorMessage('Vui lòng nhập tuổi hợp lệ từ 1 đến 120.');
      return;
    }
    if (isNewProfile && !gender) {
      setErrorMessage('Vui lòng chọn giới tính để tạo hồ sơ sức khỏe.');
      return;
    }
    if (!user || !/^\d+$/.test(user.id)) {
      setErrorMessage('Không xác định được tài khoản để lưu hồ sơ sức khỏe.');
      return;
    }

    const measurements: HealthProfilePayload = {
      height: heightValue,
      weight: weightValue,
      dietaryConditions,
      avoidedIngredients: [...new Set(
        avoidedIngredients
          .split(/[,\n;]/)
          .map((ingredient) => ingredient.trim())
          .filter(Boolean),
      )],
    };

    try {
      setSaving(true);
      if (isNewProfile) {
        await healthProfileApi.create(user.id, {
          ...measurements,
          age: ageValue,
          gender,
          activityLevel: 'Sedentary',
        });
      } else {
        await healthProfileApi.update(user.id, measurements);
      }
      setHealthProfileComplete(true);
      navigate(ROUTES.dashboard, { replace: true });
    } catch (error) {
      console.error('Failed to save health profile:', error);
      setErrorMessage(getApiMessage(error));
    } finally {
      setSaving(false);
    }
  };

  if (!isAuthenticated || !user) {
    return (
      <main className={styles.page}>
        <div className={styles.notice}>Vui lòng đăng nhập để tiếp tục.</div>
      </main>
    );
  }

  const nameParts = user.fullName.trim().split(/\s+/);
  const firstName = nameParts[nameParts.length - 1] || 'bạn';

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link className={styles.brand} to={ROUTES.dashboard} aria-label="Ăn Khỏe - trang chủ">
          <span className={styles.brandIcon} aria-hidden="true">✿</span>
          <span>ĂN KHỎE</span>
        </Link>
        <a className={styles.support} href="mailto:support@ankhoe.vn">
          <span aria-hidden="true">◉</span>
          Cần hỗ trợ?
        </a>
      </header>

      <section className={styles.content}>
        <p className={styles.eyebrow}>{isNewProfile ? 'CÁ NHÂN HÓA TRẢI NGHIỆM' : 'THÔNG TIN CỦA BẠN'}</p>
        <h1>{isNewProfile ? `Chào ${firstName}, bắt đầu từ hồ sơ của bạn` : 'Hồ sơ sức khỏe'}</h1>
        <p className={styles.intro}>
          {isNewProfile
            ? 'Thêm chỉ số và lưu ý ăn uống để nhận gợi ý phù hợp hơn.'
            : 'Cập nhật chỉ số và lưu ý ăn uống để cá nhân hóa gợi ý món ăn.'}
        </p>

        {isNewProfile && (
          <ol className={styles.progress} aria-label="Tiến trình thiết lập tài khoản">
            <li className={styles.completed}>
              <span className={styles.stepNumber}>✓</span>
              <span>Tạo tài khoản</span>
            </li>
            <li className={styles.active} aria-current="step">
              <span className={styles.stepNumber}>2</span>
              <span>Hồ sơ sức khỏe</span>
            </li>
            <li className={styles.upcoming}>
              <span className={styles.stepNumber}>3</span>
              <span>Gợi ý món ăn</span>
            </li>
          </ol>
        )}

        <section className={styles.card}>
          <aside className={styles.story}>
            <div className={styles.foodImage} role="img" aria-label="Bữa ăn lành mạnh với rau củ và cá" />
            <div className={styles.storyText}>
              <span className={styles.imageBadge}>♧ Một khởi đầu lành mạnh</span>
              <h2>Bữa ăn phù hợp,<br />khởi đầu từ bạn.</h2>
              <p>
                Chiều cao và cân nặng giúp ĂN KHỎE gợi ý món ăn và khẩu phần phù hợp hơn với thể trạng.
              </p>
              <span className={styles.personalized}>✣ Dành riêng cho hành trình của bạn</span>
            </div>
          </aside>

          <div className={styles.formPanel}>
            <div className={styles.formHeading}>
              <span className={styles.headingIcon} aria-hidden="true">♙</span>
              <span>Chỉ mất khoảng 30 giây</span>
            </div>
            <h2>Một chút thông tin về bạn</h2>
            <p className={styles.formIntro}>
              Nhập chỉ số hiện tại để hoàn tất thiết lập ban đầu.
              <br />Bạn có thể cập nhật bất cứ lúc nào trong hồ sơ.
            </p>

            {loading ? (
              <div className={styles.notice} role="status">Đang tải hồ sơ sức khỏe...</div>
            ) : loadFailed ? (
              <div className={styles.loadError} role="alert">
                <p>{errorMessage}</p>
                <button type="button" onClick={() => setRetryCount((count) => count + 1)}>
                  Thử tải lại
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                <p className={styles.requiredLabel}>✦ Thông tin bắt buộc</p>
                {isNewProfile && (
                  <div className={styles.fields}>
                    <label className={styles.field}>
                      <span>Tuổi <b>*</b></span>
                      <div className={styles.inputWrap}>
                        <input
                          type="number"
                          min="1"
                          max="120"
                          step="1"
                          value={age}
                          onChange={(event) => setAge(event.target.value)}
                          placeholder="Ví dụ: 25"
                          required
                        />
                        <span className={styles.unit}>tuổi</span>
                      </div>
                    </label>
                    <label className={styles.field}>
                      <span>Giới tính <b>*</b></span>
                      <select value={gender} onChange={(event) => setGender(event.target.value)} required>
                        <option value="">Chọn giới tính</option>
                        <option value="Male">Nam</option>
                        <option value="Female">Nữ</option>
                        <option value="Other">Khác</option>
                      </select>
                    </label>
                  </div>
                )}
                <div className={styles.fields}>
                  <label className={styles.field}>
                    <span>Chiều cao (cm) <b>*</b></span>
                    <div className={styles.inputWrap}>
                      <span className={styles.inputIcon} aria-hidden="true">♢</span>
                      <input
                        type="text"
                        inputMode="decimal"
                        autoComplete="off"
                        value={height}
                        onChange={(event) => setHeight(event.target.value)}
                        placeholder="Ví dụ: 165"
                        aria-label="Chiều cao, đơn vị centimet"
                        required
                      />
                      <span className={styles.unit}>cm</span>
                    </div>
                    <small>Nhập chiều cao khi không đi giày.</small>
                  </label>
                  <label className={styles.field}>
                    <span>Cân nặng (kg) <b>*</b></span>
                    <div className={styles.inputWrap}>
                      <span className={styles.inputIcon} aria-hidden="true">♧</span>
                      <input
                        type="text"
                        inputMode="decimal"
                        autoComplete="off"
                        value={weight}
                        onChange={(event) => setWeight(event.target.value)}
                        placeholder="Ví dụ: 58,5"
                        aria-label="Cân nặng, đơn vị kilogram"
                        required
                      />
                      <span className={styles.unit}>kg</span>
                    </div>
                    <small>Nhập cân nặng hiện tại của bạn.</small>
                  </label>
                </div>

                <fieldset className={styles.preferenceGroup}>
                  <legend>Chế độ ăn &amp; sức khỏe</legend>
                  <p className={styles.preferenceDescription}>
                    Chọn tình trạng bạn muốn hệ thống lưu ý khi đưa ra cảnh báo món ăn.
                  </p>
                  <div className={styles.preferenceOptions}>
                    {DIETARY_CONDITIONS.map((condition) => (
                      <label
                        key={condition.value}
                        className={`${styles.preferenceOption} ${dietaryConditions.includes(condition.value) ? styles.preferenceOptionSelected : ''}`}
                      >
                        <input
                          type="checkbox"
                          checked={dietaryConditions.includes(condition.value)}
                          onChange={() => toggleDietaryCondition(condition.value)}
                        />
                        <span className={styles.conditionIcon} aria-hidden="true">{condition.icon}</span>
                        <span className={styles.conditionCopy}>
                          <strong>{condition.label}</strong>
                          <small>{condition.description}</small>
                        </span>
                        <span className={styles.conditionCheck} aria-hidden="true">
                          {dietaryConditions.includes(condition.value) ? '✓' : '+'}
                        </span>
                      </label>
                    ))}
                  </div>
                  <p className={styles.medicalDisclaimer}>
                    Cảnh báo dinh dưỡng chỉ mang tính tham khảo, không thay thế tư vấn y tế.
                  </p>
                </fieldset>

                <label className={`${styles.field} ${styles.avoidedIngredientsField}`}>
                  <span className={styles.ingredientLabel}>
                    Thành phần cần tránh / dị ứng
                    <span className={styles.optionalBadge}>Tùy chọn</span>
                  </span>
                  <textarea
                    value={avoidedIngredients}
                    onChange={(event) => setAvoidedIngredients(event.target.value)}
                    placeholder="Ví dụ: hành lá, cà rốt, đậu phộng"
                    maxLength={2000}
                    rows={3}
                  />
                  <span className={styles.ingredientHelp}>
                    Nhập thành phần, phân tách bằng dấu phẩy. Cảnh báo dựa trên dữ liệu nguyên liệu của món.
                  </span>
                  <div className={styles.ingredientSuggestions} aria-label="Thành phần thường gặp">
                    <span>Gợi ý:</span>
                    {SUGGESTED_INGREDIENTS.map((ingredient) => (
                      <button
                        key={ingredient}
                        type="button"
                        className={styles.ingredientSuggestion}
                        onClick={() => addAvoidedIngredient(ingredient)}
                      >
                        + {ingredient}
                      </button>
                    ))}
                  </div>
                </label>

                <p className={styles.hint}>
                  <span aria-hidden="true">ⓘ</span>
                  Chỉ nhập số, không cần thêm đơn vị. Bạn có thể dùng số thập phân cho cân nặng, ví dụ 58,5.
                </p>

                {errorMessage && <p className={styles.error} role="alert">{errorMessage}</p>}

                <button className={styles.submit} type="submit" disabled={saving}>
                  {saving ? 'Đang lưu...' : isNewProfile ? 'Lưu hồ sơ & tiếp tục' : 'Lưu thay đổi'}
                  {!saving && <span aria-hidden="true">→</span>}
                </button>
                <p className={styles.privacy}>
                  <span aria-hidden="true">♧</span>
                  Thông tin của bạn được bảo mật và chỉ dùng để cá nhân hóa gợi ý.
                </p>
              </form>
            )}
          </div>
        </section>

        <p className={styles.footerNote}>Ăn ngon hơn, sống khỏe hơn — bắt đầu từ bạn.</p>
      </section>
    </main>
  );
}
