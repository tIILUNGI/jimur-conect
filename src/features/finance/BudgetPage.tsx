import { FormEvent, useEffect, useMemo, useState } from 'react';
import { PieChart, Plus, TrendingUp, TrendingDown, Scale, Wallet, ChevronRight, CalendarRange } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';
import { api } from '../../lib/api';
import { useAuth } from '../authentication/AuthContext';
import { ModuleHeader } from '../../components/ui/ModuleHeader';
import { Panel } from '../../components/ui/Panel';
import { StatCard } from '../../components/ui/StatCard';
import { EmptyState } from '../../components/ui/EmptyState';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { kz, percent } from '../../lib/format';

export function BudgetPage() {
  const { user } = useAuth();
  const canManage = !!user?.permissions.includes('finance.manage');
  const [budgets, setBudgets] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [showBudgetForm, setShowBudgetForm] = useState(false);
  const [showItemForm, setShowItemForm] = useState(false);
  const [budgetForm, setBudgetForm] = useState({ year: new Date().getFullYear(), period: 'Anual', notes: '' });
  const [itemForm, setItemForm] = useState({ rubric: '', type: 'INCOME', plannedAmount: '', notes: '' });
  const [saving, setSaving] = useState(false);

  async function load() {
    setError(null);
    try {
      const [budgetResponse, transactionResponse, summaryResponse] = await Promise.allSettled([
        api.get('/finance/budgets'),
        api.get('/finance/transactions'),
        api.get('/finance/summary'),
      ]);
      if (budgetResponse.status === 'fulfilled') {
        const list = Array.isArray(budgetResponse.value.data) ? budgetResponse.value.data : [];
        setBudgets(list);
        setSelectedId((current) => current && list.some((item: any) => item.id === current) ? current : list[0]?.id || null);
      }
      if (transactionResponse.status === 'fulfilled') setTransactions(Array.isArray(transactionResponse.value.data) ? transactionResponse.value.data : []);
      if (summaryResponse.status === 'fulfilled') setSummary(summaryResponse.value.data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void load(); }, []);

  async function createBudget(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const { data } = await api.post('/finance/budgets', { ...budgetForm, year: Number(budgetForm.year) });
      setShowBudgetForm(false);
      setSelectedId(data?.id || null);
      setNotice('Orçamento criado. Adicione agora as rubricas previstas.');
      await load();
      if (data?.id) setSelectedId(data.id);
    } catch (e: any) {
      const message = e?.response?.data?.message;
      setError(Array.isArray(message) ? message.join(' ') : message || 'Erro ao criar orçamento.');
    } finally {
      setSaving(false);
    }
  }

  async function addItem(e: FormEvent) {
    e.preventDefault();
    if (!selectedId) return;
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      await api.post(`/finance/budgets/${selectedId}/items`, { ...itemForm, plannedAmount: Number(itemForm.plannedAmount) });
      setItemForm({ rubric: '', type: 'INCOME', plannedAmount: '', notes: '' });
      setShowItemForm(false);
      setNotice('Rubrica orçamental adicionada.');
      await load();
    } catch (e: any) {
      const message = e?.response?.data?.message;
      setError(Array.isArray(message) ? message.join(' ') : message || 'Erro ao adicionar rubrica.');
    } finally {
      setSaving(false);
    }
  }

  const selected = budgets.find((budget) => budget.id === selectedId) || null;
  const items = useMemo(() => selected?.items || [], [selected?.items]);

  const totals = useMemo(() => {
    const plannedIncome = items.filter((item: any) => item.type === 'INCOME').reduce((sum: number, item: any) => sum + Number(item.plannedAmount || 0), 0);
    const plannedExpense = items.filter((item: any) => item.type === 'EXPENSE').reduce((sum: number, item: any) => sum + Number(item.plannedAmount || 0), 0);
    const actualIncome = transactions.filter((item) => item.type === 'INCOME').reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const actualExpense = transactions.filter((item) => item.type === 'EXPENSE').reduce((sum, item) => sum + Number(item.amount || 0), 0);
    return {
      plannedIncome,
      plannedExpense,
      plannedBalance: plannedIncome - plannedExpense,
      actualIncome,
      actualExpense,
      actualBalance: actualIncome - actualExpense,
      execution: plannedExpense ? Math.min(999, Math.round((actualExpense / plannedExpense) * 100)) : 0,
    };
  }, [items, transactions]);

  const chartData = [
    { name: 'Receitas previstas', value: totals.plannedIncome, fill: '#1a6b57' },
    { name: 'Despesas previstas', value: totals.plannedExpense, fill: '#d97706' },
    { name: 'Receitas reais', value: totals.actualIncome, fill: '#2e9a7c' },
    { name: 'Despesas reais', value: totals.actualExpense, fill: '#dc2626' },
  ];

  return (
    <div className="space-y-6">
      <ModuleHeader
        icon={PieChart}
        eyebrow="Finanças e recursos"
        title="Orçamento e execução"
        subtitle="Planeamento orçamental por ano e período, com confronto entre valores previstos e movimentos reais da Tesouraria."
        meta={<><span className="inline-flex items-center gap-1.5"><CalendarRange size={12} /> {budgets.length} orçamentos</span><span className="inline-flex items-center gap-1.5"><Scale size={12} /> Saldo real {kz(summary?.balance || totals.actualBalance)}</span></>}
        actions={canManage && <Button onClick={() => setShowBudgetForm((value) => !value)}>{showBudgetForm ? 'Fechar' : <><Plus size={16} /> Novo orçamento</>}</Button>}
      />

      {notice && <div className="rounded-xl border border-emerald-200/80 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</div>}
      {error && <div className="rounded-xl border border-red-200/80 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Receitas previstas" value={kz(totals.plannedIncome)} hint={selected ? `${selected.year} · ${selected.period || 'Anual'}` : 'Seleccione um orçamento'} icon={TrendingUp} tone="emerald" loading={loading} />
        <StatCard label="Despesas previstas" value={kz(totals.plannedExpense)} hint={`${items.length} rubricas`} icon={TrendingDown} tone="amber" loading={loading} />
        <StatCard label="Execução da despesa" value={`${totals.execution}%`} hint={`${kz(totals.actualExpense)} realizados`} icon={Wallet} tone="sky" loading={loading} />
        <StatCard label="Saldo previsto" value={kz(totals.plannedBalance)} hint={`Saldo real ${kz(totals.actualBalance)}`} icon={Scale} tone="violet" loading={loading} />
      </div>

      {showBudgetForm && canManage && (
        <Panel title="Criar orçamento" subtitle="A combinação ano + período é única.">
          <form onSubmit={createBudget} className="grid gap-3 sm:grid-cols-4">
            <Input type="number" min={2000} max={2100} placeholder="Ano *" value={budgetForm.year} onChange={(event) => setBudgetForm({ ...budgetForm, year: Number(event.target.value) })} required />
            <Input placeholder="Período (ex.: Anual, 1º Semestre)" value={budgetForm.period} onChange={(event) => setBudgetForm({ ...budgetForm, period: event.target.value })} />
            <Input className="sm:col-span-2" placeholder="Notas" value={budgetForm.notes} onChange={(event) => setBudgetForm({ ...budgetForm, notes: event.target.value })} />
            <div className="flex gap-2 sm:col-span-4">
              <Button type="submit" disabled={saving}>{saving ? 'A guardar...' : 'Criar orçamento'}</Button>
              <Button type="button" variant="ghost" onClick={() => setShowBudgetForm(false)}>Cancelar</Button>
            </div>
          </form>
        </Panel>
      )}

      {loading ? (
        <div className="grid gap-4 xl:grid-cols-[320px_1fr]">
          <div className="h-72 animate-pulse rounded-2xl border border-slate-100 bg-white" />
          <div className="h-72 animate-pulse rounded-2xl border border-slate-100 bg-white" />
        </div>
      ) : budgets.length === 0 ? (
        <Panel>
          <EmptyState
            icon={PieChart}
            title="Sem orçamento registado"
            description="Crie o orçamento anual e adicione as rubricas de receita e despesa para acompanhar a execução."
            action={canManage ? <Button onClick={() => setShowBudgetForm(true)}><Plus size={15} /> Criar orçamento</Button> : undefined}
          />
        </Panel>
      ) : (
        <div className="grid gap-4 xl:grid-cols-[320px_1fr]">
          <Panel title="Orçamentos" subtitle="Seleccione para consultar" bodyClassName="p-2">
            <div className="space-y-1">
              {budgets.map((budget) => {
                const budgetItems = budget.items || [];
                const income = budgetItems.filter((item: any) => item.type === 'INCOME').reduce((sum: number, item: any) => sum + Number(item.plannedAmount || 0), 0);
                const expense = budgetItems.filter((item: any) => item.type === 'EXPENSE').reduce((sum: number, item: any) => sum + Number(item.plannedAmount || 0), 0);
                return (
                  <button
                    key={budget.id}
                    onClick={() => setSelectedId(budget.id)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition ${selectedId === budget.id ? 'bg-emerald-50/80 ring-1 ring-emerald-100' : 'hover:bg-slate-50'}`}
                  >
                    <span className={`flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-lg ${selectedId === budget.id ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                      <span className="text-[9px] font-bold leading-none opacity-80">ANO</span>
                      <span className="text-[13px] font-bold leading-tight">{budget.year}</span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[12.5px] font-semibold text-slate-800">{budget.period || 'Anual'}</span>
                      <span className="block text-[10.5px] text-slate-500">{budgetItems.length} rubricas · {kz(income - expense)}</span>
                    </span>
                    <ChevronRight size={14} className={selectedId === budget.id ? 'text-emerald-600' : 'text-slate-300'} />
                  </button>
                );
              })}
            </div>
          </Panel>

          <div className="space-y-4">
            <Panel
              title={selected ? `Orçamento ${selected.year} · ${selected.period || 'Anual'}` : 'Orçamento'}
              subtitle={selected?.notes || 'Confronto entre previsão e execução'}
              action={canManage && <Button variant="secondary" className="px-3 py-1.5 text-[11.5px]" onClick={() => setShowItemForm((value) => !value)}><Plus size={13} /> Rubrica</Button>}
            >
              <div className="h-[190px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} barSize={28}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#eef2ef" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 9.5, fill: '#64748b' }} axisLine={false} tickLine={false} interval={0} />
                    <YAxis hide />
                    <Tooltip formatter={(value: any) => kz(Number(value))} contentStyle={{ borderRadius: 12, border: '1px solid #e5ebe7', fontSize: 12 }} />
                    <Bar dataKey="value" radius={[7, 7, 0, 0]}>
                      {chartData.map((entry) => <Cell key={entry.name} fill={entry.fill} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {showItemForm && canManage && (
                <form onSubmit={addItem} className="mt-4 grid gap-2.5 rounded-xl border border-slate-100 bg-slate-50/60 p-3 sm:grid-cols-4">
                  <Input placeholder="Rubrica *" value={itemForm.rubric} onChange={(event) => setItemForm({ ...itemForm, rubric: event.target.value })} required />
                  <select value={itemForm.type} onChange={(event) => setItemForm({ ...itemForm, type: event.target.value })}>
                    <option value="INCOME">Receita</option>
                    <option value="EXPENSE">Despesa</option>
                  </select>
                  <Input type="number" min={0} step="0.01" placeholder="Valor previsto *" value={itemForm.plannedAmount} onChange={(event) => setItemForm({ ...itemForm, plannedAmount: event.target.value })} required />
                  <Button type="submit" disabled={saving}>{saving ? 'A guardar...' : 'Adicionar'}</Button>
                </form>
              )}

              {items.length === 0 ? (
                <div className="mt-3"><EmptyState icon={PieChart} title="Sem rubricas" description="Adicione rubricas de receita e despesa a este orçamento." compact /></div>
              ) : (
                <div className="mt-4 space-y-1.5">
                  {items.map((item: any) => (
                    <div key={item.id} className="flex items-center gap-3 rounded-xl px-2 py-2 transition hover:bg-slate-50">
                      <span className={`h-2 w-2 shrink-0 rounded-full ${item.type === 'INCOME' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                      <span className="min-w-0 flex-1 truncate text-[12px] font-medium text-slate-700">{item.rubric}</span>
                      <Badge tone={item.type === 'INCOME' ? 'green' : 'amber'}>{item.type === 'INCOME' ? 'Receita' : 'Despesa'}</Badge>
                      <span className="w-28 shrink-0 text-right text-[12px] font-semibold text-slate-800">{kz(item.plannedAmount)}</span>
                    </div>
                  ))}
                </div>
              )}
            </Panel>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4">
                <p className="text-[10px] font-bold uppercase tracking-wide text-emerald-700/70">Receitas reais</p>
                <p className="mt-1 text-[17px] font-bold text-emerald-800">{kz(totals.actualIncome)}</p>
              </div>
              <div className="rounded-2xl border border-amber-100 bg-amber-50/60 p-4">
                <p className="text-[10px] font-bold uppercase tracking-wide text-amber-700/70">Despesas reais</p>
                <p className="mt-1 text-[17px] font-bold text-amber-800">{kz(totals.actualExpense)}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">Execução da despesa</p>
                <p className="mt-1 text-[17px] font-bold text-slate-800">{percent(totals.actualExpense, totals.plannedExpense)}%</p>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-gradient-to-r from-[#176b55] to-[#2e9a7c]" style={{ width: `${Math.min(100, percent(totals.actualExpense, totals.plannedExpense))}%` }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
