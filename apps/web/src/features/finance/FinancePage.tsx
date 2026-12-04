import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Wallet, TrendingUp, TrendingDown, Scale, Plus, Search, Download, PiggyBank, Receipt, ArrowUpRight } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { api } from '../../lib/api';
import { useAuth } from '../authentication/AuthContext';
import { ModuleHeader } from '../../components/ui/ModuleHeader';
import { Panel } from '../../components/ui/Panel';
import { StatCard } from '../../components/ui/StatCard';
import { EmptyState } from '../../components/ui/EmptyState';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { kz, formatDate } from '../../lib/format';

export function FinancePage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const canManage = !!user?.permissions.includes('finance.manage');
  const [transactions, setTransactions] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'ALL' | 'INCOME' | 'EXPENSE'>('ALL');
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ type: 'INCOME', description: '', amount: '', date: '', category: '', sourceOrPayee: '', purpose: '' });

  useEffect(() => {
    const tipo = searchParams.get('tipo');
    if (tipo === 'INCOME' || tipo === 'EXPENSE') {
      setFilter(tipo);
      setForm((f) => ({ ...f, type: tipo }));
      setShowForm(true);
    }
  }, [searchParams]);

  async function load() {
    setError(null);
    try {
      const [transactionResponse, summaryResponse] = await Promise.allSettled([api.get('/finance/transactions'), api.get('/finance/summary')]);
      if (transactionResponse.status === 'fulfilled') setTransactions(Array.isArray(transactionResponse.value.data) ? transactionResponse.value.data : []);
      if (summaryResponse.status === 'fulfilled') setSummary(summaryResponse.value.data);
      if (transactionResponse.status === 'rejected') setError('Erro ao carregar os movimentos financeiros.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void load(); }, []);

  async function create(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      await api.post('/finance/transactions', {
        ...form,
        amount: Number(form.amount),
        category: form.category || undefined,
        sourceOrPayee: form.sourceOrPayee || undefined,
        purpose: form.purpose || undefined,
      });
      setForm({ type: 'INCOME', description: '', amount: '', date: '', category: '', sourceOrPayee: '', purpose: '' });
      setShowForm(false);
      setNotice('Movimento registado na Tesouraria.');
      await load();
    } catch (e: any) {
      const message = e?.response?.data?.message;
      setError(Array.isArray(message) ? message.join(' ') : message || 'Erro ao registar movimento.');
    } finally {
      setSaving(false);
    }
  }

  const income = Number(summary?.totalIncome || 0);
  const expense = Number(summary?.totalExpense || 0);
  const balance = Number(summary?.balance ?? income - expense);

  const chartData = useMemo(() => {
    const months: Array<{ key: string; label: string; receitas: number; despesas: number }> = [];
    for (let index = 5; index >= 0; index -= 1) {
      const date = new Date();
      date.setDate(1);
      date.setMonth(date.getMonth() - index);
      months.push({
        key: `${date.getFullYear()}-${date.getMonth()}`,
        label: date.toLocaleDateString('pt-AO', { month: 'short' }).replace('.', ''),
        receitas: 0,
        despesas: 0,
      });
    }
    transactions.forEach((transaction) => {
      const date = new Date(transaction.date);
      const bucket = months.find((month) => month.key === `${date.getFullYear()}-${date.getMonth()}`);
      if (!bucket) return;
      if (transaction.type === 'INCOME') bucket.receitas += Number(transaction.amount || 0);
      if (transaction.type === 'EXPENSE') bucket.despesas += Number(transaction.amount || 0);
    });
    return months;
  }, [transactions]);

  const categories = useMemo(() => {
    const map = new Map<string, { income: number; expense: number }>();
    transactions.forEach((transaction) => {
      const key = transaction.category || 'Sem categoria';
      const current = map.get(key) || { income: 0, expense: 0 };
      if (transaction.type === 'INCOME') current.income += Number(transaction.amount || 0);
      else current.expense += Number(transaction.amount || 0);
      map.set(key, current);
    });
    return Array.from(map.entries())
      .map(([name, values]) => ({ name, ...values, total: values.income + values.expense }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);
  }, [transactions]);

  const filtered = transactions.filter((transaction) => {
    const matchesQuery = `${transaction.description} ${transaction.category || ''} ${transaction.sourceOrPayee || ''}`.toLowerCase().includes(query.trim().toLowerCase());
    const matchesType = filter === 'ALL' || transaction.type === filter;
    return matchesQuery && matchesType;
  });
  const recent = [...filtered].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  function exportCsv() {
    const header = ['Data', 'Tipo', 'Descrição', 'Categoria', 'Origem/Destino', 'Valor'];
    const rows = recent.map((transaction) => [
      formatDate(transaction.date),
      transaction.type === 'INCOME' ? 'Receita' : 'Despesa',
      transaction.description,
      transaction.category || '',
      transaction.sourceOrPayee || '',
      Number(transaction.amount || 0).toFixed(2),
    ]);
    const escape = (value: unknown) => {
      const text = String(value ?? '');
      return /[;"\n,]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
    };
    const csv = [header, ...rows].map((row) => row.map(escape).join(';')).join('\n');
    const url = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'movimentos-financeiros-jimur.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <ModuleHeader
        icon={Wallet}
        eyebrow="Tesouraria"
        title="Movimentos financeiros"
        subtitle="Registe e acompanhe receitas, despesas e movimentos de caixa num só lugar. Cada registo fica auditado."
        meta={<><span className="inline-flex items-center gap-1.5"><Receipt size={12} /> {transactions.length} movimentos</span><span className="inline-flex items-center gap-1.5"><PiggyBank size={12} /> Saldo {kz(balance)}</span></>}
        actions={<>
          <button onClick={exportCsv} className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-white px-3.5 py-2.5 text-[12.5px] font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"><Download size={14} /> CSV</button>
          {canManage && <Button onClick={() => setShowForm((value) => !value)}>{showForm ? 'Fechar' : <><Plus size={16} /> Registar movimento</>}</Button>}
        </>}
      />

      {notice && <div className="rounded-xl border border-emerald-200/80 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</div>}
      {error && <div className="rounded-xl border border-red-200/80 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Receitas acumuladas" value={kz(income)} hint="Total registado" icon={TrendingUp} tone="emerald" loading={loading} />
        <StatCard label="Despesas acumuladas" value={kz(expense)} hint="Total registado" icon={TrendingDown} tone="rose" loading={loading} />
        <StatCard label="Saldo disponível" value={kz(balance)} hint={balance >= 0 ? 'Situação positiva' : 'Situação negativa'} icon={Scale} tone="sky" loading={loading} />
        <StatCard label="Movimentos" value={transactions.length} hint={`${transactions.filter((item) => item.type === 'INCOME').length} receitas · ${transactions.filter((item) => item.type === 'EXPENSE').length} despesas`} icon={Wallet} tone="violet" loading={loading} />
      </div>

      {showForm && canManage && (
        <Panel title="Registar movimento" subtitle="Receita, despesa ou movimento de caixa — seleccione o tipo e preencha os dados. A operação fica auditada.">
          <form onSubmit={create} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-600">Tipo de movimento *</label>
              <select value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })}>
                <option value="INCOME">Receita (entrada)</option>
                <option value="EXPENSE">Despesa (saída)</option>
              </select>
            </div>
            <Input placeholder="Descrição *" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} required />
            <Input type="number" min={0} step="0.01" placeholder="Valor (Kz) *" value={form.amount} onChange={(event) => setForm({ ...form, amount: event.target.value })} required />
            <Input type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} required />
            <Input placeholder="Categoria" value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} />
            <Input placeholder="Origem / destinatário" value={form.sourceOrPayee} onChange={(event) => setForm({ ...form, sourceOrPayee: event.target.value })} />
            <Input className="lg:col-span-2" placeholder="Finalidade" value={form.purpose} onChange={(event) => setForm({ ...form, purpose: event.target.value })} />
            <div className="flex gap-2">
              <Button type="submit" disabled={saving}>{saving ? 'A guardar...' : 'Guardar movimento'}</Button>
              <Button type="button" variant="ghost" onClick={() => setShowForm(false)}>Cancelar</Button>
            </div>
          </form>
        </Panel>
      )}

      <div className="grid gap-4 xl:grid-cols-3">
        <Panel title="Fluxo dos últimos 6 meses" subtitle="Receitas e despesas mensais" className="xl:col-span-2">
          {transactions.length === 0 ? (
            <div className="flex h-[230px] flex-col items-center justify-center gap-2 rounded-xl bg-slate-50/60 px-6 text-center">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-slate-400 shadow-sm"><Receipt size={19} /></span>
              <p className="text-[12.5px] font-semibold text-slate-700">Sem movimentos registados</p>
              <p className="max-w-xs text-[11px] leading-relaxed text-slate-400">O fluxo mensal aparece assim que a Tesouraria registar receitas ou despesas.</p>
            </div>
          ) : (
            <>
              <div className="h-[230px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="incomeArea" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#1a6b57" stopOpacity={0.3} />
                        <stop offset="100%" stopColor="#1a6b57" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="expenseArea" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#d97706" stopOpacity={0.25} />
                        <stop offset="100%" stopColor="#d97706" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#eef2ef" vertical={false} />
                    <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                    <YAxis hide />
                    <Tooltip formatter={(value: any) => kz(Number(value))} contentStyle={{ borderRadius: 12, border: '1px solid #e5ebe7', fontSize: 12 }} />
                    <Area type="monotone" dataKey="receitas" name="Receitas" stroke="#1a6b57" strokeWidth={2} fill="url(#incomeArea)" />
                    <Area type="monotone" dataKey="despesas" name="Despesas" stroke="#d97706" strokeWidth={2} fill="url(#expenseArea)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-2 flex items-center gap-4 text-[10.5px] text-slate-500">
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#1a6b57]" /> Receitas</span>
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-amber-500" /> Despesas</span>
              </div>
            </>
          )}
        </Panel>

        <Panel title="Principais categorias" subtitle="Concentração de movimentos">
          {categories.length === 0 ? (
            <EmptyState icon={Receipt} title="Sem categorias" description="Os movimentos categorizados aparecerão aqui." compact />
          ) : (
            <div className="space-y-3">
              {categories.map((category) => {
                const max = categories[0].total || 1;
                return (
                  <div key={category.name}>
                    <div className="flex items-center justify-between gap-2 text-[11.5px]">
                      <span className="truncate font-medium text-slate-700">{category.name}</span>
                      <span className="shrink-0 font-semibold text-slate-800">{kz(category.total)}</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-gradient-to-r from-[#176b55] to-[#2e9a7c]" style={{ width: `${Math.max(4, Math.round((category.total / max) * 100))}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Panel>
      </div>

      <Panel
        title="Movimentos financeiros"
        subtitle={`${filtered.length} de ${transactions.length} registos`}
        bodyClassName="p-0"
        action={
          <div className="flex flex-wrap items-center gap-1.5">
            {[{ key: 'ALL', label: 'Todos' }, { key: 'INCOME', label: 'Receitas' }, { key: 'EXPENSE', label: 'Despesas' }].map((item) => (
              <button key={item.key} onClick={() => setFilter(item.key as typeof filter)} className={`rounded-lg px-2.5 py-1 text-[10.5px] font-semibold transition ${filter === item.key ? 'bg-[var(--primary)] text-white' : 'bg-slate-100 text-slate-500'}`}>{item.label}</button>
            ))}
          </div>
        }
      >
        <div className="border-b border-slate-100 p-4">
          <div className="relative max-w-sm">
            <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input className="pl-9" placeholder="Pesquisar descrição, categoria ou origem..." value={query} onChange={(event) => setQuery(event.target.value)} />
          </div>
        </div>
        {loading ? (
          <div className="space-y-2 p-4">{Array.from({ length: 5 }).map((_, index) => <div key={index} className="h-12 animate-pulse rounded-xl bg-slate-50" />)}</div>
        ) : recent.length === 0 ? (
          <div className="p-5"><EmptyState icon={Wallet} title="Sem movimentos" description="A Tesouraria ainda não registou movimentos para os filtros seleccionados." compact /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-[680px]">
              <thead><tr><th>Data</th><th>Descrição</th><th>Categoria</th><th>Origem / destino</th><th className="text-right">Valor</th></tr></thead>
              <tbody>
                {recent.map((transaction) => (
                  <tr key={transaction.id}>
                    <td className="whitespace-nowrap text-[11px] text-slate-500">{formatDate(transaction.date)}</td>
                    <td>
                      <div className="flex items-center gap-2">
                        <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md ${transaction.type === 'INCOME' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                          {transaction.type === 'INCOME' ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                        </span>
                        <span className="text-[12px] font-medium text-slate-800">{transaction.description}</span>
                      </div>
                    </td>
                    <td className="text-[11px] text-slate-500">{transaction.category || '—'}</td>
                    <td className="text-[11px] text-slate-500">{transaction.sourceOrPayee || '—'}</td>
                    <td className={`text-right text-[12px] font-semibold ${transaction.type === 'INCOME' ? 'text-emerald-700' : 'text-red-600'}`}>
                      {transaction.type === 'INCOME' ? '+' : '−'} {kz(transaction.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-[11.5px] text-slate-500">
        <span>Os movimentos registados aqui alimentam o dashboard, o orçamento e a prestação de contas.</span>
        <Link to="/app/orcamento" className="inline-flex items-center gap-1 font-semibold text-[var(--primary)] hover:underline">Ver orçamento <ArrowUpRight size={12} /></Link>
      </div>
    </div>
  );
}
