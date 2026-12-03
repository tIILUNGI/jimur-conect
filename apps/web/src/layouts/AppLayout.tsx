import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  LayoutDashboard, Users, Building2, CalendarDays, FileText, Wallet, Package,
  BarChart3, Bell, Settings, LogOut, Menu, X, Shield, ClipboardList,
} from 'lucide-react';
import { useAuth } from '../features/authentication/AuthContext';
import { cn } from '../lib/cn';

const nav = [
  { to: '/', label: 'Painel', icon: LayoutDashboard, end: true },
  { to: '/membros', label: 'Membros', icon: Users },
  { to: '/organizacao', label: 'Organização', icon: Building2 },
  { to: '/actividades', label: 'Actividades', icon: ClipboardList },
  { to: '/secretariado', label: 'Secretariado', icon: FileText },
  { to: '/tesouraria', label: 'Tesouraria', icon: Wallet },
  { to: '/patrimonio', label: 'Património', icon: Package },
  { to: '/estatistica', label: 'Estatística M.E.O.', icon: BarChart3 },
  { to: '/relatorios', label: 'Relatórios', icon: CalendarDays },
  { to: '/notificacoes', label: 'Notificações', icon: Bell },
  { to: '/utilizadores', label: 'Utilizadores', icon: Shield, permission: 'users.manage' },
  { to: '/definicoes', label: 'Definições', icon: Settings },
];

export function AppLayout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  const items = nav.filter((i) => !i.permission || user?.permissions.includes(i.permission));

  const Nav = ({ mobile = false }: { mobile?: boolean }) => (
    <nav className="space-y-1 px-3 py-4">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={() => mobile && setOpen(false)}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition',
                isActive ? 'bg-[var(--primary)] text-white' : 'text-slate-700 hover:bg-slate-100',
              )
            }
          >
            <Icon size={18} />
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-[var(--bg)] lg:grid lg:grid-cols-[280px_1fr]">
      {/* Desktop sidebar */}
      <aside className="hidden border-r border-[var(--border)] bg-white lg:flex lg:flex-col">
        <div className="border-b border-[var(--border)] px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--primary)] text-sm font-bold text-white">JC</div>
            <div>
              <div className="text-sm font-semibold text-slate-900">JIMUR CONECT</div>
              <div className="text-xs text-slate-500">Gestão organizacional</div>
            </div>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto"><Nav /></div>
        <div className="border-t border-[var(--border)] p-4">
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="text-sm font-medium text-slate-900 truncate">{user?.fullName}</div>
            <div className="text-xs text-slate-500 truncate">{user?.roles.map((r) => r.name).join(', ')}</div>
            <button onClick={() => void logout()} className="mt-3 inline-flex items-center gap-2 text-xs font-medium text-slate-600 hover:text-slate-900">
              <LogOut size={14} /> Terminar sessão
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-slate-900/40" onClick={() => setOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-[280px] bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-4">
              <div className="font-semibold text-slate-900">JIMUR CONECT</div>
              <button onClick={() => setOpen(false)} className="rounded-md p-2 hover:bg-slate-100"><X size={18} /></button>
            </div>
            <Nav mobile />
          </aside>
        </div>
      )}

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[var(--border)] bg-white/95 px-4 py-3 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button onClick={() => setOpen(true)} className="rounded-md p-2 hover:bg-slate-100 lg:hidden"><Menu size={20} /></button>
            <div className="hidden sm:block">
              <div className="text-sm font-medium text-slate-900">Juventude Metodista Unida de Redentor</div>
              <div className="text-xs text-slate-500">Plataforma interna de gestão</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <div className="text-sm font-medium text-slate-900">{user?.fullName}</div>
              <div className="text-xs text-slate-500">{user?.email}</div>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--primary)] text-xs font-semibold text-white">
              {user?.fullName?.split(' ').slice(0, 2).map((p) => p[0]).join('').toUpperCase()}
            </div>
          </div>
        </header>
        <main className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
