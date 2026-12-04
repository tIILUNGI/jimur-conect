import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Wallet, TrendingUp, TrendingDown, Scale, Receipt, AlertTriangle, Clock3,
  FileCheck2, PiggyBank, ArrowRight, CircleDollarSign, Landmark, FileText,
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, BarChart, Bar, Cell } from 'recharts';
import { api } from '../../lib/api';
import { useAuth } from '../authentication/AuthContext';
import { StatCard } from '../../components/ui/StatCard';
import { Panel } from '../../components/ui/Panel';
import { EmptyState } from '../../components/ui/EmptyState';
import { Badge } from '../../components/ui/Badge';
import { kz, formatDate, percent } from '../../lib/format';

export function TreasurerDashboardPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<{ summary: any; transactions: any[]; budgets: any[]; reports: any[] }>({
    summary: null, transactions: [], budgets: [], reports: [],
  });

  useEffect(() => {
    let live = true;
    Promise.allSettled([
      api.get('/finance/summary'),
      api.get('/finance/transactions'),
      api.get('/finance/budgets'),
      api.get('/reports'),
    ]).then(([s, t, b, r]) => {
      if (!live) return;
      setData({
        summary: s.status === 'fulfilled' ? s.value.data : null,
        transactions: t.status === 'fulfilled' && Array.isArray(t.value.data) ? t.value.data : [],
        budgets: b.status === 'fulfilled' && Array.isArray(b.value.data) ? b.value.data : [],
        reports: r.status === 'fulfilled' && Array.isArray(r.value.data) ? r.value.data : [],
      });
      setLoading(false);
    });
    return () => { live = false; };
  }, []);

  const income = Number(data.summary?.totalIncome || 0);
  const expense = Number(data.summary?.totalExpense || 0);
  const balance = Number(data.summary?.balance ?? income - expense);
  const recent = [...data.transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 6);

  const currentYear = new Date().getFullYear();
  const activeBudget = data.budgets.find((b) => b.year === currentYear) || data.budgets[0] || null;
  const budgetItems = activeBudget?.items || [];
  const plannedIncome = budgetItems.filter((i: any) => i.type === 'INCOME').reduce((s: number, i: any) => s + Number(i.plannedAmount || 0), 0);
  const plannedExpense = budgetItems.filter((i: any) => i.type === 'EXPENSE').reduce((s: number, i: any) => s + Number(i.plannedAmount || 0), 0);
  const execution = percent(expense, plannedExpense);

  const chartData = useMemo(() => {
    const months: Array<{ label: string; key: string; receitas: number; despesas: number }> = [];
    for (let i = 5; i >= 0; i -= 1) {
      const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - i);
      months.push({ key: `${d.getFullYear()}-${d.getMonth()}`, label: d.toLocaleDateString('pt-AO', { month: 'short' }).replace('.', ''), receitas: 0, despesas: 0 });
    }
    data.transactions.forEach((t) => {
      const d = new Date(t.date);
      const bucket = months.find((m) => m.key === `${d.getFullYear()}-${d.getMonth()}`);
      if (!bucket) return;
      if (t.type === 'INCOME') bucket.receitas += Number(t.amount || 0);
      if (t.type === 'EXPENSE') bucket.despesas += Number(t.amount || 0);
    });
    return months;
  }, [data.transactions]);

  const quarter = Math.floor(new Date().getMonth() / 3) + 1;
  const accountabilityDue = [3, 6, 9, 12].includes(new Date().getMonth() + 1);

  const firstName = user?.fullName?.split(' ')[0] || 'Tesoureira';
  const greeting = (() => { const h = new Date().getHours(); if (h < 12) return 'Bom dia'; if (h < 18) return 'Boa tarde'; return 'Boa noite'; })();

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl border border-[#123e32]/20 bg-gradient-to-br from-[#0a1712] via-[#123e32] to-[#176b55] p-6 text-white shadow-[0_24px_60px_rgba(10,23,18,0.22)] sm:p-7">
        <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-[#f2c94c]/15 blur-3xl" />
        <div className="relative flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#f2c94c]">
              <Wallet size={12} /> Tesouraria · JIMUR
            </p>
            <h1 className="mt-4 text-2xl font-bold tracking-tight sm:text-[32px]">{greeting}, {firstName}.</h1>
            <p className="mt-2 max-w-2xl text-[13.5px] leading-relaxed text-white/75">
              Controlo das receitas, despesas, quotas, orçamento e prestação de contas — com transparência e rastreabilidade.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/50">Saldo</p>
              <p className="mt-1 text-lg font-bold text-[#f2c94c]">{kz(balance)}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/50">Execução</p>
              <p className="mt-1 text-lg font-bold text-white">{execution}%</p>
            </div>
            <div className="col-span-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 sm:col-span-1">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/50">Trimestre</p>
              <p className="mt-1 text-lg font-bold text-white">{quarter}º</p>
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Receitas arrecadadas" value={kz(income)} hint="Total registado" icon={TrendingUp} tone="emerald" loading={loading} />
        <StatCard label="Despesas realizadas" value={kz(expense)} hint="Total registado" icon={TrendingDown} tone="rose" loading={loading} />
        <StatCard label="Saldo disponível" value={kz(balance)} hint={balance >= 0 ? 'Situação positiva' : 'Atenção ao saldo'} icon={Scale} tone="sky" loading={loading} />
        <StatCard label="Execução orçamental" value={`${execution}%`} hint={activeBudget ? `${activeBudget.year} · ${activeBudget.period || 'Anual'}` : 'Sem orçamento'} icon={PiggyBank} tone="violet" loading={loading} />
      </div>

      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Receitas previstas" value={kz(plannedIncome)} hint="Orçamento activo" icon={CircleDollarSign} tone="emerald" loading={loading} />
        <StatCard label="Despesas previstas" value={kz(plannedExpense)} hint="Orçamento activo" icon={Receipt} tone="amber" loading={loading} />
        <StatCard label="Movimentos registados" value={data.transactions.length} hint="Entradas e saídas" icon={FileCheck2} tone="sky" loading={loading} />
        <StatCard label="Prestação de contas" value={accountabilityDue ? 'Em prazo' : 'Acompanhar'} hint={`${quarter}º trimestre`} icon={Clock3} tone={accountabilityDue ? 'amber' : 'slate'} loading={loading} />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Panel title="Fluxo financeiro" subtitle="Últimos 6 meses" className="xl:col-span-2">
          {data.transactions.length === 0 ? (
            <EmptyState icon={Wallet} title="Sem movimentos" description="Os movimentos registados pela Tesouraria aparecerão neste gráfico." compact />
          ) : (
            <div className="h-[230px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="ti" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#1a6b57" stopOpacity={0.3} /><stop offset="100%" stopColor="#1a6b57" stopOpacity={0} /></linearGradient>
                    <linearGradient id="te" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#d97706" stopOpacity={0.25} /><stop offset="100%" stopColor="#d97706" stopOpacity={0} /></linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#eef2ef" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis hide />
                  <Tooltip formatter={(v: any) => kz(Number(v))} contentStyle={{ borderRadius: 12, border: '1px solid #e5ebe7', fontSize: 12 }} />
                  <Area type="monotone" dataKey="receitas" name="Receitas" stroke="#1a6b57" strokeWidth={2} fill="url(#ti)" />
                  <Area type="monotone" dataKey="despesas" name="Despesas" stroke="#d97706" strokeWidth={2} fill="url(#te)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </Panel>

        <Panel title="Últimos movimentos" subtitle="Registos recentes" action={<Link to="/app/tesouraria" className="text-[11px] font-semibold text-[var(--primary)] hover:underline">Ver todos</Link>}>
          {recent.length === 0 ? (
            <EmptyState icon={Receipt} title="Sem movimentos" description="As receitas e despesas registadas aparecerão aqui." compact />
          ) : (
            <div className="space-y-2.5">
              {recent.map((t) => (
                <div key={t.id} className="flex items-center gap-2.5">
                  <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${t.type === 'INCOME' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                    {t.type === 'INCOME' ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11.5px] font-medium text-slate-700">{t.description}</p>
                    <p className="text-[10px] text-slate-400">{formatDate(t.date)}</p>
                  </div>
                  <span className={`shrink-0 text-[11px] font-semibold ${t.type === 'INCOME' ? 'text-emerald-700' : 'text-red-600'}`}>{t.type === 'INCOME' ? '+' : '−'} {kz(t.amount)}</span>
                </div>
              ))}
            </div>
          )}
        </Panel>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="Execução orçamental" subtitle={activeBudget ? `Orçamento ${activeBudget.year} · ${activeBudget.period || 'Anual'}` : 'Sem orçamento activo'} action={<Link to="/app/orcamento" className="text-[11px] font-semibold text-[var(--primary)] hover:underline">Abrir orçamento</Link>}>
          {!activeBudget ? (
            <EmptyState icon={PiggyBank} title="Sem orçamento" description="Crie o orçamento anual para acompanhar a execução financeira." compact />
          ) : (
            <div className="space-y-4">
              {[
                { label: 'Receitas previstas', value: plannedIncome, actual: income, tone: 'bg-emerald-500' },
                { label: 'Despesas previstas', value: plannedExpense, actual: expense, tone: 'bg-amber-500' },
              ].map((row) => (
                <div key={row.label}>
                  <div className="flex items-center justify-between text-[11.5px]">
                    <span className="font-medium text-slate-600">{row.label}</span>
                    <span className="font-semibold text-slate-800">{kz(row.actual)} / {kz(row.value)}</span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
                    <div className={`h-full rounded-full ${row.tone}`} style={{ width: `${Math.min(100, percent(row.actual, row.value))}%` }} />
                  </div>
                </div>
              ))}
              <div className="rounded-xl bg-slate-50 px-3.5 py-2.5 text-[11px] text-slate-500">
                Saldo previsto: <span className="font-semibold text-slate-800">{kz(plannedIncome - plannedExpense)}</span> · Saldo real: <span className="font-semibold text-slate-800">{kz(balance)}</span>
              </div>
            </div>
          )}
        </Panel>

        <Panel title="Alertas e obrigações" subtitle="Acompanhamento da Tesouraria">
          <div className="space-y-2.5">
            <div className={`flex items-start gap-2.5 rounded-xl px-3.5 py-2.5 ${accountabilityDue ? 'bg-amber-50 text-amber-800' : 'bg-slate-50 text-slate-600'}`}>
              <Clock3 size={14} className="mt-0.5 shrink-0" />
              <div>
                <p className="text-[11.5px] font-semibold">Prestação de contas trimestral</p>
                <p className="text-[10.5px] opacity-80">{quarter}º trimestre · preparar resumo de receitas, despesas, saldo e comprovativos.</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5 rounded-xl bg-slate-50 px-3.5 py-2.5 text-slate-600">
              <Landmark size={14} className="mt-0.5 shrink-0" />
              <div>
                <p className="text-[11.5px] font-semibold">Fundos e depósitos</p>
                <p className="text-[10.5px] opacity-80">Registar caixa e depósitos separadamente; anexar comprovativos.</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5 rounded-xl bg-slate-50 px-3.5 py-2.5 text-slate-600">
              <FileText size={14} className="mt-0.5 shrink-0" />
              <div>
                <p className="text-[11.5px] font-semibold">Comprovativos e recibos</p>
                <p className="text-[10.5px] opacity-80">Cada movimento deve ter suporte documental e referência rastreável.</p>
              </div>
            </div>
            {balance < 0 && (
              <div className="flex items-start gap-2.5 rounded-xl bg-red-50 px-3.5 py-2.5 text-red-700">
                <AlertTriangle size={14} className="mt-0.5 shrink-0" />
                <div>
                  <p className="text-[11.5px] font-semibold">Saldo negativo</p>
                  <p className="text-[10.5px] opacity-80">As despesas registadas excedem as receitas. Verifique a execução orçamental.</p>
                </div>
              </div>
            )}
          </div>
        </Panel>
      </div>
    </div>
  );
}
