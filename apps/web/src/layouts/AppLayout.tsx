import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../features/authentication/AuthContext';

const navItem = ({ isActive }: { isActive: boolean }) =>
  `block rounded-md px-3 py-2 text-sm ${isActive ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-100'}`;

export function AppLayout() {
  const { user, logout } = useAuth();
  const isAdmin = user?.permissions.includes('users.manage');

  return (
    <div className="min-h-screen bg-slate-50 lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="border-b border-slate-200 bg-white p-4 lg:min-h-screen lg:border-b-0 lg:border-r">
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">JIMUR CONECT</p>
          <p className="text-sm text-slate-600">Gestão interna</p>
        </div>
        <nav className="space-y-1">
          <NavLink to="/" end className={navItem}>Painel</NavLink>
          {isAdmin && <NavLink to="/utilizadores" className={navItem}>Utilizadores</NavLink>}
        </nav>
        <div className="mt-6 border-t border-slate-200 pt-4 text-sm text-slate-600">
          <div className="font-medium text-slate-900">{user?.fullName}</div>
          <div>{user?.email}</div>
          <div className="mt-1 text-xs text-slate-500">{user?.roles.map((r) => r.name).join(', ')}</div>
          <button onClick={() => void logout()} className="mt-3 rounded-md border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-50">Terminar sessão</button>
        </div>
      </aside>
      <main className="p-4 sm:p-6">
        <Outlet />
      </main>
    </div>
  );
}
