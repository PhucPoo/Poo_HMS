import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import RoleRoute from './RoleRoute';
import { ROUTES } from '@/constants/routes';
import UserDashboardPage from '@/pages/user/dashboard/UserDashboardPage';
import RegisterPage from '@/pages/auth/RegisterPage';
import AdminDashboardPage from '@/pages/admin/dashboard/AdminDashboardPage';
import AdminProfilePage from '@/pages/admin/profile/AdminProfilePage';
import UserManagementPage from '@/pages/admin/users/UserManagementPage';
import FoodManagementPage from '@/pages/admin/foods/FoodManagementPage';
import FoodCategoryManagementPage from '@/pages/admin/food-categories/FoodCategoryManagementPage';
import MealPlanManagementPage from '@/pages/admin/meal-plans/MealPlanManagementPage';
import MealPlanApprovalPage from '@/pages/admin/meal-plans/MealPlanApprovalPage';
import ExerciseManagementPage from '@/pages/admin/exercises/ExerciseManagementPage';
import HealthConditionManagementPage from '@/pages/admin/health-conditions/HealthConditionManagementPage';
import ProfilePage from '@/pages/user/profile/ProfilePage';
import DietPage from '@/pages/user/diet/DietPage';
import ChangePasswordPage from '@/pages/user/password/ChangePasswordPage';
import UpdatePage from '@/pages/user/update/UpdatePage';
import HealthProfilePage from '@/pages/user/health/HealthProfilePage';
import WeeklyMealPlanPage from '@/pages/user/meal-plans/WeeklyMealPlanPage';
import NutritionPage from '@/pages/user/nutrition/NutritionPage';
import WorkoutPage from '@/pages/user/workouts/WorkoutPage';
import CommunityPage from '@/pages/user/community/CommunityPage';
import { LoginPage } from '@/pages/auth/LoginPage';
import { VerifyEmailWaitingPage } from '@/pages/auth/VerifyEmailWaitingPage';
import ForgotPasswordPage from '@/pages/auth/ForgotPasswordPage';

function AppRoutes() {
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: prefersReducedMotion ? 0 : -6 }}
        transition={{ duration: prefersReducedMotion ? 0.01 : 0.22, ease: 'easeOut' }}
        style={{ width: '100%' }}
      >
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
      </motion.div>
    </AnimatePresence>
  );
}

export default AppRoutes;
