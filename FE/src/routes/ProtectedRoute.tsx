import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { ROUTES } from '@/constants/routes';

interface ProtectedRouteProps {
  requireAdmin?: boolean;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  requireAdmin = false,
}) => {
  const { user, isAuthenticated, healthProfileComplete } = useAuth();
  const location = useLocation();

  // Chưa đăng nhập
  if (!isAuthenticated || !user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  if (requireAdmin && user.role?.toLowerCase() !== 'admin') {
    return <Navigate to="/" replace />;
  }

  if (
    !requireAdmin &&
    user.role?.toLowerCase() !== 'admin' &&
    healthProfileComplete === false &&
    location.pathname !== ROUTES.health &&
    location.pathname !== ROUTES.diet
  ) {
    return <Navigate to="/health" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
