import { useEffect, useMemo, useState } from 'react';
import { FileText, Download, TrendingUp, TrendingDown, Scale, AlertTriangle } from 'lucide-react';
import { api } from '../../lib/api';
import { ModuleHeader } from '../../components/ui/ModuleHeader';
import { Panel } from '../../components/ui/Panel';
import { StatCard } from '../../components/ui/StatCard';
import { kz, percent } from '../../lib/format';

type Period = 'trimestral' | 'semestral' | 'anual';

export function AccountabilityPage({ period }: { period: Period }) {
  const [summary, setSummary] = useState<any>(null);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [budgets, setBudgets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let live = true;
    Promise.allSettled([api.get('/finance/summary'), api.get('/finance/transactions'), api.get('/finance/budgets')]).then(([s, t, b]) => {
      if (!live) return;
      if (s.status === 'fulfilled') setSummary(s.value.data);
      if (t.status === 'fulfilled') setTransactions(Array.isArray(t.value.data) ? t.value.data : []);
      if (b.status === 'fulfilled') setBudgets(Array.isArray(b.value.data) ? b.value.data : []);
      setLoading(false);
    });
    return () => { live = false; };
  }, []);

  const now = new Date();
  const year = now.getFullYear();
  const range = useMemo(() => {
    if (period === 'anual') return { start: new Date(year, 0, 1), end: new Date(year, 11, 31, 23, 59, 59), label: `Ano ${year}` };
    if (period === 'semestral') {
      const sem = now.getMonth() < 6 ? 1 : 2;
      return sem === 1
        ? { start: new Date(year, 0, 1), end: new Date(year, 5, 30, 23, 59, 59), label: `1º Semestre ${year}` }
        : { start: new Date(year, 6, 1), end: new Date(year, 11, 31, 23, 59, 59), label: `2º Semestre ${year}` };
    }
    const q = Math.floor(now.getMonth() / 3);
    const startMonth = q * 3;
    return { start: new Date(year, startMonth, 1), end: new Date(year, startMonth + 3, 0, 23, 59, 59), label: `${q + 1}º Trimestre ${year}` };
  }, [period, now, year]);

  const inRange = transactions.filter((t) => { const d = new Date(t.date); return d >= range.start && d <= range.end; });
  const income = inRange.filter((t) => t.type === 'INCOME').reduce((s, t) => s + Number(t.amount || 0), 0);
  const expense = inRange.filter((t) => t.type === 'EXPENSE').reduce((s, t) => s + Number(t.amount || 0), 0);
  const balance = income - expense;
  const activeBudget = budgets.find((b) => b.year === year) || budgets[0];
  const budgetItems = activeBudget?.items || [];
  const plannedIncome = budgetItems.filter((i: any) => i.type === 'INCOME').reduce((s: number, i: any) => s + Number(i.plannedAmount || 0), 0);
  const plannedExpense = budgetItems.filter((i: any) => i.type === 'EXPENSE').reduce((s: number, i: any) => s + Number(i.plannedAmount || 0), 0);

  function exportCsv() {
    const header = ['Período', 'Receitas', 'Despesas', 'Saldo', 'Receitas previstas', 'Despesas previstas', 'Execução despesa %'];
    const row = [range.label, income.toFixed(2), expense.toFixed(2), balance.toFixed(2), plannedIncome.toFixed(2), plannedExpense.toFixed(2), String(percent(expense, plannedExpense))];
    const csv = [header, row].map((r) => r.join(';')).join('\n');
    const url = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' }));
    const a = document.createElement('a'); a.href = url; a.download = `prestacao-${period}-jimur.csv`; a.click(); URL.revokeObjectURL(url);
  }

  const title = period === 'trimestral' ? 'Prestação de contas trimestral' : period === 'semestral' ? 'Prestação de contas semestral' : 'Prestação de contas anual';

  return (
    <div className="space-y-6">
      <ModuleHeader
        icon={FileText}
        eyebrow="Prestação de contas"
        title={title}
        subtitle={`Resumo financeiro de ${range.label}, compilado a partir dos movimentos registados. Valores em Kz (AOA).`}
        actions={<button onClick={exportCsv} className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"><Download size={15} /> Exportar resumo</button>}
      />

      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Receitas arrecadadas" value={kz(income)} hint={range.label} icon={TrendingUp} tone="emerald" loading={loading} />
        <StatCard label="Despesas efectuadas" value={kz(expense)} hint={range.label} icon={TrendingDown} tone="rose" loading={loading} />
        <StatCard label="Saldo do período" value={kz(balance)} hint="Entradas − saídas" icon={Scale} tone="sky" loading={loading} />
        <StatCard label="Execução da despesa" value={`${percent(expense, plannedExpense)}%`} hint="Face ao orçamento" icon={FileText} tone="violet" loading={loading} />
      </div>

      <Panel title="Resumo para prestação de contas" subtitle="Base compilada pelo sistema — a validar pelo Corpo Directivo">
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            ['Período', range.label],
            ['Receitas previstas (orçamento)', kz(plannedIncome)],
            ['Receitas arrecadadas', kz(income)],
            ['Despesas previstas (orçamento)', kz(plannedExpense)],
            ['Despesas efectuadas', kz(expense)],
            ['Saldo do período', kz(balance)],
            ['Grau de cumprimento da despesa', `${percent(expense, plannedExpense)}%`],
            ['Movimentos no período', String(inRange.length)],
          ].map(([label, value]) => (
            <div key={label} className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-3.5 py-2.5 text-[12px]">
              <span className="text-slate-500">{label}</span>
              <span className="font-semibold text-slate-800">{value}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 rounded-xl border border-amber-100 bg-amber-50/60 px-3.5 py-3 text-[11.5px] leading-relaxed text-amber-800">
          <AlertTriangle size={13} className="mb-1 inline shrink-0" /> Este resumo é compilado automaticamente a partir dos registos existentes. Dificuldades, propostas, observações e conclusão devem ser acrescentadas pela Tesoureira no relatório institucional final antes da submissão ao Corpo Directivo.
        </div>
      </Panel>
    </div>
  );
}
