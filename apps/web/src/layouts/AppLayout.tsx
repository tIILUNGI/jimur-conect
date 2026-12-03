import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  LayoutDashboard, Users, Building2, CalendarDays, FileText, Wallet, Package,
  BarChart3, Bell, Settings, LogOut, Menu, X, Shield, ClipboardList, Search,
} from 'lucide-react';
import { useAuth } from '../features/authentication/AuthContext';
import { cn } from '../lib/cn';

const nav = [
  { to: '/', label: 'Painel Executivo', icon: LayoutDashboard, end: true },
  { to: '/membros', label: 'Membros', icon: Users, permission: 'members.view' },
  { to: '/organizacao', label: 'Organização', icon: Building2, permission: 'organization.view' },
  { to: '/actividades', label: 'Actividades', icon: ClipboardList, permission: 'activities.view' },
  { to: '/secretariado', label: 'Secretariado', icon: FileText, permission: 'secretariat.view' },
  { to: '/tesouraria', label: 'Tesouraria', icon: Wallet, permission: 'finance.view' },
  { to: '/patrimonio', label: 'Património', icon: Package, permission: 'assets.view' },
  { to: '/estatistica', label: 'Estatística M.E.O.', icon: BarChart3, permission: 'statistics.view' },
  { to: '/relatorios', label: 'Relatórios', icon: CalendarDays, permission: 'reports.view' },
  { to: '/notificacoes', label: 'Notificações', icon: Bell, permission: 'notifications.view' },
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
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all',
                isActive
                  ? 'bg-emerald-500/15 text-white ring-1 ring-inset ring-emerald-400/20'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white',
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

  const initials = user?.fullName?.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase() || 'JC';

  return (
    <div className="min-h-screen bg-[#f3f6f4] lg:grid lg:grid-cols-[280px_1fr]">
      <aside className="hidden border-r border-slate-800 bg-[#0f1f1a] lg:flex lg:flex-col">
        <div className="border-b border-white/10 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500 text-sm font-bold text-white shadow-lg shadow-emerald-900/30">JC</div>
            <div>
              <div className="text-sm font-semibold tracking-wide text-white">JIMUR CONECT</div>
              <div className="text-[11px] uppercase tracking-[0.18em] text-emerald-300/70">Intranet Corporativa</div>
            </div>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto"><Nav /></div>
        <div className="border-t border-white/10 p-4">
          <div className="rounded-xl bg-white/5 p-3 ring-1 ring-inset ring-white/10">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500/20 text-xs font-semibold text-emerald-200">{initials}</div>
              <div className="min-w-0">
                <div className="truncate text-sm font-medium text-white">{user?.fullName}</div>
                <div className="truncate text-xs text-slate-400">{user?.roles.map((r) => r.name).join(', ')}</div>
              </div>
            </div>
            <button onClick={() => void logout()} className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-white/5 px-3 py-2 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white">
              <LogOut size={14} /> Terminar sessão
            </button>
          </div>
        </div>
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-slate-900/50" onClick={() => setOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-[290px] bg-[#0f1f1a] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
              <div className="font-semibold text-white">JIMUR CONECT</div>
              <button onClick={() => setOpen(false)} className="rounded-md p-2 text-slate-300 hover:bg-white/10"><X size={18} /></button>
            </div>
            <Nav mobile />
          </aside>
        </div>
      )}

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 py-3 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button onClick={() => setOpen(true)} className="rounded-lg p-2 hover:bg-slate-100 lg:hidden"><Menu size={20} /></button>
            <div>
              <div className="text-sm font-semibold text-slate-900">Juventude Metodista Unida de Redentor</div>
              <div className="text-xs text-slate-500">Sistema de gestão institucional · Intranet</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-400 md:flex">
              <Search size={15} /><span>Pesquisa rápida</span>
            </div>
            <div className="hidden text-right sm:block">
              <div className="text-sm font-medium text-slate-900">{user?.fullName}</div>
              <div className="text-xs text-slate-500">{user?.roles.map((r) => r.name).join(', ')}</div>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1f5c4d] text-xs font-semibold text-white">{initials}</div>
          </div>
        </header>
        <main className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
