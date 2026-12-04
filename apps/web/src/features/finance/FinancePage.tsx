import { FormEvent, useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';
import { api } from '../../lib/api';
import { Card } from '../../components/ui/Card';
import { PageHeader } from '../../components/ui/PageHeader';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';

export function FinancePage() {
  const [txs, setTxs] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [form, setForm] = useState({ type: 'INCOME', description: '', amount: '', date: '', category: '', sourceOrPayee: '' });
  const [error, setError] = useState<string | null>(null);

  async function load() { try { const [t, s] = await Promise.all([api.get('/finance/transactions'), api.get('/finance/summary')]); setTxs(t.data); setSummary(s.data); } catch (e: any) { setError(e?.response?.data?.message || 'Erro ao carregar tesouraria.'); } }
  useEffect(() => { void load(); }, []);

  async function create(e: FormEvent) { e.preventDefault(); setError(null); try { await api.post('/finance/transactions', { ...form, amount: Number(form.amount) }); setForm({ type: 'INCOME', description: '', amount: '', date: '', category: '', sourceOrPayee: '' }); await load(); } catch (e: any) { setError(e?.response?.data?.message || 'Erro ao registar movimento.'); } }

  const kz = (v: number) => new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(v || 0);
  const chartData = summary ? [
    { name: 'Receitas', valor: Number(summary.totalIncome || 0), fill: '#1a6b57' },
    { name: 'Despesas', valor: Number(summary.totalExpense || 0), fill: '#dc2626' },
    { name: 'Saldo', valor: Number(summary.balance || 0), fill: '#2563eb' },
  ] : [];

  return (
    <div className="space-y-6">
      <PageHeader title="Tesouraria" subtitle="Orçamento, receitas, despesas e controlo financeiro em Kz/AOA." />
      {error && <div className="rounded-xl border border-red-200/80 bg-red-50 px-4 py-3 text-sm text-red-700">{String(error)}</div>}

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5"><div className="text-sm text-slate-500">Receitas</div><div className="mt-2 text-2xl font-semibold text-emerald-700">{kz(summary?.totalIncome || 0)}</div></Card>
        <Card className="p-5"><div className="text-sm text-slate-500">Despesas</div><div className="mt-2 text-2xl font-semibold text-red-700">{kz(summary?.totalExpense || 0)}</div></Card>
        <Card className="p-5"><div className="text-sm text-slate-500">Saldo</div><div className="mt-2 text-2xl font-semibold text-slate-900">{kz(summary?.balance || 0)}</div></Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card className="p-5">
          <h2 className="text-base font-semibold text-slate-900 mb-1">Visão financeira</h2>
          <p className="text-sm text-slate-500 mb-5">Comparativo de receitas, despesas e saldo</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#edf2ef" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v: any) => kz(Number(v))} />
                <Bar dataKey="valor" name="Valor" radius={[6, 6, 0, 0]}>{chartData.map((d, i) => <Cell key={i} fill={d.fill} />)}</Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="text-base font-semibold text-slate-900 mb-4">Registar movimento</h2>
          <form onSubmit={create} className="grid gap-3 sm:grid-cols-2">
            <select className="rounded-xl border border-[var(--border)] bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-[#1a6b57] focus:ring-4 focus:ring-[#1a6b57]/10" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}><option value="INCOME">Receita</option><option value="EXPENSE">Despesa</option></select>
            <Input placeholder="Descrição *" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} required />
            <Input type="number" min={0} step="0.01" placeholder="Valor (Kz) *" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} required />
            <Input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} required />
            <Input placeholder="Categoria" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} />
            <Input placeholder="Origem/Destinatário" value={form.sourceOrPayee} onChange={e => setForm({ ...form, sourceOrPayee: e.target.value })} />
            <div className="sm:col-span-2"><Button type="submit">Guardar movimento</Button></div>
          </form>
        </Card>
      </div>

      <Card className="p-5 overflow-x-auto">
        <h2 className="text-base font-semibold text-slate-900 mb-4">Movimentos recentes</h2>
        <table className="min-w-full"><thead><tr className="border-b border-slate-100"><th className="px-4 py-3 text-left">Data</th><th className="px-4 py-3 text-left">Tipo</th><th className="px-4 py-3 text-left">Descrição</th><th className="px-4 py-3 text-left">Categoria</th><th className="px-4 py-3 text-right">Valor</th></tr></thead><tbody>
          {txs.map(t => <tr key={t.id} className="border-t border-slate-100"><td className="px-4 py-3">{new Date(t.date).toLocaleDateString('pt-AO')}</td><td className="px-4 py-3">{t.type === 'INCOME' ? <span className="text-emerald-700 font-medium">Receita</span> : <span className="text-red-700 font-medium">Despesa</span>}</td><td className="px-4 py-3">{t.description}</td><td className="px-4 py-3">{t.category || '—'}</td><td className="px-4 py-3 text-right font-medium">{kz(Number(t.amount))}</td></tr>)}
          {txs.length === 0 && <tr><td colSpan={5} className="px-4 py-8 text-center text-sm text-slate-500">Sem movimentos.</td></tr>}
        </tbody></table>
      </Card>
    </div>
  );
}
