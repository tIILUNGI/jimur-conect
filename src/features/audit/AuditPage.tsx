import { useCallback, useEffect, useMemo, useState } from 'react';
import { History, Search, ShieldCheck, AlertTriangle, Activity, Download, Filter, UserCog } from 'lucide-react';
import { api } from '../../lib/api';
import { ModuleHeader } from '../../components/ui/ModuleHeader';
import { Panel } from '../../components/ui/Panel';
import { StatCard } from '../../components/ui/StatCard';
import { EmptyState } from '../../components/ui/EmptyState';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { formatDateTime } from '../../lib/format';

export function AuditPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [outcome, setOutcome] = useState('ALL');
  const [limit, setLimit] = useState(100);

  const load = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const { data } = await api.get('/audit', { params: { limit } });
      setLogs(Array.isArray(data) ? data : []);
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Erro ao carregar a auditoria.');
    } finally {
      setLoading(false);
    }
  }, [limit]);

  useEffect(() => { void load(); }, [load]);

  const actions = useMemo(() => new Set(logs.map((log) => log.action)), [logs]);
  const filtered = logs.filter((log) => {
    const matchesQuery = `${log.action} ${log.entityType} ${log.actorUser?.fullName || ''} ${log.actorUser?.email || ''} ${log.targetUser?.fullName || ''} ${log.entityId || ''}`.toLowerCase().includes(query.trim().toLowerCase());
    const matchesOutcome = outcome === 'ALL' || log.outcome === outcome;
    return matchesQuery && matchesOutcome;
  });
  const failures = logs.filter((log) => log.outcome === 'FAILURE').length;
  const today = logs.filter((log) => new Date(log.createdAt).toDateString() === new Date().toDateString()).length;

  function exportCsv() {
    const header = ['Data', 'Acção', 'Entidade', 'ID', 'Actor', 'Resultado'];
    const rows = filtered.map((log) => [formatDateTime(log.createdAt), log.action, log.entityType, log.entityId || '', log.actorUser?.fullName || 'Sistema', log.outcome]);
    const escape = (value: unknown) => {
      const text = String(value ?? '');
      return /[;"\n,]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
    };
    const csv = [header, ...rows].map((row) => row.map(escape).join(';')).join('\n');
    const url = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'auditoria-jimur.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <ModuleHeader
        icon={History}
        eyebrow="Controlo e transparência"
        title="Auditoria e histórico"
        subtitle="Registo cronológico das operações administrativas, acessos e alterações sensíveis. Cada entrada é imutável e rastreável."
        meta={<><span className="inline-flex items-center gap-1.5"><Activity size={12} /> {logs.length} eventos carregados</span><span className="inline-flex items-center gap-1.5"><ShieldCheck size={12} /> Fonte: registo de auditoria do sistema</span></>}
        actions={<button onClick={exportCsv} className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"><Download size={15} /> Exportar CSV</button>}
      />

      {error && <div className="rounded-xl border border-red-200/80 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Eventos carregados" value={logs.length} hint={`Limite actual: ${limit}`} icon={Activity} tone="emerald" loading={loading} />
        <StatCard label="Eventos de hoje" value={today} hint="Operações nas últimas 24h" icon={History} tone="sky" loading={loading} />
        <StatCard label="Tipos de acção" value={actions.size} hint="Acções distintas registadas" icon={Filter} tone="violet" loading={loading} />
        <StatCard label="Falhas registadas" value={failures} hint="Tentativas sem sucesso" icon={AlertTriangle} tone="rose" loading={loading} />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative max-w-md flex-1">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input className="pl-9" placeholder="Pesquisar acção, utilizador, entidade..." value={query} onChange={(event) => setQuery(event.target.value)} />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {['ALL', 'SUCCESS', 'FAILURE'].map((item) => (
            <button key={item} onClick={() => setOutcome(item)} className={`rounded-lg px-3 py-1.5 text-[11px] font-semibold transition ${outcome === item ? 'bg-[var(--primary)] text-white' : 'border border-[var(--border)] bg-white text-slate-600 hover:bg-slate-50'}`}>
              {item === 'ALL' ? 'Todos' : item === 'SUCCESS' ? 'Sucesso' : 'Falha'}
            </button>
          ))}
          <select className="!w-auto !py-1.5 !text-[11px]" value={limit} onChange={(event) => setLimit(Number(event.target.value))}>
            <option value={50}>50 registos</option>
            <option value={100}>100 registos</option>
            <option value={200}>200 registos</option>
          </select>
        </div>
      </div>

      <Panel title="Registo de auditoria" subtitle={`${filtered.length} evento(s) visíveis`} bodyClassName="p-0">
        {loading ? (
          <div className="space-y-2 p-4">{Array.from({ length: 6 }).map((_, index) => <div key={index} className="h-12 animate-pulse rounded-xl bg-slate-50" />)}</div>
        ) : filtered.length === 0 ? (
          <div className="p-5"><EmptyState icon={History} title="Sem eventos" description="Nenhum registo corresponde aos filtros aplicados." /></div>
        ) : (
          <div className="max-h-[640px] overflow-y-auto">
            <table className="min-w-[720px]">
              <thead className="sticky top-0 z-10">
                <tr>
                  <th>Data</th>
                  <th>Acção</th>
                  <th>Entidade</th>
                  <th>Responsável</th>
                  <th>Resultado</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((log) => (
                  <tr key={log.id}>
                    <td className="whitespace-nowrap text-[11px] text-slate-500">{formatDateTime(log.createdAt)}</td>
                    <td>
                      <span className="text-[11.5px] font-semibold text-slate-800">{log.action.replaceAll('_', ' ')}</span>
                      {log.metadata && <p className="max-w-[260px] truncate text-[10px] text-slate-400">{JSON.stringify(log.metadata)}</p>}
                    </td>
                    <td className="text-[11px] text-slate-500">{log.entityType}{log.entityId ? <span className="ml-1 text-[10px] text-slate-400">#{log.entityId.slice(-6)}</span> : null}</td>
                    <td>
                      <span className="flex items-center gap-1.5 text-[11px] text-slate-600">
                        <UserCog size={11} className="text-slate-400" /> {log.actorUser?.fullName || 'Sistema'}
                      </span>
                    </td>
                    <td><Badge tone={log.outcome === 'FAILURE' ? 'red' : 'green'}>{log.outcome === 'FAILURE' ? 'Falha' : 'Sucesso'}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <div className="flex items-start gap-2.5 rounded-xl border border-emerald-100 bg-emerald-50/50 px-4 py-3 text-[11.5px] leading-relaxed text-emerald-900/70">
        <ShieldCheck size={14} className="mt-0.5 shrink-0 text-emerald-600" />
        De acordo com o princípio de responsabilidade partilhada, o Director Geral e o Secretário Executivo são Administradores Gerais. As suas operações ficam registadas e são visíveis para auditoria; palavras-passe nunca são expostas.
      </div>
    </div>
  );
}
