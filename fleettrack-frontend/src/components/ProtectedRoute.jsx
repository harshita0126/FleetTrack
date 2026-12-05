import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { homeFor } from '../constants';

/**
 * Sends visitors without a valid login to /login, and logged-in users with the wrong role
 * to their own home page. This is a convenience for the UI only: the backend enforces the
 * real rules on every request.
 */
export default function ProtectedRoute({ role, children }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (role && user.role !== role) return <Navigate to={homeFor(user.role)} replace />;
  return children;
}
