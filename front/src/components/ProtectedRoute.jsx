import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const dashboardPath = (role) => ({ customer: '/customer', owner: '/owner', employee: '/employee' }[role] || '/');

export default function ProtectedRoute({ role, children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <div className="center-screen">Loading...</div>;
  if (!user) {
    const returnTo = `${location.pathname}${location.search}`;
    return <Navigate to={`/login?returnTo=${encodeURIComponent(returnTo)}`} replace />;
  }
  if (role && user.role !== role) return <Navigate to={dashboardPath(user.role)} replace />;
  return children;
}
