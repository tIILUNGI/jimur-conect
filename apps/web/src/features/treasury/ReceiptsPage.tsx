import { useEffect, useState } from 'react';
import { Receipt, FileCheck2, Search, Download } from 'lucide-react';
import { api } from '../../lib/api';
import { ModuleHeader } from '../../components/ui/ModuleHeader';
import { Panel } from '../../components/ui/Panel';
import { StatCard } from '../../components/ui/StatCard';
import { EmptyState } from '../../components/ui/EmptyState';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { kz, formatDate } from '../../lib/format';

export function ReceiptsPage() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  useEffect(() => {
    let live = true;
    api.get('/finance/transactions').then(({ data }) => {
      if (live) setTransactions(Array.isArray(data) ? data : []);
    }).catch(() => undefined).finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, []);

  const withReceipt = transactions.filter((t) => t.receiptPath);
  const filtered = transactions.filter((t) => `${t.description} ${t.sourceOrPayee || ''} ${t.category || ''}`.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <div className="space-y-6">
      <ModuleHeader icon={Receipt} eyebrow="Documentação" title="Recibos e comprovativos" subtitle="Referência documental dos movimentos financeiros. Cada recibo deve ter referência única e não ser reutilizado." />

      <div className="grid gap-3.5 sm:grid-cols-3">
        <StatCard label="Movimentos financeiros" value={transactions.length} hint="Base de referência" icon={Receipt} tone="emerald" loading={loading} />
        <StatCard label="Com comprovativo" value={withReceipt.length} hint="Anexo registado" icon={FileCheck2} tone="sky" loading={loading} />
        <StatCard label="Sem comprovativo" value={transactions.length - withReceipt.length} hint="A regularizar" icon={Search} tone="amber" loading={loading} />
      </div>

      <Panel title="Movimentos e comprovativos" subtitle={`${filtered.length} registos`} bodyClassName="p-0"
        action={<div className="relative w-52"><Search size={13} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" /><Input className="!py-1.5 !pl-8 !text-[11px]" placeholder="Pesquisar..." value={query} onChange={(e) => setQuery(e.target.value)} /></div>}>
        {loading ? (
          <div className="space-y-2 p-4">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-12 animate-pulse rounded-xl bg-slate-50" />)}</div>
        ) : filtered.length === 0 ? (
          <div className="p-5"><EmptyState icon={Receipt} title="Sem movimentos" description="Os movimentos financeiros com comprovativos aparecerão aqui." /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-[700px]">
              <thead><tr><th>Data</th><th>Descrição</th><th>Tipo</th><th>Valor</th><th>Comprovativo</th></tr></thead>
              <tbody>
                {filtered.map((t) => (
                  <tr key={t.id}>
                    <td className="whitespace-nowrap text-[11px] text-slate-500">{formatDate(t.date)}</td>
                    <td className="text-[12px] font-medium text-slate-800">{t.description}</td>
                    <td><Badge tone={t.type === 'INCOME' ? 'green' : 'amber'}>{t.type === 'INCOME' ? 'Receita' : 'Despesa'}</Badge></td>
                    <td className="text-[12px] font-semibold text-slate-800">{kz(t.amount)}</td>
                    <td>{t.receiptPath ? <a href={t.receiptPath} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--primary)] hover:underline"><Download size={11} /> Abrir</a> : <span className="text-[11px] text-slate-400">—</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-[11.5px] leading-relaxed text-slate-500">
        A emissão de recibos numerados com referência única requer extensão do backend (entidade Recibo, numeração sequencial, PDF). Actualmente os comprovativos são anexados aos movimentos.
      </div>
    </div>
  );
}
