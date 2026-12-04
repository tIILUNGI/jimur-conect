import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users, UserCheck, ClipboardList, CheckCircle2, XCircle, Clock3, Wallet,
  CalendarDays, ArrowRight, AlertTriangle, FileText, ShieldCheck, Building2, Activity as ActivityIcon,
  CircleDot, Sparkles,
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell,
  AreaChart, Area, CartesianGrid,
} from 'recharts';
import { api } from '../../lib/api';
import { useAuth } from '../authentication/AuthContext';
import { StatCard } from '../../components/ui/StatCard';
import { Panel } from '../../components/ui/Panel';
import { EmptyState } from '../../components/ui/EmptyState';
import { Badge } from '../../components/ui/Badge';
import { ViceDirectorDashboardPage } from './ViceDirectorDashboardPage';
import { TreasurerDashboardPage } from './TreasurerDashboardPage';
import { SecretaryDashboardPage } from './SecretaryDashboardPage';

type Period = 'month' | 'quarter' | 'semester' | 'year';

const PERIODS: Array<{ key: Period; label: string }> = [
  { key: 'month', label: 'Mês' },
  { key: 'quarter', label: 'Trimestre' },
  { key: 'semester', label: 'Semestre' },
  { key: 'year', label: 'Ano' },
];

const MEMBER_COLORS: Record<string, string> = {
  ACTIVE: '#1a6b57',
  INACTIVE: '#d97706',
  TRANSFERRED: '#2563eb',
  DECEASED: '#64748b',
  OTHER: '#a855f7',
};

const STATUS_LABEL: Record<string, string> = {
  ACTIVE: 'Activos',
  INACTIVE: 'Inactivos',
  TRANSFERRED: 'Transferidos',
  DECEASED: 'Falecidos',
  OTHER: 'Outros',
};

function startOfPeriod(period: Period) {
  const now = new Date();
  if (period === 'month') return new Date(now.getFullYear(), now.getMonth(), 1);
  if (period === 'quarter') return new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3, 1);
  if (period === 'semester') return new Date(now.getFullYear(), now.getMonth() < 6 ? 0 : 6, 1);
  return new Date(now.getFullYear(), 0, 1);
}

function ProgressRing({ value }: { value: number }) {
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(Math.max(value, 0), 100) / 100) * circumference;
  return (
    <div className="relative flex h-[88px] w-[88px] items-center justify-center">
      <svg className="h-full w-full -rotate-90" viewBox="0 0 88 88">
        <circle cx="44" cy="44" r={radius} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="7" />
        <circle
          cx="44" cy="44" r={radius} fill="none" stroke="#f2c94c" strokeWidth="7" strokeLinecap="round"
          strokeDasharray={circumference} strokeDashoffset={offset} className="transition-all duration-700"
        />
      </svg>
      <span className="absolute text-[17px] font-bold text-white">{Math.round(value)}%</span>
    </div>
  );
}

export function DashboardPage() {
  const { user } = useAuth();
  const roleCodes = (user?.roles || []).map((r: any) => r.code);
  if (roleCodes.includes('VICE_DIRECTOR')) return <ViceDirectorDashboardPage />;
  if (roleCodes.includes('SECRETARIO_EXECUTIVO')) return <SecretaryDashboardPage />;
  if (roleCodes.includes('TESOUREIRO')) return <TreasurerDashboardPage />;
  return <DirectorDashboardPage />;
}

