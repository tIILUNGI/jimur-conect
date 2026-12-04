import { useEffect, useMemo, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, CalendarRange, Bell, Building2, Users, Network, ShieldCheck,
  ClipboardList, FileText, Megaphone, Gavel, Wallet, PieChart, Package,
  BarChart3, FileBarChart, FolderOpen, History, Lock, Settings, UserCircle,
  LogOut, Menu, X, Search, ChevronRight, Command, type LucideIcon,
  GraduationCap, Repeat2, Receipt, Landmark, BadgeDollarSign, FileCheck2,
  HandCoins, ArrowLeftRight,
} from 'lucide-react';
import { useAuth } from '../features/authentication/AuthContext';
import { api } from '../lib/api';
import { cn } from '../lib/cn';

type NavItem = {
  to: string;
  label: string;
  short: string;
  icon: LucideIcon;
  permission?: string;
  end?: boolean;
};

function directorGroups(): Array<{ label: string; items: NavItem[] }> {
  return [
    { label: 'Visão geral', items: [
      { to: '/app', label: 'Dashboard', short: 'Dashboard', icon: LayoutDashboard, end: true },
      { to: '/app/calendario', label: 'Calendário institucional', short: 'Calendário', icon: CalendarRange },
      { to: '/app/notificacoes', label: 'Notificações', short: 'Notificações', icon: Bell, permission: 'notifications.view' },
    ]},
    { label: 'Organização', items: [
      { to: '/app/organizacao', label: 'Estrutura organizacional', short: 'Estrutura', icon: Building2, permission: 'organization.view' },
      { to: '/app/membros', label: 'Membros', short: 'Membros', icon: Users, permission: 'members.view' },
      { to: '/app/secretarias', label: 'Secretarias e comissões', short: 'Secretarias', icon: Network, permission: 'organization.view' },
      { to: '/app/utilizadores', label: 'Utilizadores e permissões', short: 'Utilizadores', icon: ShieldCheck, permission: 'users.view' },
    ]},
    { label: 'Gestão institucional', items: [
      { to: '/app/actividades', label: 'Actividades', short: 'Actividades', icon: ClipboardList, permission: 'activities.view' },
      { to: '/app/reunioes', label: 'Reuniões e actas', short: 'Reuniões', icon: FileText, permission: 'secretariat.view' },
      { to: '/app/comunicacao', label: 'Comunicação institucional', short: 'Comunicação', icon: Megaphone, permission: 'secretariat.view' },
      { to: '/app/decisoes', label: 'Orientações e decisões', short: 'Decisões', icon: Gavel, permission: 'activities.view' },
    ]},
    { label: 'Finanças e recursos', items: [
      { to: '/app/tesouraria', label: 'Supervisão financeira', short: 'Finanças', icon: Wallet, permission: 'finance.view' },
      { to: '/app/orcamento', label: 'Orçamento e execução', short: 'Orçamento', icon: PieChart, permission: 'finance.view' },
      { to: '/app/patrimonio', label: 'Património', short: 'Património', icon: Package, permission: 'assets.view' },
    ]},
    { label: 'Estatística e relatórios', items: [
      { to: '/app/estatistica', label: 'M.E.O.', short: 'M.E.O.', icon: BarChart3, permission: 'statistics.view' },
      { to: '/app/relatorios', label: 'Relatórios institucionais', short: 'Relatórios', icon: FileBarChart, permission: 'reports.view' },
      { to: '/app/documentos', label: 'Documentos e arquivos', short: 'Documentos', icon: FolderOpen, permission: 'secretariat.view' },
    ]},
    { label: 'Controlo e sistema', items: [
      { to: '/app/auditoria', label: 'Auditoria e histórico', short: 'Auditoria', icon: History, permission: 'audit.view' },
      { to: '/app/seguranca', label: 'Segurança', short: 'Segurança', icon: Lock, permission: 'users.view' },
      { to: '/app/definicoes', label: 'Configurações', short: 'Configurações', icon: Settings },
      { to: '/app/perfil', label: 'Meu perfil', short: 'Perfil', icon: UserCircle },
    ]},
  ];
}

