import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import RoleRoute from './RoleRoute';
import { ROUTES } from '@/constants/routes';

function AppRoutes() {
  return (
    <Routes>
      <Route path={ROUTES.login} element={<div>LoginPage</div>} />
      <Route path={ROUTES.register} element={<div>RegisterPage</div>} />
      <Route path="/403" element={<div>Forbidden</div>} />
      <Route path="/404" element={<div>NotFound</div>} />

      <Route element={<ProtectedRoute />}>
        <Route path={ROUTES.dashboard} element={<div>UserDashboardPage</div>} />
        <Route path={ROUTES.profile} element={<div>UserProfilePage</div>} />

        <Route element={<RoleRoute allowedRoles={['Admin']} />}>
          <Route path={ROUTES.admin.dashboard} element={<div>AdminDashboardPage</div>} />
          <Route path={ROUTES.admin.users} element={<div>UserManagementPage</div>} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/404" replace />} />
    </Routes>
  );
}

export default AppRoutes;
