import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

// No token -> "/". If `role` is given and does not match -> `fallback`.
export default function ProtectedRoute({ children, role, fallback = '/my-parcels' }) {
  const { token, role: userRole } = useAuth();
  if (!token) return <Navigate to="/" replace />;
  if (role && userRole !== role) return <Navigate to={fallback} replace />;
  return children;
}