function secretaryGroups(): Array<{ label: string; items: NavItem[] }> {
  return [
    { label: 'Visão geral', items: [
      { to: '/app', label: 'Painel principal', short: 'Dashboard', icon: LayoutDashboard, end: true },
      { to: '/app/calendario', label: 'Calendário institucional', short: 'Calendário', icon: CalendarRange },
      { to: '/app/notificacoes', label: 'Notificações', short: 'Notificações', icon: Bell, permission: 'notifications.view' },
    ]},
    { label: 'Registos oficiais', items: [
      { to: '/app/membros', label: 'Gestão de membros', short: 'Membros', icon: Users, permission: 'members.view' },
      { to: '/app/organizacao', label: 'Estrutura organizacional', short: 'Estrutura', icon: Building2, permission: 'organization.view' },
      { to: '/app/secretarias', label: 'Secretarias e comissões', short: 'Secretarias', icon: Network, permission: 'organization.view' },
      { to: '/app/utilizadores', label: 'Administração de utilizadores', short: 'Utilizadores', icon: ShieldCheck, permission: 'users.view' },
    ]},
    { label: 'Secretariado', items: [
      { to: '/app/reunioes', label: 'Reuniões e actas', short: 'Reuniões', icon: FileText, permission: 'secretariat.view' },
      { to: '/app/secretariado/gestao', label: 'Gestão do secretariado', short: 'Gestão', icon: FolderOpen, permission: 'secretariat.view' },
      { to: '/app/comunicacao', label: 'Correspondência', short: 'Correspondência', icon: Megaphone, permission: 'secretariat.view' },
      { to: '/app/documentos', label: 'Arquivo documental', short: 'Arquivo', icon: FolderOpen, permission: 'secretariat.view' },
    ]},
    { label: 'Acompanhamento', items: [
      { to: '/app/actividades', label: 'Actividades e calendário', short: 'Actividades', icon: ClipboardList, permission: 'activities.view' },
      { to: '/app/decisoes', label: 'Decisões e orientações', short: 'Decisões', icon: Gavel, permission: 'activities.view' },
    ]},
    { label: 'Estatística e relatórios', items: [
      { to: '/app/estatistica', label: 'M.E.O. e estatísticas', short: 'M.E.O.', icon: BarChart3, permission: 'statistics.view' },
      { to: '/app/relatorios', label: 'Relatórios institucionais', short: 'Relatórios', icon: FileBarChart, permission: 'reports.view' },
    ]},
    { label: 'Controlo e perfil', items: [
      { to: '/app/auditoria', label: 'Auditoria e histórico', short: 'Auditoria', icon: History, permission: 'audit.view' },
      { to: '/app/seguranca', label: 'Segurança', short: 'Segurança', icon: Lock, permission: 'users.view' },
      { to: '/app/definicoes', label: 'Configurações', short: 'Configurações', icon: Settings },
      { to: '/app/perfil', label: 'Meu perfil', short: 'Perfil', icon: UserCircle },
    ]},
  ];
}

function viceDirectorGroups(): Array<{ label: string; items: NavItem[] }> {
  return [
    { label: 'Visão geral', items: [
      { to: '/app', label: 'Dashboard', short: 'Dashboard', icon: LayoutDashboard, end: true },
      { to: '/app/calendario', label: 'Calendário institucional', short: 'Calendário', icon: CalendarRange },
      { to: '/app/notificacoes', label: 'Notificações', short: 'Notificações', icon: Bell, permission: 'notifications.view' },
    ]},
    { label: 'Acompanhamento', items: [
      { to: '/app/secretarias', label: 'Secretarias e comissões', short: 'Secretarias', icon: Network, permission: 'organization.view' },
      { to: '/app/classes', label: 'Classes locais', short: 'Classes', icon: GraduationCap, permission: 'organization.view' },
      { to: '/app/actividades', label: 'Actividades e planos', short: 'Actividades', icon: ClipboardList, permission: 'activities.view' },
    ]},
    { label: 'Supervisão', items: [
      { to: '/app/relatorios', label: 'Relatórios', short: 'Relatórios', icon: FileBarChart, permission: 'reports.view' },
      { to: '/app/recomendacoes', label: 'Recomendações', short: 'Recomendações', icon: Megaphone, permission: 'organization.view' },
      { to: '/app/decisoes', label: 'Decisões e orientações', short: 'Decisões', icon: Gavel, permission: 'secretariat.view' },
    ]},
    { label: 'Direcção', items: [
      { to: '/app/reunioes', label: 'Reuniões', short: 'Reuniões', icon: FileText, permission: 'secretariat.view' },
      { to: '/app/substituicao', label: 'Substituição do Director', short: 'Substituição', icon: Repeat2, permission: 'organization.view' },
    ]},
    { label: 'Pessoal', items: [
      { to: '/app/perfil', label: 'Meu perfil', short: 'Perfil', icon: UserCircle },
      { to: '/app/seguranca', label: 'Alterar palavra-passe', short: 'Segurança', icon: Lock },
    ]},
  ];
}

