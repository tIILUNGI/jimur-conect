import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Users, Building2, CalendarDays, FileText, Wallet, Package,
  BarChart3, Bell, Settings, LogOut, Menu, X, Shield, ClipboardList, ChevronRight,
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
  const location = useLocation();
  const items = nav.filter((i) => !i.permission || user?.permissions.includes(i.permission));
  const active = items.find((i) => (i.end ? location.pathname === i.to : location.pathname.startsWith(i.to)));
  const initials = user?.fullName?.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase() || 'JC';

  const Nav = ({ mobile = false }: { mobile?: boolean }) => (
    <nav className="flex flex-1 flex-col gap-1 px-3 py-4">
      <div className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">Menu</div>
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
                'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-all duration-200',
                isActive
                  ? 'bg-white/10 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]'
                  : 'text-slate-400 hover:bg-white/[0.06] hover:text-slate-100',
              )
            }
          >
            {({ isActive }) => (
              <>
                <span className={cn('flex h-8 w-8 items-center justify-center rounded-lg transition-colors', isActive ? 'bg-emerald-500/20 text-emerald-300' : 'text-slate-400 group-hover:text-slate-200')}>
                  <Icon size={17} strokeWidth={1.8} />
                </span>
                <span className="flex-1">{item.label}</span>
                {isActive && <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />}
              </>
            )}
          </NavLink>
        );
      })}
    </nav>
  );

  const SidebarContent = ({ mobile = false }: { mobile?: boolean }) => (
    <>
      <div className="px-5 py-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 text-sm font-bold text-white shadow-lg shadow-emerald-900/40">JC</div>
          <div>
            <div className="text-[15px] font-semibold tracking-tight text-white">JIMUR CONECT</div>
            <div className="text-[10px] font-medium uppercase tracking-[0.2em] text-emerald-400/70">Intranet</div>
          </div>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto"><Nav mobile={mobile} /></div>
      <div className="p-3">
        <div className="rounded-2xl border border-white/[0.06] bg-white/[0.03] p-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500/30 to-emerald-500/10 text-xs font-semibold text-emerald-200 ring-1 ring-emerald-400/20">{initials}</div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-medium text-slate-200">{user?.fullName}</div>
              <div className="truncate text-[11px] text-slate-500">{user?.roles.map((r) => r.name).join(', ')}</div>
            </div>
          </div>
          <button onClick={() => void logout()} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-slate-400 transition hover:bg-white/[0.06] hover:text-white">
            <LogOut size={14} /> Terminar sessão
          </button>
        </div>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-[var(--bg)] lg:grid lg:grid-cols-[272px_1fr]">
      <aside className="hidden border-r border-white/[0.06] bg-[#0c1914] lg:flex lg:flex-col">
        <SidebarContent />
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <aside className="absolute left-0 top-0 flex h-full w-[280px] flex-col bg-[#0c1914] shadow-2xl">
            <div className="flex items-center justify-between px-5 py-5">
              <div className="text-sm font-semibold text-white">JIMUR CONECT</div>
              <button onClick={() => setOpen(false)} className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white"><X size={18} /></button>
            </div>
            <div className="flex flex-1 flex-col overflow-y-auto"><SidebarContent mobile /></div>
          </aside>
        </div>
      )}

      <div className="min-w-0">
        <header className="sticky top-0 z-30 border-b border-[var(--border)]/80 bg-white/80 backdrop-blur-xl">
          <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button onClick={() => setOpen(true)} className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 lg:hidden"><Menu size={20} /></button>
              <div className="hidden items-center gap-2 text-sm sm:flex">
                <span className="text-slate-400">Intranet</span>
                <ChevronRight size={14} className="text-slate-300" />
                <span className="font-medium text-slate-800">{active?.label || 'JIMUR CONECT'}</span>
              </div>
              <div className="text-sm font-semibold text-slate-900 sm:hidden">{active?.label || 'JIMUR CONECT'}</div>
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden text-right md:block">
                <div className="text-sm font-medium text-slate-800">{user?.fullName}</div>
                <div className="text-[11px] text-slate-500">{user?.roles.map((r) => r.name).join(', ')}</div>
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[var(--primary)] to-emerald-600 text-[11px] font-bold text-white shadow-sm">{initials}</div>
            </div>
          </div>
        </header>
        <main className="p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-[1600px]">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
