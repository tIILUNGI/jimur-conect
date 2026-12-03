import { useEffect, useState } from 'react';
import { Users, ClipboardList, CalendarDays, AlertCircle, TrendingUp, Wallet, Building2, FileText } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, CartesianGrid, Legend } from 'recharts';
import { api } from '../../lib/api';
import { Card } from '../../components/ui/Card';
import { PageHeader } from '../../components/ui/PageHeader';
import { useAuth } from '../authentication/AuthContext';

const COLORS = ['#1f5c4d', '#d97706', '#dc2626', '#2563eb', '#7c3aed'];

export function DashboardPage() {
  const { user } = useAuth();
  const [summary, setSummary] = useState<any>(null);
  const [finance, setFinance] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [s, f] = await Promise.allSettled([
          api.get('/dashboard/summary'),
          api.get('/finance/summary'),
        ]);
        if (s.status === 'fulfilled') setSummary(s.value.data);
        if (f.status === 'fulfilled') setFinance(f.value.data);
      } finally { setLoading(false); }
    })();
  }, []);

  const kz = (v: number) => new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA', maximumFractionDigits: 0 }).format(v || 0);
  const kpis = [
    { label: 'Membros', value: summary?.members ?? '—', sub: `${summary?.activeMembers ?? '—'} activos`, icon: Users, color: 'bg-emerald-50 text-emerald-700' },
    { label: 'Comissões', value: summary?.committees ?? '—', sub: 'Estrutura organizacional', icon: Building2, color: 'bg-blue-50 text-blue-700' },
    { label: 'Actividades pendentes', value: summary?.activitiesPending ?? '—', sub: `${summary?.activitiesRealized ?? 0} realizadas`, icon: ClipboardList, color: 'bg-amber-50 text-amber-700' },
    { label: 'Reuniões agendadas', value: summary?.meetings ?? '—', sub: 'Secretariado', icon: CalendarDays, color: 'bg-violet-50 text-violet-700' },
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
      <PageHeader
        title={`Bem-vindo, ${user?.fullName?.split(' ')[0] || ''}`}
        subtitle="Painel executivo da JIMUR CONECT — visão consolidada da operação institucional."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <Card key={k.label} className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">{k.label}</p>
                  <p className="mt-2 text-3xl font-semibold text-slate-900">{loading ? '…' : k.value}</p>
                  <p className="mt-1 text-xs text-slate-500">{k.sub}</p>
                </div>
                <div className={`rounded-xl p-3 ${k.color}`}><Icon size={20} /></div>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="p-5 xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Execução de actividades</h2>
              <p className="text-sm text-slate-500">Estado consolidado das actividades registadas</p>
            </div>
            <TrendingUp size={18} className="text-slate-400" />
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activityData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="value" name="Actividades" radius={[6, 6, 0, 0]}>
                  {activityData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="text-base font-semibold text-slate-900">Distribuição</h2>
          <p className="text-sm text-slate-500 mb-2">Actividades por estado</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={activityData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={3}>
                  {activityData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Resumo financeiro</h2>
              <p className="text-sm text-slate-500">Receitas, despesas e saldo (Kz)</p>
            </div>
            <Wallet size={18} className="text-slate-400" />
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={financeData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v: any) => kz(Number(v))} />
                <Bar dataKey="valor" name="Valor" fill="#1f5c4d" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="text-base font-semibold text-slate-900">Estado da conta e acesso</h2>
          <div className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between border-b border-slate-100 py-2"><span className="text-slate-500">Nome</span><span className="font-medium text-slate-900">{user?.fullName}</span></div>
            <div className="flex justify-between border-b border-slate-100 py-2"><span className="text-slate-500">Email</span><span className="font-medium text-slate-900">{user?.email}</span></div>
            <div className="flex justify-between border-b border-slate-100 py-2"><span className="text-slate-500">Perfis</span><span className="font-medium text-slate-900 text-right">{user?.roles.map((r) => r.name).join(', ')}</span></div>
            <div className="flex justify-between border-b border-slate-100 py-2"><span className="text-slate-500">Saldo financeiro</span><span className="font-medium text-slate-900">{finance ? kz(Number(finance.balance)) : '—'}</span></div>
            <div className="flex justify-between py-2"><span className="text-slate-500">Notificações não lidas</span><span className="font-medium text-slate-900">{summary?.notifications ?? '—'}</span></div>
          </div>
          <div className="mt-4 rounded-lg bg-slate-50 p-3 text-xs text-slate-600 flex gap-2"><FileText size={14} className="mt-0.5 shrink-0" /><span>Dados apresentados com base nos registos reais do sistema. Indicadores M.E.O. oficiais permanecem pendentes de validação do Manual DDJL 2022.</span></div>
        </Card>
      </div>
    </div>
  );
}
