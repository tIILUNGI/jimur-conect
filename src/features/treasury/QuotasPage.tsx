import { useCallback, useEffect, useMemo, useState } from 'react';
import { HandCoins, Users, CheckCircle2, Clock3, Search, Check, X, AlertTriangle } from 'lucide-react';
import { api } from '../../lib/api';
import { useAuth } from '../authentication/AuthContext';
import { ModuleHeader } from '../../components/ui/ModuleHeader';
import { Panel } from '../../components/ui/Panel';
import { StatCard } from '../../components/ui/StatCard';
import { EmptyState } from '../../components/ui/EmptyState';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { kz, formatDate } from '../../lib/format';

type QuotaRow = {
  id: string;
  fullName: string;
  memberNumber?: string | null;
  memberCategory?: string | null;
  classGroup?: { id: string; name: string } | null;
  amount: number;
  paid: boolean;
  payment?: { id: string; amount: number; paidAt: string; note?: string | null } | null;
};

const GENERAL_QUOTA = 250;
const BOARD_QUOTA = 500;

function isBoard(category?: string | null) {
  return /corpo\s*directivo|corpo\s*diretivo|directivo|diretivo|dire[cç][aã]o/i.test(category || '');
}

export function QuotasPage() {
  const { user } = useAuth();
  const canManage = !!user?.permissions.includes('finance.manage');
  const [year, setYear] = useState(new Date().getFullYear());
  const [rows, setRows] = useState<QuotaRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'ALL' | 'PAID' | 'PENDING' | 'BOARD'>('ALL');
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.get('/quotas', { params: { year } });
      setRows(Array.isArray(data) ? data : []);
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Não foi possível carregar as quotas.');
    } finally {
      setLoading(false);
    }
  }, [year]);

  useEffect(() => { void load(); }, [load]);

  async function markPaid(memberId: string) {
    setBusyId(memberId);
    setError(null);
    setNotice(null);
    try {
      await api.post(`/quotas/${memberId}/pay`, { year });
      setNotice('Quota marcada como paga e registada na tesouraria.');
      await load();
    } catch (e: any) {
      const msg = e?.response?.data?.message;
      setError(Array.isArray(msg) ? msg.join(' ') : msg || 'Erro ao registar pagamento da quota.');
    } finally {
      setBusyId(null);
    }
  }

  async function undo(memberId: string) {
    if (!confirm('Remover o registo de pagamento desta quota? O movimento financeiro associado também será removido.')) return;
    setBusyId(memberId);
    setError(null);
    setNotice(null);
    try {
      await api.delete(`/quotas/${memberId}/${year}`);
      setNotice('Pagamento da quota removido.');
      await load();
    } catch (e: any) {
      const msg = e?.response?.data?.message;
      setError(Array.isArray(msg) ? msg.join(' ') : msg || 'Erro ao remover pagamento.');
    } finally {
      setBusyId(null);
    }
  }

  const paid = rows.filter((r) => r.paid);
  const pending = rows.filter((r) => !r.paid);
  const totalReceived = paid.reduce((s, r) => s + Number(r.payment?.amount ?? r.amount ?? 0), 0);
  const totalExpected = rows.reduce((s, r) => s + Number(r.amount || 0), 0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      const matchesQuery = !q || `${r.fullName} ${r.memberNumber || ''} ${r.memberCategory || ''} ${r.classGroup?.name || ''}`.toLowerCase().includes(q);
      const matchesFilter =
        filter === 'ALL' ? true :
        filter === 'PAID' ? r.paid :
        filter === 'PENDING' ? !r.paid :
        isBoard(r.memberCategory);
      return matchesQuery && matchesFilter;
    });
  }, [rows, query, filter]);

  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - 1 + i);

  return (
    <div className="space-y-6">
      <ModuleHeader
        icon={HandCoins}
        eyebrow="Tesouraria"
        title="Quotas dos membros"
        subtitle="Lista de membros da organização (registados pelo Secretariado). Marque as quotas pagas para validar e registar automaticamente a receita."
        actions={
          <div className="flex items-center gap-2">
            <label className="text-[11px] font-medium text-slate-500">Ano</label>
            <select value={year} onChange={(e) => setYear(Number(e.target.value))} className="rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-sm">
              {years.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
        }
      />

      {notice && <div className="rounded-xl border border-emerald-200/80 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</div>}
      {error && <div className="rounded-xl border border-red-200/80 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Membros (activos)" value={rows.length} hint={`Ano ${year}`} icon={Users} tone="emerald" loading={loading} />
        <StatCard label="Quotas pagas" value={paid.length} hint={rows.length ? `${Math.round((paid.length / rows.length) * 100)}% dos membros` : '—'} icon={CheckCircle2} tone="sky" loading={loading} />
        <StatCard label="Quotas pendentes" value={pending.length} hint="Por regularizar" icon={Clock3} tone="amber" loading={loading} />
        <StatCard label="Total arrecadado" value={kz(totalReceived)} hint={`Previsto ${kz(totalExpected)}`} icon={HandCoins} tone="violet" loading={loading} />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-[var(--border)] bg-white p-4 shadow-[var(--shadow-sm)]">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">Valores de quota ({year})</p>
          <div className="mt-3 flex flex-wrap gap-3">
            <div className="rounded-xl bg-slate-50 px-3 py-2">
              <p className="text-[10px] font-medium text-slate-500">Juventude (geral)</p>
              <p className="text-lg font-bold text-slate-900">{kz(GENERAL_QUOTA)}</p>
            </div>
            <div className="rounded-xl bg-amber-50 px-3 py-2">
              <p className="text-[10px] font-medium text-amber-700">Corpo Directivo</p>
              <p className="text-lg font-bold text-amber-900">{kz(BOARD_QUOTA)}</p>
            </div>
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-slate-500">A categoria “Corpo Directivo” é identificada pela categoria do membro no cadastro. Membros sem essa categoria usam a quota geral.</p>
        </div>
        <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-200/70 bg-emerald-50/60 p-4 text-[11.5px] leading-relaxed text-emerald-900/80">
          <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-emerald-700" />
          <span>Ao marcar <strong>Pago</strong>, o sistema regista automaticamente a receita em <strong>Movimentos</strong> (categoria “Quotas”) com o nome do membro — sem registo duplicado manual.</span>
        </div>
      </div>

      <Panel
        title="Mapa de quotas"
        subtitle={`${filtered.length} membro(s) listado(s)`}
        bodyClassName="p-0"
        action={
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { key: 'ALL', label: 'Todos' },
              { key: 'PENDING', label: 'Pendentes' },
              { key: 'PAID', label: 'Pagos' },
              { key: 'BOARD', label: 'Corpo Directivo' },
            ].map((item) => (
              <button key={item.key} onClick={() => setFilter(item.key as typeof filter)} className={`rounded-lg px-2.5 py-1 text-[10.5px] font-semibold transition ${filter === item.key ? 'bg-[var(--primary)] text-white' : 'bg-slate-100 text-slate-500'}`}>{item.label}</button>
            ))}
          </div>
        }
      >
        <div className="border-b border-slate-100 p-4">
          <div className="relative max-w-sm">
            <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input className="pl-9" placeholder="Pesquisar membro, nº ou categoria..." value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
        </div>

        {loading ? (
          <div className="space-y-2 p-4">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-12 animate-pulse rounded-xl bg-slate-50" />)}</div>
        ) : rows.length === 0 ? (
          <div className="p-5">
            <EmptyState icon={Users} title="Nenhum membro activo encontrado" description="As quotas são calculadas sobre os membros activos registados pelo Secretariado Executivo (Membros). Quando houver membros cadastrados, eles aparecerão aqui para validação de pagamento." compact />
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-5"><EmptyState icon={Search} title="Sem resultados" description="Nenhum membro corresponde aos filtros seleccionados." compact /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-[760px]">
              <thead>
                <tr>
                  <th>Membro</th>
                  <th>Categoria</th>
                  <th>Classe</th>
                  <th className="text-right">Quota</th>
                  <th>Estado ({year})</th>
                  <th className="text-right">Acção</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => {
                  const board = isBoard(r.memberCategory);
                  return (
                    <tr key={r.id}>
                      <td>
                        <div className="min-w-0">
                          <p className="truncate text-[12px] font-medium text-slate-800">{r.fullName}</p>
                          <p className="text-[10px] text-slate-400">{r.memberNumber ? `Nº ${r.memberNumber}` : 'Sem nº'}</p>
                        </div>
                      </td>
                      <td className="text-[11px]">
                        {r.memberCategory ? (
                          <span className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${board ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'}`}>
                            {r.memberCategory}
                          </span>
                        ) : <span className="text-slate-400">—</span>}
                      </td>
                      <td className="text-[11px] text-slate-500">{r.classGroup?.name || '—'}</td>
                      <td className="text-right text-[12px] font-semibold text-slate-800">{kz(r.amount)}</td>
                      <td>
                        {r.paid ? (
                          <div>
                            <Badge tone="green">Pago</Badge>
                            {r.payment?.paidAt && <p className="mt-0.5 text-[10px] text-slate-400">{formatDate(r.payment.paidAt)}</p>}
                          </div>
                        ) : (
                          <Badge tone="amber">Pendente</Badge>
                        )}
                      </td>
                      <td className="text-right">
                        {canManage ? (
                          r.paid ? (
                            <button
                              onClick={() => void undo(r.id)}
                              disabled={busyId === r.id}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-[10.5px] font-semibold text-slate-500 transition hover:bg-slate-50 disabled:opacity-50"
                              title="Remover pagamento"
                            >
                              <X size={12} /> Desfazer
                            </button>
                          ) : (
                            <button
                              onClick={() => void markPaid(r.id)}
                              disabled={busyId === r.id}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[10.5px] font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                            >
                              <Check size={12} /> {busyId === r.id ? 'A registar...' : 'Marcar pago'}
                            </button>
                          )
                        ) : (
                          <span className="text-[10px] text-slate-400">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-[11.5px] leading-relaxed text-amber-800">
        <AlertTriangle size={14} className="mt-0.5 shrink-0" />
        <span>Para membros do <strong>Corpo Directivo</strong> pagarem a quota de {kz(BOARD_QUOTA)}, a categoria do membro deve estar registada como “Corpo Directivo” no cadastro de membros (Secretariado). Caso contrário, aplica-se a quota geral de {kz(GENERAL_QUOTA)}.</span>
      </div>
    </div>
  );
}
