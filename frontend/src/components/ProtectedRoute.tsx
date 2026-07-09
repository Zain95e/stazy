import { Navigate } from 'react-router-dom';
import { useAuth, Role } from '../context/AuthContext';
import { PageSpinner } from './ui/Spinner';

export default function ProtectedRoute({
  roles,
  children,
}: {
  roles: Role[];
  children: React.ReactElement;
}) {
  const { user, loading } = useAuth();

  if (loading) return <PageSpinner />;
  if (!user) return <Navigate to="/login" replace />;
  if (!roles.includes(user.role)) return <Navigate to="/" replace />;

  return children;
}