function treasurerGroups(): Array<{ label: string; items: NavItem[] }> {
  return [
    { label: 'Visão geral', items: [
      { to: '/app', label: 'Dashboard financeiro', short: 'Dashboard', icon: LayoutDashboard, end: true },
      { to: '/app/notificacoes', label: 'Notificações', short: 'Notificações', icon: Bell, permission: 'notifications.view' },
    ]},
    { label: 'Tesouraria', items: [
      { to: '/app/tesouraria', label: 'Movimentos (Receitas/Despesas)', short: 'Movimentos', icon: ArrowLeftRight, permission: 'finance.view', end: true },
      { to: '/app/tesouraria/quotas', label: 'Quotas dos membros', short: 'Quotas', icon: HandCoins, permission: 'finance.view' },
      { to: '/app/tesouraria/fundos', label: 'Fundos e depósitos', short: 'Fundos', icon: Landmark, permission: 'finance.view' },
      { to: '/app/tesouraria/campanhas', label: 'Campanhas', short: 'Campanhas', icon: BadgeDollarSign, permission: 'finance.view' },
      { to: '/app/tesouraria/solicitacoes', label: 'Solicitações de pagamento', short: 'Solicitações', icon: FileCheck2, permission: 'finance.view' },
      { to: '/app/orcamento', label: 'Orçamento', short: 'Orçamento', icon: PieChart, permission: 'finance.view' },
    ]},
    { label: 'Contas e documentos', items: [
      { to: '/app/tesouraria/comprovativos', label: 'Comprovativos', short: 'Comprovativos', icon: Receipt, permission: 'finance.view' },
      { to: '/app/relatorios', label: 'Relatórios financeiros', short: 'Relatórios', icon: FileText, permission: 'reports.view' },
      { to: '/app/tesouraria/prestacao', label: 'Prestação de contas', short: 'Prestação', icon: FileBarChart, permission: 'finance.view' },
    ]},
    { label: 'Pessoal', items: [
      { to: '/app/perfil', label: 'Meu perfil', short: 'Perfil', icon: UserCircle },
      { to: '/app/seguranca', label: 'Alterar palavra-passe', short: 'Segurança', icon: Lock },
    ]},
  ];
}


const todayLabel = new Intl.DateTimeFormat('pt-AO', { weekday: 'short', day: '2-digit', month: 'short' }).format(new Date()).replace('.', '');

