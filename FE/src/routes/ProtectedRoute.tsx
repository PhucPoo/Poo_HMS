import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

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
    location.pathname !== '/health'
  ) {
    return <Navigate to="/health" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
