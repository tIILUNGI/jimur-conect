import { useEffect, useState } from 'react';
import { Users, ClipboardList, CalendarDays, TrendingUp, Wallet, Building2, FileText, ArrowUpRight, Activity } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, CartesianGrid } from 'recharts';
import { api } from '../../lib/api';
import { Card } from '../../components/ui/Card';
import { PageHeader } from '../../components/ui/PageHeader';
import { useAuth } from '../authentication/AuthContext';

const COLORS = ['#1a6b57', '#d97706', '#dc2626', '#2563eb', '#7c3aed'];

export function DashboardPage() {
  const { user } = useAuth();
  const [summary, setSummary] = useState<any>(null);
  const [finance, setFinance] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [s, f] = await Promise.allSettled([api.get('/dashboard/summary'), api.get('/finance/summary')]);
        if (s.status === 'fulfilled') setSummary(s.value.data);
        if (f.status === 'fulfilled') setFinance(f.value.data);
      } finally { setLoading(false); }
    })();
  }, []);

  const kz = (v: number) => new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA', maximumFractionDigits: 0 }).format(v || 0);
  const kpis = [
    { label: 'Membros', value: summary?.members ?? '—', sub: `${summary?.activeMembers ?? '—'} activos`, icon: Users, tint: 'text-emerald-700', bg: 'bg-emerald-50' },
    { label: 'Comissões', value: summary?.committees ?? '—', sub: 'Estrutura organizacional', icon: Building2, tint: 'text-sky-700', bg: 'bg-sky-50' },
    { label: 'Actividades pendentes', value: summary?.activitiesPending ?? '—', sub: `${summary?.activitiesRealized ?? 0} realizadas`, icon: ClipboardList, tint: 'text-amber-700', bg: 'bg-amber-50' },
    { label: 'Reuniões agendadas', value: summary?.meetings ?? '—', sub: 'Secretariado', icon: CalendarDays, tint: 'text-violet-700', bg: 'bg-violet-50' },
  ];

  const activityData = summary ? [
    { name: 'Pendentes', value: summary.activitiesPending || 0 },
    { name: 'Realizadas', value: summary.activitiesRealized || 0 },
    { name: 'Não realizadas', value: summary.activitiesNotRealized || 0 },
  ] : [];
  const financeData = finance ? [
    { name: 'Receitas', valor: Number(finance.totalIncome || 0) },
    { name: 'Despesas', valor: Number(finance.totalExpense || 0) },
    { name: 'Saldo', valor: Number(finance.balance || 0) },
  ] : [];

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0f2a22] via-[#163d32] to-[#1a6b57] p-6 text-white shadow-[var(--shadow-lg)] sm:p-8">
        <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/5 blur-2xl" />
        <div className="absolute -bottom-10 right-20 h-40 w-40 rounded-full bg-emerald-400/10 blur-2xl" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-emerald-100 ring-1 ring-white/15">
              <Activity size={13} /> Painel Executivo
            </div>
            <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">Bem-vindo, {user?.fullName?.split(' ')[0] || ''}</h1>
            <p className="mt-1.5 max-w-2xl text-sm text-white/70">Visão consolidada da operação institucional da JIMUR — membros, actividades, finanças e secretariado.</p>
          </div>
          <div className="flex gap-3">
            <div className="rounded-2xl bg-white/10 px-4 py-3 ring-1 ring-white/10 backdrop-blur">
              <div className="text-[11px] uppercase tracking-wider text-white/50">Saldo</div>
              <div className="mt-0.5 text-lg font-semibold">{finance ? kz(Number(finance.balance)) : '—'}</div>
            </div>
            <div className="rounded-2xl bg-white/10 px-4 py-3 ring-1 ring-white/10 backdrop-blur">
              <div className="text-[11px] uppercase tracking-wider text-white/50">Notificações</div>
              <div className="mt-0.5 text-lg font-semibold">{summary?.notifications ?? '—'}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <Card key={k.label} className="group p-5 hover:shadow-[var(--shadow-md)]">
              <div className="flex items-start justify-between">
                <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${k.bg} ${k.tint}`}><Icon size={20} /></div>
                <ArrowUpRight size={16} className="text-slate-300 transition group-hover:text-slate-500" />
              </div>
              <p className="mt-4 text-3xl font-bold tracking-tight text-slate-900">{loading ? '…' : k.value}</p>
              <p className="mt-1 text-sm font-medium text-slate-700">{k.label}</p>
              <p className="mt-0.5 text-xs text-slate-500">{k.sub}</p>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="p-6 xl:col-span-2">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Execução de actividades</h2>
              <p className="text-sm text-slate-500">Estado consolidado das actividades registadas</p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-500"><TrendingUp size={17} /></div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activityData} barSize={48}>
                <CartesianGrid strokeDasharray="3 3" stroke="#edf2ef" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: 12, border: '1px solid #e5ebe7', boxShadow: '0 8px 24px rgba(15,26,22,0.06)' }} />
                <Bar dataKey="value" name="Actividades" radius={[8, 8, 0, 0]}>
                  {activityData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-base font-semibold text-slate-900">Distribuição</h2>
          <p className="mb-2 text-sm text-slate-500">Actividades por estado</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={activityData} dataKey="value" nameKey="name" innerRadius={60} outerRadius={92} paddingAngle={4} strokeWidth={0}>
                  {activityData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e5ebe7' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2">
            {activityData.map((d, i) => (
              <div key={d.name} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ background: COLORS[i] }} /><span className="text-slate-600">{d.name}</span></div>
                <span className="font-semibold text-slate-900">{d.value}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Resumo financeiro</h2>
              <p className="text-sm text-slate-500">Receitas, despesas e saldo (Kz)</p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-500"><Wallet size={17} /></div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={financeData} barSize={48}>
                <CartesianGrid strokeDasharray="3 3" stroke="#edf2ef" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip formatter={(v: any) => kz(Number(v))} cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: 12, border: '1px solid #e5ebe7' }} />
                <Bar dataKey="valor" name="Valor" fill="#1a6b57" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-base font-semibold text-slate-900">Conta e acesso</h2>
          <p className="text-sm text-slate-500">Informação da sessão actual</p>
          <div className="mt-5 space-y-0 text-sm">
            {[
              ['Nome', user?.fullName],
              ['Email', user?.email],
              ['Perfis', user?.roles.map((r) => r.name).join(', ')],
              ['Saldo financeiro', finance ? kz(Number(finance.balance)) : '—'],
              ['Notificações não lidas', summary?.notifications ?? '—'],
            ].map(([k, v]) => (
              <div key={String(k)} className="flex items-center justify-between border-b border-slate-100 py-3 last:border-0">
                <span className="text-slate-500">{k}</span>
                <span className="font-medium text-slate-900 text-right">{String(v ?? '—')}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex gap-3 rounded-xl bg-slate-50 p-4 text-xs leading-relaxed text-slate-600 ring-1 ring-inset ring-slate-100">
            <FileText size={15} className="mt-0.5 shrink-0 text-slate-400" />
            <span>Dados apresentados com base nos registos reais do sistema. Indicadores M.E.O. oficiais permanecem pendentes de validação do Manual DDJL 2022.</span>
          </div>
        </Card>
      </div>
    </div>
  );
}