export function AppLayout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [unread, setUnread] = useState(0);
  const location = useLocation();
  const navigate = useNavigate();

  const roleCodes = (user?.roles || []).map((r: any) => r.code);
  const roleKey = roleCodes.join(',');
  const baseGroups = useMemo(() => {
    const roles = new Set(roleKey ? roleKey.split(',') : []);
    return roles.has('VICE_DIRECTOR')
      ? viceDirectorGroups()
      : roles.has('SECRETARIO_EXECUTIVO')
        ? secretaryGroups()
        : roles.has('TESOUREIRO')
          ? treasurerGroups()
          : directorGroups();
  }, [roleKey]);

  const visibleGroups = useMemo(
    () => baseGroups
      .map((group) => ({ ...group, items: group.items.filter((item) => !item.permission || user?.permissions.includes(item.permission)) }))
      .filter((group) => group.items.length > 0),
    [user, baseGroups],
  );
  const visibleItems = useMemo(() => visibleGroups.flatMap((group) => group.items), [visibleGroups]);

  const active = useMemo(() => {
    const path = location.pathname.replace(/\/$/, '') || '/app';
    return [...visibleItems]
      .sort((a, b) => b.to.length - a.to.length)
      .find((item) => (item.end ? path === item.to : path === item.to || path.startsWith(`${item.to}/`)));
  }, [location.pathname, visibleItems]);

  const initials = user?.fullName?.split(' ').filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'JC';
  const roleLabel = user?.roles?.[0]?.name || 'Utilizador';

  const results = query.trim()
    ? visibleItems.filter((item) => `${item.label} ${item.short}`.toLowerCase().includes(query.trim().toLowerCase()))
    : visibleItems;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); setSearchOpen((value) => !value); }
      if (event.key === 'Escape') { setSearchOpen(false); setOpen(false); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    let live = true;
    api.get('/notifications')
      .then(({ data }) => { if (live && Array.isArray(data)) setUnread(data.filter((item: any) => item.status === 'UNREAD').length); })
      .catch(() => undefined);
    return () => { live = false; };
  }, [location.pathname]);

  useEffect(() => { if (!searchOpen) setQuery(''); }, [searchOpen]);

  const go = (to: string) => { setSearchOpen(false); setOpen(false); navigate(to); };

  const renderNav = (mobile = false) => (
    <nav className="flex flex-1 flex-col gap-5 overflow-y-auto px-3 py-4">
      {visibleGroups.map((group) => (
        <div key={group.label}>
          <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-200/35">{group.label}</div>
          <div className="space-y-0.5">
            {group.items.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => mobile && setOpen(false)}
                  className={({ isActive }) => cn(
                    'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[12.5px] font-medium transition-all duration-200',
                    isActive ? 'bg-white/[0.075] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]' : 'text-emerald-50/55 hover:bg-white/[0.045] hover:text-white',
                  )}
                >
                  {({ isActive }) => (
                    <>
                      <span className={cn('absolute left-0 h-5 w-[3px] rounded-r-full bg-[#f2c94c] transition-opacity duration-200', isActive ? 'opacity-100' : 'opacity-0')} />
                      <span className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors', isActive ? 'bg-[#f2c94c]/15 text-[#f2c94c]' : 'text-emerald-100/40 group-hover:text-emerald-100/80')}>
                        <Icon size={16} strokeWidth={1.9} />
                      </span>
                      <span className="min-w-0 flex-1 truncate">{item.label}</span>
                      {item.to.endsWith('/notificacoes') && unread > 0 && (
                        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#f2c94c] px-1.5 text-[10px] font-bold text-[#0c1914]">{unread}</span>
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );

  const renderSidebar = (mobile = false) => (
    <>
       <div className="flex items-center gap-3 px-5 pb-5 pt-6">
         <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white p-1.5 shadow-lg shadow-black/40">
           <img src="/images/favicon-emblem.png" alt="JIMUR" className="h-full w-full object-contain" />
         </div>
         <div className="flex h-11 min-w-0 flex-1 items-center justify-center rounded-xl bg-white px-2 py-1 shadow-lg shadow-black/20">
           <img src="/images/logo-jimur.svg" alt="JIMUR CONECT" className="h-full w-full object-contain" />
         </div>
         <div className="min-w-0">
           <div className="truncate text-[15px] font-bold tracking-tight text-white">JIMUR <span className="text-[#f2c94c]">CONECT</span></div>
           <div className="text-[9px] font-semibold uppercase tracking-[0.24em] text-emerald-200/45">Intranet oficial</div>
         </div>
        {mobile && (
          <button onClick={() => setOpen(false)} className="ml-auto rounded-lg p-2 text-emerald-100/60 hover:bg-white/10 hover:text-white" aria-label="Fechar menu"><X size={18} /></button>
        )}
      </div>
      {renderNav(mobile)}
      <div className="p-3">
        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.035] p-3">
          <button onClick={() => go('/app/perfil')} className="flex w-full items-center gap-3 text-left">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#f2c94c] to-[#d9ab2f] text-[11px] font-bold text-[#0c1914] ring-1 ring-white/20">{initials}</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[12.5px] font-semibold text-white">{user?.fullName}</span>
              <span className="block truncate text-[10.5px] text-emerald-100/45">{roleLabel}</span>
            </span>
            <ChevronRight size={14} className="text-emerald-100/30" />
          </button>
          <button onClick={() => void logout()} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-white/[0.06] px-3 py-2 text-[11px] font-medium text-emerald-100/50 transition hover:border-white/10 hover:bg-white/[0.06] hover:text-white">
            <LogOut size={13} /> Terminar sessão
          </button>
        </div>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-[var(--bg)] lg:grid lg:grid-cols-[280px_1fr] lg:bg-[#0a1712]">
      <aside className="sticky top-0 hidden h-screen flex-col overflow-hidden bg-[#0a1712] lg:flex">{renderSidebar(false)}</aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <aside className="absolute left-0 top-0 flex h-full w-[290px] flex-col overflow-hidden bg-[#0a1712] rounded-r-[28px] shadow-2xl">{renderSidebar(true)}</aside>
        </div>
      )}
      <div className="min-w-0 bg-[var(--bg)] lg:rounded-tl-[28px] lg:rounded-br-[28px]">
        <header className="sticky top-0 z-30 border-b border-[var(--border)]/80 bg-white/85 backdrop-blur-xl lg:rounded-tl-[28px]">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
            <button onClick={() => setOpen(true)} className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 lg:hidden" aria-label="Abrir menu"><Menu size={20} /></button>
            <div className="hidden min-w-0 items-center gap-2 text-sm sm:flex">
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">Intranet</span>
              <ChevronRight size={13} className="text-slate-300" />
              <span className="truncate font-semibold text-slate-800">{active?.label || 'JIMUR CONECT'}</span>
            </div>
            <div className="truncate text-sm font-semibold text-slate-900 sm:hidden">{active?.short || 'JIMUR CONECT'}</div>
            <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
              <button onClick={() => setSearchOpen(true)} className="group flex h-9 items-center gap-2 rounded-xl border border-[var(--border)] bg-white px-2.5 text-slate-400 shadow-sm transition hover:border-slate-300 hover:text-slate-600 sm:px-3" aria-label="Pesquisar">
                <Search size={15} />
                <span className="hidden text-[12px] font-medium md:inline">Pesquisar</span>
                <kbd className="hidden items-center gap-0.5 rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-semibold text-slate-400 md:flex"><Command size={9} /> K</kbd>
              </button>
              <span className="hidden h-8 w-px bg-slate-200 lg:block" />
              <span className="hidden text-[12px] font-medium capitalize text-slate-500 lg:inline">{todayLabel}</span>
              <NavLink to="/app/notificacoes" className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-800" aria-label="Notificações">
                <Bell size={17} />
                {unread > 0 && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#e5b32a] ring-2 ring-white" />}
              </NavLink>
              <NavLink to="/app/perfil" className="ml-1 flex items-center gap-2.5 rounded-xl py-1 pl-1 pr-2 transition hover:bg-slate-50">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#176b55] to-[#0e4437] text-[11px] font-bold text-white shadow-sm">{initials}</span>
                <span className="hidden text-left lg:block">
                  <span className="block max-w-[150px] truncate text-[12px] font-semibold leading-tight text-slate-800">{user?.fullName}</span>
                  <span className="block text-[10px] leading-tight text-slate-500">{roleLabel}</span>
                </span>
              </NavLink>
            </div>
          </div>
        </header>
        <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto max-w-[1560px]"><Outlet /></div>
        </main>
      </div>

      {searchOpen && (
        <div className="fixed inset-0 z-[60] flex items-start justify-center bg-slate-950/45 p-4 pt-[10vh] backdrop-blur-sm" onMouseDown={() => setSearchOpen(false)}>
          <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-white/20 bg-white shadow-2xl" onMouseDown={(event) => event.stopPropagation()}>
            <div className="flex items-center gap-3 border-b border-slate-100 px-4">
              <Search size={17} className="text-slate-400" />
              <input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Ir para um módulo ou página..." className="h-14 flex-1 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400" />
              <kbd className="rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-semibold text-slate-400">ESC</kbd>
            </div>
            <div className="max-h-[340px] overflow-y-auto p-2">
              {results.length === 0 && <p className="px-3 py-8 text-center text-sm text-slate-500">Sem resultados.</p>}
              {results.map((item) => {
                const Icon = item.icon;
                return (
                  <button key={item.to} onClick={() => go(item.to)} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-slate-50">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-500"><Icon size={16} /></span>
                    <span className="flex-1 truncate text-[13px] font-medium text-slate-700">{item.label}</span>
                    <ChevronRight size={14} className="text-slate-300" />
                  </button>
                );
              })}
            </div>
            <div className="border-t border-slate-100 bg-slate-50/60 px-4 py-2 text-[10.5px] text-slate-400">Navegação rápida JIMUR CONECT</div>
          </div>
        </div>
      )}
    </div>
  );
}
