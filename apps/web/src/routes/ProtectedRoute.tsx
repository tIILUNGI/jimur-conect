import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../features/authentication/AuthContext';

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] text-sm text-slate-500">A carregar...</div>;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (user.mustChangePassword && location.pathname !== '/alterar-palavra-passe') {
    return <Navigate to="/alterar-palavra-passe" replace />;
  }
  if (!user.mustChangePassword && location.pathname === '/alterar-palavra-passe') {
    return <Navigate to="/app" replace />;
  }
  return <>{children}</>;
}