function DirectorDashboardPage() {
  const { user } = useAuth();
  const [period, setPeriod] = useState<Period>('year');
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>({
    summary: null, members: [], activities: [], meetings: [], reports: [], committees: [], users: [],
    finance: null, transactions: [], audit: [],
  });

  useEffect(() => {
    let live = true;
    (async () => {
      const requests = [
        api.get('/dashboard/summary'),
        api.get('/members'),
        api.get('/activities'),
        api.get('/meetings'),
        api.get('/reports'),
        api.get('/committees'),
        api.get('/users'),
        api.get('/finance/summary'),
        api.get('/finance/transactions'),
        api.get('/audit', { params: { limit: 8 } }),
      ];
      const settled = await Promise.allSettled(requests);
      const value = (index: number, fallback: any) => settled[index].status === 'fulfilled' ? (settled[index] as PromiseFulfilledResult<any>).value.data : fallback;
      if (!live) return;
      setData({
        summary: value(0, null),
        members: value(1, []),
        activities: value(2, []),
        meetings: value(3, []),
        reports: value(4, []),
        committees: value(5, []),
        users: value(6, []),
        finance: value(7, null),
        transactions: value(8, []),
        audit: value(9, []),
      });
      setLoading(false);
    })();
    return () => { live = false; };
  }, []);

  const now = useMemo(() => new Date(), []);
  const periodStart = startOfPeriod(period);
  const currency = (value: number) => new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA', maximumFractionDigits: 0 }).format(value || 0);

  const members: any[] = Array.isArray(data.members) ? data.members : [];
  const activities: any[] = Array.isArray(data.activities) ? data.activities : [];
  const meetings: any[] = Array.isArray(data.meetings) ? data.meetings : [];
  const reports: any[] = Array.isArray(data.reports) ? data.reports : [];
  const committees: any[] = Array.isArray(data.committees) ? data.committees : [];
  const users: any[] = Array.isArray(data.users) ? data.users : [];
  const transactions: any[] = useMemo(() => Array.isArray(data.transactions) ? data.transactions : [], [data.transactions]);
  const audit: any[] = Array.isArray(data.audit) ? data.audit : [];

  const inPeriod = (value?: string | null) => !value || new Date(value) >= periodStart;
  const periodActivities = activities.filter((item: any) => inPeriod(item.plannedDate || item.createdAt));
  const periodMeetings = meetings.filter((item: any) => inPeriod(item.date));
  const periodTransactions = transactions.filter((item: any) => inPeriod(item.date));

  const realized = periodActivities.filter((item: any) => item.executionStatus === 'REALIZED').length;
  const notRealized = periodActivities.filter((item: any) => item.executionStatus === 'NOT_REALIZED').length;
  const pending = periodActivities.filter((item: any) => item.executionStatus === 'PENDING').length;
  const execution = periodActivities.length ? Math.round((realized / periodActivities.length) * 100) : 0;

  const income = periodTransactions.filter((item: any) => item.type === 'INCOME').reduce((sum: number, item: any) => sum + Number(item.amount || 0), 0);
  const expense = periodTransactions.filter((item: any) => item.type === 'EXPENSE').reduce((sum: number, item: any) => sum + Number(item.amount || 0), 0);
  const balance = income - expense;

  const memberStatusData = Object.entries(
    members.reduce<Record<string, number>>((acc, member: any) => {
      const key = member.status || 'OTHER';
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {}),
  ).map(([status, value]) => ({ name: STATUS_LABEL[status] || status, value, fill: MEMBER_COLORS[status] || '#94a3b8' }));

  const activityStatusData = [
    { name: 'Realizadas', value: realized, fill: '#1a6b57' },
    { name: 'Pendentes', value: pending, fill: '#d97706' },
    { name: 'Não realizadas', value: notRealized, fill: '#dc2626' },
  ];

  const financeData = useMemo(() => {
    const months: Array<{ key: string; label: string; receitas: number; despesas: number }> = [];
    for (let index = 5; index >= 0; index -= 1) {
      const date = new Date(now.getFullYear(), now.getMonth() - index, 1);
      months.push({
        key: `${date.getFullYear()}-${date.getMonth()}`,
        label: date.toLocaleDateString('pt-AO', { month: 'short' }).replace('.', ''),
        receitas: 0,
        despesas: 0,
      });
    }
    transactions.forEach((item: any) => {
      const date = new Date(item.date);
      const key = `${date.getFullYear()}-${date.getMonth()}`;
      const bucket = months.find((month) => month.key === key);
      if (!bucket) return;
      if (item.type === 'INCOME') bucket.receitas += Number(item.amount || 0);
      if (item.type === 'EXPENSE') bucket.despesas += Number(item.amount || 0);
    });
    return months;
  }, [now, transactions]);

  const committeeStats = committees
    .map((committee: any) => {
      const items = periodActivities.filter((activity: any) => activity.committeeId === committee.id);
      const done = items.filter((activity: any) => activity.executionStatus === 'REALIZED').length;
      return { ...committee, total: items.length, done, progress: items.length ? Math.round((done / items.length) * 100) : 0 };
    })
    .sort((a: any, b: any) => b.total - a.total);

  const upcoming = [
    ...periodActivities
      .filter((item: any) => item.plannedDate && new Date(item.plannedDate) >= now)
      .map((item: any) => ({ id: item.id, title: item.title, date: item.plannedDate, kind: 'Actividade', committee: item.committee?.name, icon: ClipboardList })),
    ...periodMeetings
      .filter((item: any) => new Date(item.date) >= now)
      .map((item: any) => ({ id: item.id, title: item.title, date: item.date, kind: 'Reunião', committee: item.location, icon: CalendarDays })),
  ].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()).slice(0, 5);

  const pendingReviews = activities.filter((item: any) => item.reviewStatus === 'SUBMITTED');
  const pendingReports = reports.filter((item: any) => !['APPROVED', 'VALIDATED'].includes(String(item.status || '').toUpperCase()));
  const pendingAccounts = users.filter((item: any) => item.status === 'PENDING_PASSWORD_CHANGE');
  const attentionCount = pendingReviews.length + pendingReports.length + pendingAccounts.length;

  const totalMembers = data.summary?.members ?? members.length;
  const activeMembers = data.summary?.activeMembers ?? members.filter((item: any) => item.status === 'ACTIVE').length;
  const inactiveMembers = members.filter((item: any) => item.status === 'INACTIVE').length;
  const transferredMembers = members.filter((item: any) => item.status === 'TRANSFERRED').length;

  const greeting = now.getHours() < 12 ? 'Bom dia' : now.getHours() < 19 ? 'Boa tarde' : 'Boa noite';
  const firstName = user?.fullName?.split(' ').filter(Boolean)[0] || '';
  const isEmptyOrganisation = totalMembers === 0 && activities.length === 0 && committees.length === 0;

  const quickLinks = [
    { to: '/app/membros', label: 'Membros', detail: 'Cadastro e fichas', icon: Users },
    { to: '/app/actividades', label: 'Actividades', detail: 'Programação e execução', icon: ClipboardList },
    { to: '/app/reunioes', label: 'Reuniões', detail: 'Agenda e actas', icon: FileText },
    { to: '/app/tesouraria', label: 'Finanças', detail: 'Receitas e despesas', icon: Wallet },
    { to: '/app/relatorios', label: 'Relatórios', detail: 'Documentos institucionais', icon: FileText },
    { to: '/app/utilizadores', label: 'Contas', detail: 'Perfis e permissões', icon: ShieldCheck },
  ];

  return (
    <div className="space-y-6">
      {/* Command hero */}
      <section className="relative overflow-hidden rounded-3xl bg-[#0b1f18] p-6 text-white shadow-[0_24px_60px_-24px_rgba(7,32,24,0.6)] sm:p-8">
        <div className="pointer-events-none absolute -right-24 -top-28 h-80 w-80 rounded-full bg-[#176b55]/50 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-1/3 h-64 w-64 rounded-full bg-[#f2c94c]/10 blur-3xl" />
        <div className="pointer-events-none absolute inset-0 opacity-[0.18]" style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.5) 0.6px, transparent 0.6px)', backgroundSize: '18px 18px' }} />

        <div className="relative flex flex-col gap-7 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3 py-1 text-[11px] font-semibold text-[#f2c94c]">
              <Sparkles size={12} /> Painel do Director Geral
            </div>
            <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-[38px]">
              {greeting}{firstName ? `, ${firstName}` : ''}.
            </h1>
            <p className="mt-2 max-w-xl text-[13.5px] leading-relaxed text-emerald-50/65">
              Resumo institucional da JIMUR com base nos registos do sistema: membros, actividades, finanças e relatórios.
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              {PERIODS.map((item) => (
                <button
                  key={item.key}
                  onClick={() => setPeriod(item.key)}
                  className={`rounded-lg px-3 py-1.5 text-[11.5px] font-semibold transition ${
                    period === item.key
                      ? 'bg-[#f2c94c] text-[#0b1f18] shadow-sm'
                      : 'border border-white/12 bg-white/[0.04] text-emerald-50/65 hover:bg-white/[0.09] hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              ))}
              <span className="ml-1 self-center text-[11px] text-emerald-50/40">
                {periodStart.toLocaleDateString('pt-AO', { day: '2-digit', month: '2-digit', year: 'numeric' })} — {new Date().toLocaleDateString('pt-AO', { day: '2-digit', month: '2-digit', year: 'numeric' })}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-5 rounded-2xl border border-white/10 bg-white/[0.05] p-4 backdrop-blur-sm">
            <ProgressRing value={execution} />
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-50/45">Execução no período</p>
              <p className="mt-1 text-lg font-semibold text-white">{realized} de {periodActivities.length || 0}</p>
              <p className="text-[11px] text-emerald-50/50">actividades realizadas</p>
              <div className="mt-2 flex items-center gap-1.5 text-[10.5px] text-emerald-50/45">
                <CircleDot size={10} className="text-[#f2c94c]" /> {PERIODS.find((p) => p.key === period)?.label || 'Período'}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* KPIs */}
      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard to="/app/membros" label="Membros registados" value={totalMembers} hint={`${activeMembers} activos · ${inactiveMembers} inactivos`} icon={Users} tone="emerald" loading={loading} />
        <StatCard to="/app/actividades" label="Actividades programadas" value={periodActivities.length} hint={`${periodMeetings.length} reuniões no período`} icon={ClipboardList} tone="sky" loading={loading} />
        <StatCard to="/app/actividades" label="Actividades realizadas" value={realized} hint={`${execution}% de execução no período`} icon={CheckCircle2} tone="amber" loading={loading} />
        <StatCard to="/app/tesouraria" label="Saldo do período" value={currency(balance)} hint={`${currency(income)} receitas · ${currency(expense)} despesas`} icon={Wallet} tone="violet" loading={loading} />
      </div>

      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard to="/app/actividades" label="Pendentes" value={pending} hint="Actividades por executar" icon={Clock3} tone="amber" loading={loading} />
        <StatCard to="/app/actividades" label="Não realizadas" value={notRealized} hint="Com justificação obrigatória" icon={XCircle} tone="rose" loading={loading} />
        <StatCard to="/app/membros" label="Transferidos" value={transferredMembers} hint={`${inactiveMembers} membros inactivos`} icon={UserCheck} tone="slate" loading={loading} />
        <StatCard to="/app/decisoes" label="Requer atenção" value={attentionCount} hint="Revisões, relatórios e contas" icon={AlertTriangle} tone="rose" loading={loading} />
      </div>

      {/* Charts row */}
      <div className="grid gap-4 xl:grid-cols-3">
        <Panel title="Execução de actividades" subtitle="Estado consolidado no período" className="xl:col-span-1">
          {periodActivities.length === 0 ? (
            <EmptyState icon={ClipboardList} title="Sem actividades no período" description="Crie a programação anual ou seleccione outro período." compact />
          ) : (
            <div className="space-y-4">
              <div className="h-[190px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={activityStatusData} barSize={36}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#eef2ef" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} width={22} />
                    <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: 12, border: '1px solid #e5ebe7', fontSize: 12 }} />
                    <Bar dataKey="value" radius={[7, 7, 0, 0]}>
                      {activityStatusData.map((entry) => <Cell key={entry.name} fill={entry.fill} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {activityStatusData.map((item) => (
                  <div key={item.name} className="rounded-xl bg-slate-50 px-2.5 py-2 text-center">
                    <span className="mx-auto mb-1 block h-1.5 w-1.5 rounded-full" style={{ background: item.fill }} />
                    <span className="block text-lg font-bold leading-none text-slate-800">{item.value}</span>
                    <span className="mt-1 block text-[10px] text-slate-500">{item.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Panel>

        <Panel title="Composição de membros" subtitle="Situação eclesiástica actual">
          {members.length === 0 ? (
            <EmptyState icon={Users} title="Ainda sem membros" description="O cadastro de membros alimenta automaticamente estes indicadores." compact />
          ) : (
            <>
              <div className="h-[190px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={memberStatusData} dataKey="value" nameKey="name" innerRadius={52} outerRadius={78} paddingAngle={3} strokeWidth={0}>
                      {memberStatusData.map((entry) => <Cell key={entry.name} fill={entry.fill} />)}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e5ebe7', fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-1.5">
                {memberStatusData.map((item) => (
                  <div key={item.name} className="flex items-center justify-between text-[12px]">
                    <span className="flex items-center gap-2 text-slate-600"><span className="h-2 w-2 rounded-full" style={{ background: item.fill }} />{item.name}</span>
                    <span className="font-semibold text-slate-800">{item.value}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </Panel>

        <Panel title="Situação financeira" subtitle="Evolução dos últimos 6 meses">
          {transactions.length === 0 ? (
            <EmptyState icon={Wallet} title="Sem movimentos financeiros" description="A Tesouraria registará receitas e despesas neste módulo." compact />
          ) : (
            <>
              <div className="h-[190px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={financeData}>
                    <defs>
                      <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#1a6b57" stopOpacity={0.35} />
                        <stop offset="100%" stopColor="#1a6b57" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#d97706" stopOpacity={0.3} />
                        <stop offset="100%" stopColor="#d97706" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#eef2ef" vertical={false} />
                    <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                    <YAxis hide />
                    <Tooltip formatter={(value: any) => currency(Number(value))} contentStyle={{ borderRadius: 12, border: '1px solid #e5ebe7', fontSize: 12 }} />
                    <Area type="monotone" dataKey="receitas" stroke="#1a6b57" strokeWidth={2} fill="url(#incomeGradient)" name="Receitas" />
                    <Area type="monotone" dataKey="despesas" stroke="#d97706" strokeWidth={2} fill="url(#expenseGradient)" name="Despesas" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-xl bg-emerald-50/70 px-3 py-2">
                  <span className="text-[10px] font-semibold uppercase tracking-wide text-emerald-700/60">Receitas</span>
                  <p className="mt-0.5 text-[13px] font-bold text-emerald-800">{currency(income)}</p>
                </div>
                <div className="rounded-xl bg-amber-50/70 px-3 py-2">
                  <span className="text-[10px] font-semibold uppercase tracking-wide text-amber-700/60">Despesas</span>
                  <p className="mt-0.5 text-[13px] font-bold text-amber-800">{currency(expense)}</p>
                </div>
              </div>
            </>
          )}
        </Panel>
      </div>

      {/* Agenda + attention */}
      <div className="grid gap-4 xl:grid-cols-3">
        <Panel title="Agenda institucional" subtitle="Próximas reuniões e actividades" className="xl:col-span-2" action={<Link to="/app/calendario" className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[var(--primary)] hover:underline">Ver calendário <ArrowRight size={13} /></Link>}>
          {upcoming.length === 0 ? (
            <EmptyState icon={CalendarDays} title="Agenda livre" description="Sem reuniões ou actividades agendadas para os próximos dias." compact />
          ) : (
            <div className="space-y-1">
              {upcoming.map((item: any) => {
                const Icon = item.icon;
                return (
                  <div key={`${item.kind}-${item.id}`} className="flex items-center gap-3 rounded-xl px-2 py-2.5 transition hover:bg-slate-50">
                    <div className="flex w-11 shrink-0 flex-col items-center rounded-lg border border-slate-100 bg-white py-1">
                      <span className="text-[9px] font-bold uppercase text-slate-400">{new Date(item.date).toLocaleDateString('pt-AO', { month: 'short' }).replace('.', '')}</span>
                      <span className="text-[15px] font-bold leading-none text-slate-800">{new Date(item.date).getDate()}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-semibold text-slate-800">{item.title}</p>
                      <p className="truncate text-[11px] text-slate-500">{item.kind}{item.committee ? ` · ${item.committee}` : ''}</p>
                    </div>
                    <span className="hidden shrink-0 items-center gap-1 rounded-lg bg-slate-50 px-2 py-1 text-[10.5px] font-medium text-slate-500 sm:flex">
                      <Icon size={11} /> {new Date(item.date).toLocaleTimeString('pt-AO', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </Panel>

        <Panel title="Requer a sua atenção" subtitle="Matérias para acompanhamento" action={<Link to="/app/decisoes" className="text-[11.5px] font-semibold text-[var(--primary)] hover:underline">Abrir</Link>}>
          {attentionCount === 0 ? (
            <EmptyState icon={ShieldCheck} title="Tudo em ordem" description="Não existem revisões, relatórios ou contas pendentes." compact />
          ) : (
            <div className="space-y-2">
              {[
                { label: 'Actividades por validar', value: pendingReviews.length, to: '/app/decisoes', tone: 'amber' as const, icon: ClipboardList },
                { label: 'Relatórios por apreciar', value: pendingReports.length, to: '/app/relatorios', tone: 'blue' as const, icon: FileText },
                { label: 'Contas com senha pendente', value: pendingAccounts.length, to: '/app/utilizadores', tone: 'red' as const, icon: ShieldCheck },
              ].filter((item) => item.value > 0).map((item) => {
                const Icon = item.icon;
                return (
                  <Link key={item.label} to={item.to} className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/50 px-3 py-2.5 transition hover:border-slate-200 hover:bg-white">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-slate-500 shadow-sm"><Icon size={15} /></span>
                    <span className="flex-1 text-[12px] font-medium text-slate-700">{item.label}</span>
                    <Badge tone={item.tone}>{item.value}</Badge>
                  </Link>
                );
              })}
            </div>
          )}
        </Panel>
      </div>

      {/* Committees + audit */}
      <div className="grid gap-4 xl:grid-cols-3">
        <Panel title="Secretarias e comissões" subtitle="Execução da programação por órgão" className="xl:col-span-2" action={<Link to="/app/secretarias" className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[var(--primary)] hover:underline">Ver todas <ArrowRight size={13} /></Link>}>
          {committeeStats.length === 0 ? (
            <EmptyState icon={Building2} title="Estrutura por configurar" description="Crie as secretarias e comissões para acompanhar a execução." compact />
          ) : (
            <div className="space-y-3">
              {committeeStats.slice(0, 6).map((committee: any) => (
                <div key={committee.id} className="flex items-center gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700"><Building2 size={15} /></span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-3">
                      <span className="truncate text-[12.5px] font-medium text-slate-700">{committee.name}</span>
                      <span className="shrink-0 text-[11px] text-slate-400">{committee.done}/{committee.total}</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-gradient-to-r from-[#176b55] to-[#2e9a7c] transition-all duration-700" style={{ width: `${committee.progress}%` }} />
                    </div>
                  </div>
                  <span className="w-9 shrink-0 text-right text-[11px] font-semibold text-slate-500">{committee.progress}%</span>
                </div>
              ))}
            </div>
          )}
        </Panel>

        <Panel title="Auditoria recente" subtitle="Últimas operações registadas" action={<Link to="/app/auditoria" className="text-[11.5px] font-semibold text-[var(--primary)] hover:underline">Histórico</Link>}>
          {audit.length === 0 ? (
            <EmptyState icon={ActivityIcon} title="Sem registos" description="As operações administrativas aparecerão aqui." compact />
          ) : (
            <div className="space-y-2.5">
              {audit.slice(0, 5).map((log: any) => (
                <div key={log.id} className="flex items-start gap-2.5">
                  <span className={`mt-1 h-1.5 w-1.5 shrink-0 rounded-full ${log.outcome === 'FAILURE' ? 'bg-red-500' : 'bg-emerald-500'}`} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11.5px] font-medium text-slate-700">{log.action.replaceAll('_', ' ').toLowerCase()}</p>
                    <p className="truncate text-[10.5px] text-slate-400">{log.actorUser?.fullName || 'Sistema'} · {new Date(log.createdAt).toLocaleString('pt-AO', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Panel>
      </div>

      {/* Quick access / onboarding */}
      {isEmptyOrganisation ? (
        <Panel title="Primeiros passos na JIMUR CONECT" subtitle="Prepare a base institucional para uma gestão completa">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[
              { to: '/app/organizacao', title: 'Configurar estrutura', text: 'Corpo executivo, secretarias e mandatos.', icon: Building2 },
              { to: '/app/membros', title: 'Registar membros', text: 'Cadastro, classes e situação eclesiástica.', icon: Users },
              { to: '/app/actividades', title: 'Programar actividades', text: 'Plano anual, responsáveis e execução.', icon: ClipboardList },
              { to: '/app/utilizadores', title: 'Criar contas', text: 'Perfis de acesso para cada responsável.', icon: ShieldCheck },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.to} to={item.to} className="group rounded-2xl border border-slate-100 bg-slate-50/60 p-4 transition hover:-translate-y-0.5 hover:border-emerald-200 hover:bg-white hover:shadow-md">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[var(--primary)] shadow-sm ring-1 ring-slate-100"><Icon size={17} /></span>
                  <p className="mt-3 text-[13px] font-semibold text-slate-800">{item.title}</p>
                  <p className="mt-0.5 text-[11.5px] leading-relaxed text-slate-500">{item.text}</p>
                  <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--primary)] opacity-0 transition group-hover:opacity-100">Começar <ArrowRight size={12} /></span>
                </Link>
              );
            })}
          </div>
        </Panel>
      ) : (
        <Panel title="Acesso rápido" subtitle="Módulos de trabalho">
          <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-6">
            {quickLinks.map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.to} to={item.to} className="group flex flex-col rounded-xl border border-slate-100 bg-slate-50/50 p-3.5 transition hover:-translate-y-0.5 hover:border-emerald-200 hover:bg-white hover:shadow-sm">
                  <Icon size={16} className="text-[var(--primary)]" />
                  <span className="mt-2 text-[12px] font-semibold text-slate-800">{item.label}</span>
                  <span className="mt-0.5 text-[10.5px] leading-tight text-slate-500">{item.detail}</span>
                </Link>
              );
            })}
          </div>
        </Panel>
      )}

       <p className="pb-2 text-center text-[10.5px] text-slate-400">
         JIMUR CONECT · Os indicadores de membros seguem o rol e os campos do M.E.O.; consulte o mapa estatístico para a leitura oficial.
       </p>
    </div>
  );
}
