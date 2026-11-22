import { lazy, Suspense } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import RoleRoute from './RoleRoute';
import { ROUTES } from '@/constants/routes';
import LoadingSpinner from '@/components/common/LoadingSpinner';

const UserDashboardPage = lazy(() => import('@/pages/user/dashboard/UserDashboardPage'));
const RegisterPage = lazy(() => import('@/pages/auth/RegisterPage'));
const AdminDashboardPage = lazy(() => import('@/pages/admin/dashboard/AdminDashboardPage'));
const AdminProfilePage = lazy(() => import('@/pages/admin/profile/AdminProfilePage'));
const UserManagementPage = lazy(() => import('@/pages/admin/users/UserManagementPage'));
const FoodManagementPage = lazy(() => import('@/pages/admin/foods/FoodManagementPage'));
const IngredientManagementPage = lazy(() => import('@/pages/admin/ingredients/IngredientManagementPage'));
const FoodCategoryManagementPage = lazy(() => import('@/pages/admin/food-categories/FoodCategoryManagementPage'));
const MealPlanManagementPage = lazy(() => import('@/pages/admin/meal-plans/MealPlanManagementPage'));
const MealPlanApprovalPage = lazy(() => import('@/pages/admin/meal-plans/MealPlanApprovalPage'));
const ExerciseManagementPage = lazy(() => import('@/pages/admin/exercises/ExerciseManagementPage'));
const HealthConditionManagementPage = lazy(() => import('@/pages/admin/health-conditions/HealthConditionManagementPage'));
const ProfilePage = lazy(() => import('@/pages/user/profile/ProfilePage'));
const DietPage = lazy(() => import('@/pages/user/diet/DietPage'));
const ChangePasswordPage = lazy(() => import('@/pages/user/password/ChangePasswordPage'));
const UpdatePage = lazy(() => import('@/pages/user/update/UpdatePage'));
const HealthProfilePage = lazy(() => import('@/pages/user/health/HealthProfilePage'));
const WeeklyMealPlanPage = lazy(() => import('@/pages/user/meal-plans/WeeklyMealPlanPage'));
const NutritionPage = lazy(() => import('@/pages/user/nutrition/NutritionPage'));
const WorkoutPage = lazy(() => import('@/pages/user/workouts/WorkoutPage'));
const CommunityPage = lazy(() => import('@/pages/user/community/CommunityPage'));
const LoginPage = lazy(() => import('@/pages/auth/LoginPage').then((module) => ({ default: module.LoginPage })));
const VerifyEmailWaitingPage = lazy(() =>
  import('@/pages/auth/VerifyEmailWaitingPage').then((module) => ({ default: module.VerifyEmailWaitingPage })),
);
const ForgotPasswordPage = lazy(() => import('@/pages/auth/ForgotPasswordPage'));

function AppRoutes() {
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      key={location.pathname}
      initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: prefersReducedMotion ? 0.01 : 0.15, ease: 'easeOut' }}
      style={{ width: '100%' }}
    >
      <Suspense fallback={<LoadingSpinner fullPage label="Đang chuyển trang…" />}>
        <Routes location={location}>
          {/* Trang Chủ / Dashboard */}
          <Route path={ROUTES.home} element={<Navigate to={ROUTES.login} replace />} />
          <Route path={ROUTES.dashboard} element={<UserDashboardPage />} />

          {/* Admin Dashboard & Management */}
          <Route element={<ProtectedRoute requireAdmin />}>
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path={ROUTES.admin.exercises} element={<ExerciseManagementPage />} />
            <Route path={ROUTES.admin.profile} element={<AdminProfilePage />} />
            <Route path={ROUTES.admin.mealPlans} element={<MealPlanManagementPage />} />
            <Route path={ROUTES.admin.mealPlanApprovals} element={<MealPlanApprovalPage />} />
            <Route
              path={ROUTES.admin.healthConditions}
              element={<HealthConditionManagementPage />}
            />
          </Route>
          <Route path={ROUTES.admin.dashboard} element={<AdminDashboardPage />} />
          <Route path={ROUTES.admin.users} element={<UserManagementPage />} />
          <Route path={ROUTES.admin.foods} element={<FoodManagementPage />} />
          <Route path={ROUTES.admin.ingredients} element={<IngredientManagementPage />} />
          <Route path={ROUTES.admin.foodCategories} element={<FoodCategoryManagementPage />} />

          {/* Auth Routes */}
          <Route path={ROUTES.login} element={<LoginPage />} />
          <Route path={ROUTES.loginAlias} element={<Navigate to={ROUTES.login} replace />} />
          <Route path={ROUTES.register} element={<RegisterPage />} />
          <Route path={ROUTES.registerAlias} element={<Navigate to={ROUTES.register} replace />} />
          <Route path={ROUTES.verifyEmail} element={<VerifyEmailWaitingPage />} />
          <Route path={ROUTES.forgotPassword} element={<ForgotPasswordPage />} />
          <Route
            path={ROUTES.forgotPasswordAlias}
            element={<Navigate to={ROUTES.forgotPassword} replace />}
          />
          <Route path="/403" element={<div>Forbidden</div>} />
          <Route path="/404" element={<div>NotFound</div>} />

          {/* Protected Routes */}
          <Route element={<ProtectedRoute />}>
            <Route path={ROUTES.profile} element={<ProfilePage />} />
            <Route path={ROUTES.diet} element={<DietPage />} />
            <Route path={ROUTES.password} element={<ChangePasswordPage />} />
            <Route path={ROUTES.update} element={<UpdatePage />} />
            <Route path={ROUTES.health} element={<HealthProfilePage />} />
            <Route path={ROUTES.mealPlans} element={<WeeklyMealPlanPage />} />
            <Route path={ROUTES.nutrition} element={<NutritionPage />} />
            <Route path={ROUTES.workouts} element={<WorkoutPage />} />
            <Route path={ROUTES.community} element={<CommunityPage />} />

            <Route element={<RoleRoute allowedRoles={['Admin']} />}>
              <Route path="/admin/users-protected" element={<UserManagementPage />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
      </motion.div>
  );
}

export default AppRoutes;
