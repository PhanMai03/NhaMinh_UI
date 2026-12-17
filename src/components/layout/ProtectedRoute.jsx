import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ListSkeleton } from '../ui/StateViews';

export default function ProtectedRoute({ children, roles = [] }) {
  const { user, initializing, isAuthenticated } = useAuth();
  const location = useLocation();

  if (initializing) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10">
        <ListSkeleton rows={3} />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (
    roles.length > 0 &&
    !roles.some((role) => role.toLowerCase() === (user?.role || '').toLowerCase())
  ) {
    return <Navigate to="/" replace />;
  }

  return children;
}
