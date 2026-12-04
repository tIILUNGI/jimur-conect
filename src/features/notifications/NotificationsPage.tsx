import { useEffect, useMemo, useState } from 'react';
import { Bell, CheckCheck, Inbox, Clock3, CircleDot, Search, Megaphone } from 'lucide-react';
import { api } from '../../lib/api';
import { ModuleHeader } from '../../components/ui/ModuleHeader';
import { Panel } from '../../components/ui/Panel';
import { StatCard } from '../../components/ui/StatCard';
import { EmptyState } from '../../components/ui/EmptyState';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { formatDateTime, relativeTime } from '../../lib/format';

export function NotificationsPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'ALL' | 'UNREAD'>('ALL');
  const [query, setQuery] = useState('');
  const [saving, setSaving] = useState(false);

  async function load() {
    setError(null);
    try {
      const { data } = await api.get('/notifications');
      setItems(Array.isArray(data) ? data : []);
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Erro ao carregar notificações.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void load(); }, []);

  async function markRead(id: string) {
    try {
      await api.post(`/notifications/${id}/read`);
      setItems((current) => current.map((item) => item.id === id ? { ...item, status: 'READ' } : item));
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Erro ao marcar notificação.');
    }
  }

  async function markAll() {
    setSaving(true);
    setError(null);
    try {
      await api.post('/notifications/read-all');
      await load();
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Erro ao marcar notificações.');
    } finally {
      setSaving(false);
    }
  }

  const unread = items.filter((item) => item.status === 'UNREAD').length;
  const filtered = useMemo(() => items.filter((item) => {
    const matchesFilter = filter === 'ALL' || item.status === 'UNREAD';
    const matchesQuery = `${item.title} ${item.message}`.toLowerCase().includes(query.trim().toLowerCase());
    return matchesFilter && matchesQuery;
  }), [items, filter, query]);

  return (
    <div className="space-y-6">
      <ModuleHeader
        icon={Bell}
        eyebrow="Centro de alertas"
        title="Notificações"
        subtitle="Avisos do sistema, aprovações, atribuições e comunicações dirigidas ao seu perfil."
        actions={<Button variant="secondary" onClick={() => void markAll()} disabled={saving || unread === 0}>{saving ? 'A actualizar...' : <><CheckCheck size={15} /> Marcar todas como lidas</>}</Button>}
      />

      {error && <div className="rounded-xl border border-red-200/80 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="grid gap-3.5 sm:grid-cols-3">
        <StatCard label="Total" value={items.length} hint="Notificações recebidas" icon={Inbox} tone="emerald" loading={loading} />
        <StatCard label="Não lidas" value={unread} hint="Requerem atenção" icon={CircleDot} tone="amber" loading={loading} />
        <StatCard label="Lidas" value={items.length - unread} hint="Já consultadas" icon={CheckCheck} tone="sky" loading={loading} />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-sm flex-1">
          <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input className="pl-9" placeholder="Pesquisar notificação..." value={query} onChange={(event) => setQuery(event.target.value)} />
        </div>
        <div className="flex gap-1 rounded-lg bg-slate-100 p-0.5">
          {[{ key: 'ALL', label: 'Todas' }, { key: 'UNREAD', label: `Não lidas${unread ? ` (${unread})` : ''}` }].map((item) => (
            <button key={item.key} onClick={() => setFilter(item.key as typeof filter)} className={`rounded-md px-3 py-1.5 text-[11px] font-semibold transition ${filter === item.key ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'}`}>
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <Panel title="Caixa de entrada" subtitle={`${filtered.length} notificação(ões)`} bodyClassName="p-0">
        {loading ? (
          <div className="space-y-2 p-4">{Array.from({ length: 5 }).map((_, index) => <div key={index} className="h-16 animate-pulse rounded-xl bg-slate-50" />)}</div>
        ) : filtered.length === 0 ? (
          <div className="p-5"><EmptyState icon={Bell} title="Sem notificações" description={filter === 'UNREAD' ? 'Não existem notificações por ler.' : 'Quando houver novidades, aparecerão nesta caixa.'} /></div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filtered.map((item) => {
              const isUnread = item.status === 'UNREAD';
              return (
                <div key={item.id} className={`flex flex-col gap-2 px-5 py-4 transition hover:bg-slate-50/60 sm:flex-row sm:items-start ${isUnread ? 'bg-emerald-50/20' : ''}`}>
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${isUnread ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-400'}`}>
                    <Megaphone size={15} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className={`text-[12.5px] ${isUnread ? 'font-semibold text-slate-900' : 'font-medium text-slate-600'}`}>{item.title}</p>
                      {isUnread && <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />}
                    </div>
                    <p className="mt-1 text-[11.5px] leading-relaxed text-slate-500">{item.message}</p>
                    <p className="mt-1.5 flex items-center gap-1 text-[10px] text-slate-400"><Clock3 size={10} /> {relativeTime(item.createdAt)} · {formatDateTime(item.createdAt)}</p>
                  </div>
                  {isUnread && <Button variant="ghost" className="shrink-0 self-start px-2.5 py-1 text-[10.5px]" onClick={() => void markRead(item.id)}>Marcar lida</Button>}
                </div>
              );
            })}
          </div>
        )}
      </Panel>
    </div>
  );
}
