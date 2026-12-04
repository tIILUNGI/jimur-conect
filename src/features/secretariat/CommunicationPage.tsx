import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Megaphone, Plus, Mail, Send, Inbox, Archive, CheckCircle2, Clock3, FolderOpen, ArrowUpRight } from 'lucide-react';
import { api } from '../../lib/api';
import { useAuth } from '../authentication/AuthContext';
import { ModuleHeader } from '../../components/ui/ModuleHeader';
import { Panel } from '../../components/ui/Panel';
import { StatCard } from '../../components/ui/StatCard';
import { EmptyState } from '../../components/ui/EmptyState';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge, BadgeTone } from '../../components/ui/Badge';
import { formatDate } from '../../lib/format';

const STATUS_TONE: Record<string, BadgeTone> = { PENDING: 'amber', IN_PROGRESS: 'blue', COMPLETED: 'green', ARCHIVED: 'default' };
const STATUS_LABEL: Record<string, string> = { PENDING: 'Pendente', IN_PROGRESS: 'Em curso', COMPLETED: 'Concluída', ARCHIVED: 'Arquivada' };

export function CommunicationPage() {
  const { user } = useAuth();
  const canManage = !!user?.permissions.includes('secretariat.manage');
  const [items, setItems] = useState<any[]>([]);
  const [documents, setDocuments] = useState<any[]>([]);
  const [filter, setFilter] = useState<'ALL' | 'INCOMING' | 'OUTGOING'>('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ type: 'INCOMING', subject: '', reference: '', sender: '', recipient: '', responsible: '', date: '', notes: '' });

  async function load() {
    setError(null);
    try {
      const [correspondence, documentResponse] = await Promise.allSettled([api.get('/correspondence'), api.get('/documents')]);
      if (correspondence.status === 'fulfilled') setItems(Array.isArray(correspondence.value.data) ? correspondence.value.data : []);
      if (documentResponse.status === 'fulfilled') setDocuments(Array.isArray(documentResponse.value.data) ? documentResponse.value.data : []);
      if (correspondence.status === 'rejected') setError('Não foi possível carregar a correspondência institucional.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void load(); }, []);

  async function create(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    try {
      await api.post('/correspondence', { ...form, reference: form.reference || undefined, sender: form.sender || undefined, recipient: form.recipient || undefined, notes: form.notes || undefined });
       setForm({ type: 'INCOMING', subject: '', reference: '', sender: '', recipient: '', responsible: '', date: '', notes: '' });
      setShowForm(false);
      setNotice('Registo de correspondência criado.');
      await load();
    } catch (e: any) {
      const message = e?.response?.data?.message;
      setError(Array.isArray(message) ? message.join(' ') : message || 'Erro ao registar correspondência.');
    }
  }

  async function setStatus(item: any, status: string) {
    setError(null);
    try {
      await api.patch(`/correspondence/${item.id}`, { status });
      await load();
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Erro ao actualizar a correspondência.');
    }
  }

  const stats = useMemo(() => ({
    total: items.length,
    incoming: items.filter((item) => item.type === 'INCOMING').length,
    outgoing: items.filter((item) => item.type === 'OUTGOING').length,
    pending: items.filter((item) => item.status === 'PENDING' || item.status === 'IN_PROGRESS').length,
    documents: documents.length,
  }), [items, documents]);

  const filtered = filter === 'ALL' ? items : items.filter((item) => item.type === filter);

  return (
    <div className="space-y-6">
      <ModuleHeader
        icon={Megaphone}
        eyebrow="Comunicação institucional"
        title="Correspondência e comunicação"
        subtitle="Registo de entradas e saídas, despacho de expediente e ligação ao arquivo documental da JIMUR."
        meta={<><span className="inline-flex items-center gap-1.5"><Inbox size={12} /> {stats.incoming} entradas</span><span className="inline-flex items-center gap-1.5"><Send size={12} /> {stats.outgoing} saídas</span><span className="inline-flex items-center gap-1.5"><FolderOpen size={12} /> {stats.documents} documentos</span></>}
        actions={canManage && <Button onClick={() => setShowForm((value) => !value)}>{showForm ? 'Fechar' : <><Plus size={16} /> Registar expediente</>}</Button>}
      />

      {notice && <div className="rounded-xl border border-emerald-200/80 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</div>}
      {error && <div className="rounded-xl border border-red-200/80 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Expediente total" value={stats.total} hint="Entradas e saídas registadas" icon={Mail} tone="emerald" loading={loading} />
        <StatCard label="Pendentes de resposta" value={stats.pending} hint="Requerem seguimento" icon={Clock3} tone="amber" loading={loading} />
        <StatCard label="Correspondência expedida" value={stats.outgoing} hint="Comunicações enviadas" icon={Send} tone="sky" loading={loading} />
        <StatCard label="Arquivo documental" value={stats.documents} hint="Documentos catalogados" icon={FolderOpen} tone="violet" loading={loading} />
      </div>

      {showForm && canManage && (
        <Panel title="Registar correspondência" subtitle="Entrada ou saída de expediente institucional.">
          <form onSubmit={create} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <select value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })}>
              <option value="INCOMING">Entrada</option>
              <option value="OUTGOING">Saída</option>
            </select>
            <Input placeholder="Assunto *" value={form.subject} onChange={(event) => setForm({ ...form, subject: event.target.value })} required />
            <Input placeholder="Referência" value={form.reference} onChange={(event) => setForm({ ...form, reference: event.target.value })} />
            <Input placeholder="Remetente" value={form.sender} onChange={(event) => setForm({ ...form, sender: event.target.value })} />
            <Input placeholder="Destinatário" value={form.recipient} onChange={(event) => setForm({ ...form, recipient: event.target.value })} />
            <Input placeholder="Responsável pelo seguimento" value={form.responsible} onChange={(event) => setForm({ ...form, responsible: event.target.value })} />
            <Input type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} required />
            <Input className="sm:col-span-2" placeholder="Notas / despacho" value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} />
            <div className="flex gap-2">
              <Button type="submit">Guardar registo</Button>
              <Button type="button" variant="ghost" onClick={() => setShowForm(false)}>Cancelar</Button>
            </div>
          </form>
        </Panel>
      )}

      <div className="grid gap-4 xl:grid-cols-[1fr_320px]">
        <Panel
          title="Livro de expediente"
          subtitle="Correspondência recebida e expedida"
          bodyClassName="p-0"
          action={
            <div className="flex gap-1 rounded-lg bg-slate-100 p-0.5">
              {[{ key: 'ALL', label: 'Todas' }, { key: 'INCOMING', label: 'Entrada' }, { key: 'OUTGOING', label: 'Saída' }].map((item) => (
                <button
                  key={item.key}
                  onClick={() => setFilter(item.key as typeof filter)}
                  className={`rounded-md px-2.5 py-1 text-[10.5px] font-semibold transition ${filter === item.key ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'}`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          }
        >
          {loading ? (
            <div className="space-y-2 p-4">{Array.from({ length: 4 }).map((_, index) => <div key={index} className="h-14 animate-pulse rounded-xl bg-slate-50" />)}</div>
          ) : filtered.length === 0 ? (
            <div className="p-5"><EmptyState icon={Mail} title="Sem correspondência registada" description="Registe entradas e saídas para manter o expediente sob controlo." compact /></div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filtered.map((item) => (
                <div key={item.id} className="flex flex-col gap-2 px-5 py-3.5 transition hover:bg-slate-50/60 sm:flex-row sm:items-center">
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${item.type === 'INCOMING' ? 'bg-sky-50 text-sky-700' : 'bg-emerald-50 text-emerald-700'}`}>
                    {item.type === 'INCOMING' ? <Inbox size={15} /> : <Send size={15} />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-[12.5px] font-semibold text-slate-800">{item.subject}</p>
                      <Badge tone={STATUS_TONE[item.status] || 'default'}>{STATUS_LABEL[item.status] || item.status}</Badge>
                    </div>
                    <p className="mt-0.5 truncate text-[10.5px] text-slate-400">
                      {item.reference ? `${item.reference} · ` : ''}
                       {item.type === 'INCOMING' ? item.sender || 'Remetente não indicado' : item.recipient || 'Destinatário não indicado'}
                       {' · '}{formatDate(item.date)}{item.responsible ? ` · Resp.: ${item.responsible}` : ''}
                    </p>
                  </div>
                  {canManage && (
                    <div className="flex shrink-0 gap-1.5">
                      {item.status === 'PENDING' && <Button variant="ghost" className="px-2 py-1 text-[10.5px]" onClick={() => void setStatus(item, 'IN_PROGRESS')}>Iniciar</Button>}
                      {item.status !== 'COMPLETED' && item.status !== 'ARCHIVED' && <Button variant="ghost" className="px-2 py-1 text-[10.5px]" onClick={() => void setStatus(item, 'COMPLETED')}><CheckCircle2 size={12} /> Concluir</Button>}
                      {item.status === 'COMPLETED' && <Button variant="ghost" className="px-2 py-1 text-[10.5px]" onClick={() => void setStatus(item, 'ARCHIVED')}><Archive size={12} /> Arquivar</Button>}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </Panel>

        <div className="space-y-4">
          <Panel title="Arquivo documental" subtitle="Últimos documentos" action={<Link to="/app/documentos" className="text-[11px] font-semibold text-[var(--primary)] hover:underline">Abrir</Link>}>
            {documents.length === 0 ? (
              <EmptyState icon={FolderOpen} title="Arquivo vazio" description="Organize actas, declarações e comprovativos." compact />
            ) : (
              <div className="space-y-2">
                {documents.slice(0, 5).map((document) => (
                  <div key={document.id} className="flex items-start gap-2.5 rounded-xl border border-slate-100 bg-slate-50/50 px-3 py-2.5">
                    <FolderOpen size={14} className="mt-0.5 shrink-0 text-slate-400" />
                    <div className="min-w-0">
                      <p className="truncate text-[11.5px] font-semibold text-slate-700">{document.title}</p>
                      <p className="truncate text-[10px] text-slate-400">{document.category} · {formatDate(document.createdAt)}</p>
                    </div>
                  </div>
                ))}
                <Link to="/app/documentos" className="flex items-center justify-center gap-1 pt-1 text-[11px] font-semibold text-[var(--primary)] hover:underline">Ver arquivo completo <ArrowUpRight size={12} /></Link>
              </div>
            )}
          </Panel>

          <div className="rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50 to-white p-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-700/70">Boa prática</p>
            <p className="mt-2 text-[12px] leading-relaxed text-emerald-900/80">
              Registe a referência, o remetente e o destino de cada comunicação. O histórico fica disponível para auditoria e para o Secretariado Executivo.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
