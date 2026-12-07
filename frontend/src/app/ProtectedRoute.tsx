import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from './providers/AuthProvider';
import { dashboardPath } from './routes';
import type { UserRole } from '../types/auth';

export function ProtectedRoute({ role }: { role: UserRole }) {
  const { user, isReady } = useAuth();
  const location = useLocation();

  if (!isReady) {
    return <p role="status">Restoring your secure session…</p>;
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (user.role !== role) {
    return <Navigate to={dashboardPath(user.role)} replace />;
  }

  return <Outlet />;
}
