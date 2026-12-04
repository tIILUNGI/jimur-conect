import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CalendarCheck2, ClipboardList, CheckCircle2, Clock3, AlertTriangle, Plus, Search, X,
  ThumbsUp, RotateCcw, Target, CalendarDays, Megaphone, ListChecks,
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';
import { api } from '../../lib/api';
import { useAuth } from '../authentication/AuthContext';
import { ModuleHeader } from '../../components/ui/ModuleHeader';
import { Panel } from '../../components/ui/Panel';
import { StatCard } from '../../components/ui/StatCard';
import { EmptyState } from '../../components/ui/EmptyState';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge, BadgeTone } from '../../components/ui/Badge';
import { formatDate, percent } from '../../lib/format';

const REVIEW_TONE: Record<string, BadgeTone> = { VALIDATED: 'green', RETURNED: 'red', SUBMITTED: 'amber', DRAFT: 'default' };
const REVIEW_LABEL: Record<string, string> = { VALIDATED: 'Aprovada', RETURNED: 'Devolvida', SUBMITTED: 'Aguarda aprovação', DRAFT: 'Rascunho' };
const EXEC_TONE: Record<string, BadgeTone> = { REALIZED: 'green', NOT_REALIZED: 'red', PENDING: 'amber' };
const EXEC_LABEL: Record<string, string> = { REALIZED: 'Realizada', NOT_REALIZED: 'Não realizada', PENDING: 'Pendente' };

export function ActivitiesPage() {
  const { user } = useAuth();
  const canReview = !!user?.permissions.includes('activities.review');
  const canManage = !!user?.permissions.includes('activities.manage');
  const [searchParams] = useSearchParams();
  const committeeFilter = searchParams.get('committeeId') || '';
  const [items, setItems] = useState<any[]>([]);
  const [committees, setCommittees] = useState<any[]>([]);
  const [programs, setPrograms] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [showForm, setShowForm] = useState(false);
  const [showProgramForm, setShowProgramForm] = useState(false);
  const [showStatusForm, setShowStatusForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ committeeId: committeeFilter, programId: '', title: '', type: 'PLANNED', plannedDate: '', objective: '', target: '' });
  const [statusForm, setStatusForm] = useState<any>({ id: '', status: 'REALIZED', effectiveDate: '', resultSummary: '', objectiveCompletion: '', nonRealizationReason: '' });
  const [pForm, setPForm] = useState({ title: '', type: 'ANNUAL', year: new Date().getFullYear(), semester: 1, description: '', status: 'PUBLISHED' });

  const load = useCallback(async () => {
    setError(null);
    try {
      const [activityResponse, committeeResponse, programResponse] = await Promise.all([
        api.get('/activities', { params: committeeFilter ? { committeeId: committeeFilter } : undefined }),
        api.get('/committees'),
        api.get('/activities/programs'),
      ]);
      setItems(Array.isArray(activityResponse.data) ? activityResponse.data : []);
      setCommittees(Array.isArray(committeeResponse.data) ? committeeResponse.data : []);
      setPrograms(Array.isArray(programResponse.data) ? programResponse.data : []);
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Erro ao carregar actividades.');
    } finally {
      setLoading(false);
    }
  }, [committeeFilter]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => { setForm((current) => ({ ...current, committeeId: committeeFilter || current.committeeId })); }, [committeeFilter]);

  async function create(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      await api.post('/activities', { ...form, plannedDate: form.plannedDate || undefined, programId: form.programId || undefined });
      setNotice(canReview ? 'Actividade criada e aprovada.' : 'Actividade criada e enviada para aprovação.');
      setForm({ committeeId: committeeFilter, programId: '', title: '', type: 'PLANNED', plannedDate: '', objective: '', target: '' });
      setShowForm(false);
      await load();
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Erro ao criar actividade.');
    } finally {
      setSaving(false);
    }
  }

  async function createProgram(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      await api.post('/activities/programs', { ...pForm, year: Number(pForm.year), semester: pForm.type === 'SEMESTRAL' ? Number(pForm.semester) : undefined });
      setNotice('Programa de actividades criado.');
      setPForm({ title: '', type: 'ANNUAL', year: new Date().getFullYear(), semester: 1, description: '', status: 'PUBLISHED' });
      setShowProgramForm(false);
      await load();
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Erro ao criar programa.');
    } finally {
      setSaving(false);
    }
  }

  async function review(id: string, reviewStatus: 'VALIDATED' | 'RETURNED') {
    setError(null);
    setNotice(null);
    try {
      await api.post(`/activities/${id}/review-status`, { reviewStatus });
      setNotice(reviewStatus === 'VALIDATED' ? 'Actividade aprovada.' : 'Actividade devolvida para revisão.');
      await load();
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Erro ao actualizar a revisão.');
    }
  }

  async function changeStatus(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const payload: any = { status: statusForm.status };
      if (statusForm.status === 'REALIZED') {
        payload.effectiveDate = statusForm.effectiveDate;
        payload.resultSummary = statusForm.resultSummary;
        payload.objectiveCompletion = Number(statusForm.objectiveCompletion);
      }
      if (statusForm.status === 'NOT_REALIZED') payload.nonRealizationReason = statusForm.nonRealizationReason;
      await api.post(`/activities/${statusForm.id}/execution-status`, payload);
      setNotice('Estado de execução actualizado.');
      setStatusForm({ id: '', status: 'REALIZED', effectiveDate: '', resultSummary: '', objectiveCompletion: '', nonRealizationReason: '' });
      setShowStatusForm(false);
      await load();
    } catch (e: any) {
      const message = e?.response?.data?.message;
      setError(Array.isArray(message) ? message.join(' ') : message || 'Erro ao actualizar o estado.');
    } finally {
      setSaving(false);
    }
  }

  const stats = useMemo(() => ({
    total: items.length,
    submitted: items.filter((item) => item.reviewStatus === 'SUBMITTED').length,
    validated: items.filter((item) => item.reviewStatus === 'VALIDATED').length,
    realized: items.filter((item) => item.executionStatus === 'REALIZED').length,
    pending: items.filter((item) => item.executionStatus === 'PENDING').length,
    notRealized: items.filter((item) => item.executionStatus === 'NOT_REALIZED').length,
  }), [items]);

  const execution = percent(stats.realized, stats.total);
  const chartData = [
    { name: 'Pendentes', value: stats.pending, fill: '#d97706' },
    { name: 'Realizadas', value: stats.realized, fill: '#1a6b57' },
    { name: 'Não realizadas', value: stats.notRealized, fill: '#dc2626' },
  ];

  const filtered = items.filter((activity) => {
    const haystack = `${activity.title} ${activity.committee?.name || ''} ${activity.program?.title || ''}`.toLowerCase();
    const matchesQuery = haystack.includes(query.trim().toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || activity.executionStatus === statusFilter;
    return matchesQuery && matchesStatus;
  });

  const validatedItems = items.filter((activity) => activity.reviewStatus === 'VALIDATED');

  return (
    <div className="space-y-6">
      <ModuleHeader
        icon={CalendarCheck2}
        eyebrow="Programação institucional"
        title="Actividades e programas"
        subtitle="Programas anuais e semestrais do Secretariado Executivo e actividades das secretarias. As actividades das comissões aguardam aprovação antes da execução."
        meta={
          <>
            <span className="inline-flex items-center gap-1.5"><ListChecks size={12} /> {programs.length} programas</span>
            <span className="inline-flex items-center gap-1.5"><Clock3 size={12} /> {stats.submitted} aguardam aprovação</span>
            <span className="inline-flex items-center gap-1.5"><Target size={12} /> {execution}% de execução</span>
          </>
        }
        actions={
          <>
            {canReview && <Button variant="secondary" onClick={() => setShowProgramForm((value) => !value)}>{showProgramForm ? <><X size={15} /> Fechar</> : <><Megaphone size={15} /> Programa</>}</Button>}
            {canManage && <Button onClick={() => setShowForm((value) => !value)}>{showForm ? <><X size={15} /> Fechar</> : <><Plus size={16} /> Nova actividade</>}</Button>}
          </>
        }
      />

      {notice && <div className="rounded-xl border border-emerald-200/80 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</div>}
      {error && <div className="rounded-xl border border-red-200/80 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Actividades registadas" value={stats.total} hint={`${programs.length} programas de suporte`} icon={ClipboardList} tone="emerald" loading={loading} />
        <StatCard label="Aguardam aprovação" value={stats.submitted} hint="Submetidas pelas comissões" icon={Clock3} tone="amber" loading={loading} />
        <StatCard label="Aprovadas" value={stats.validated} hint="Prontas para execução" icon={CheckCircle2} tone="sky" loading={loading} />
        <StatCard label="Realizadas" value={stats.realized} hint={`${execution}% do total`} icon={CalendarCheck2} tone="violet" loading={loading} />
      </div>

      {showProgramForm && canReview && (
        <Panel title="Criar programa de actividades" subtitle="Programa anual ou semestral do Secretariado Executivo.">
          <form onSubmit={createProgram} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <Input className="lg:col-span-2" placeholder="Título do programa *" value={pForm.title} onChange={(event) => setPForm({ ...pForm, title: event.target.value })} required />
            <select value={pForm.type} onChange={(event) => setPForm({ ...pForm, type: event.target.value })}>
              <option value="ANNUAL">Anual</option>
              <option value="SEMESTRAL">Semestral</option>
            </select>
            <Input type="number" min={2000} max={2100} value={pForm.year} onChange={(event) => setPForm({ ...pForm, year: Number(event.target.value) })} required />
            {pForm.type === 'SEMESTRAL' && (
              <select value={pForm.semester} onChange={(event) => setPForm({ ...pForm, semester: Number(event.target.value) })}>
                <option value={1}>1º Semestre</option>
                <option value={2}>2º Semestre</option>
              </select>
            )}
            <select value={pForm.status} onChange={(event) => setPForm({ ...pForm, status: event.target.value })}>
              <option value="DRAFT">Rascunho</option>
              <option value="PUBLISHED">Publicado</option>
              <option value="CLOSED">Fechado</option>
            </select>
            <Input className="lg:col-span-2" placeholder="Descrição" value={pForm.description} onChange={(event) => setPForm({ ...pForm, description: event.target.value })} />
            <div className="flex gap-2 lg:col-span-3">
              <Button type="submit" disabled={saving}>{saving ? 'A guardar...' : 'Guardar programa'}</Button>
              <Button type="button" variant="ghost" onClick={() => setShowProgramForm(false)}>Cancelar</Button>
            </div>
          </form>
        </Panel>
      )}

      {showForm && canManage && (
        <Panel title="Nova actividade" subtitle="A actividade será registada na secretaria seleccionada.">
          <form onSubmit={create} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <select value={form.committeeId} onChange={(event) => setForm({ ...form, committeeId: event.target.value })} required>
              <option value="">Secretaria / comissão *</option>
              {committees.map((committee) => <option key={committee.id} value={committee.id}>{committee.name}</option>)}
            </select>
            <select value={form.programId} onChange={(event) => setForm({ ...form, programId: event.target.value })}>
              <option value="">Programa (opcional)</option>
              {programs.map((program) => <option key={program.id} value={program.id}>{program.title}</option>)}
            </select>
            <Input placeholder="Título *" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} required />
            <select value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })}>
              <option value="PLANNED">Programada</option>
              <option value="ADDITIONAL">Adicional</option>
            </select>
            <Input type="date" value={form.plannedDate} onChange={(event) => setForm({ ...form, plannedDate: event.target.value })} />
            <Input placeholder="Objectivo" value={form.objective} onChange={(event) => setForm({ ...form, objective: event.target.value })} />
            <Input placeholder="Meta" value={form.target} onChange={(event) => setForm({ ...form, target: event.target.value })} />
            <p className="self-center text-[10.5px] text-slate-400 lg:col-span-2">{canReview ? 'Como revisor, a actividade será criada como aprovada.' : 'A actividade será submetida para aprovação.'}</p>
            <div className="flex gap-2 lg:col-span-3">
              <Button type="submit" disabled={saving}>{saving ? 'A criar...' : 'Criar actividade'}</Button>
              <Button type="button" variant="ghost" onClick={() => setShowForm(false)}>Cancelar</Button>
            </div>
          </form>
        </Panel>
      )}

      {showStatusForm && canManage && (
        <Panel title="Actualizar execução" subtitle="Apenas actividades aprovadas podem ser actualizadas.">
          <form onSubmit={changeStatus} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <select value={statusForm.id} onChange={(event) => setStatusForm({ ...statusForm, id: event.target.value })} required>
              <option value="">Seleccionar actividade *</option>
              {validatedItems.map((activity) => <option key={activity.id} value={activity.id}>{activity.title}</option>)}
            </select>
            <select value={statusForm.status} onChange={(event) => setStatusForm({ ...statusForm, status: event.target.value })}>
              <option value="REALIZED">Realizada</option>
              <option value="NOT_REALIZED">Não realizada</option>
              <option value="PENDING">Pendente</option>
            </select>
            {statusForm.status === 'REALIZED' && (
              <>
                <Input type="date" value={statusForm.effectiveDate} onChange={(event) => setStatusForm({ ...statusForm, effectiveDate: event.target.value })} required />
                <Input placeholder="Resumo / resultado *" value={statusForm.resultSummary} onChange={(event) => setStatusForm({ ...statusForm, resultSummary: event.target.value })} required />
                <Input type="number" min={0} max={100} placeholder="Cumprimento % *" value={statusForm.objectiveCompletion} onChange={(event) => setStatusForm({ ...statusForm, objectiveCompletion: event.target.value })} required />
              </>
            )}
            {statusForm.status === 'NOT_REALIZED' && (
              <Input className="lg:col-span-2" placeholder="Justificação obrigatória *" value={statusForm.nonRealizationReason} onChange={(event) => setStatusForm({ ...statusForm, nonRealizationReason: event.target.value })} required />
            )}
            <div className="flex gap-2 lg:col-span-3">
              <Button type="submit" disabled={saving}>{saving ? 'A guardar...' : 'Actualizar estado'}</Button>
              <Button type="button" variant="ghost" onClick={() => setShowStatusForm(false)}>Cancelar</Button>
            </div>
          </form>
        </Panel>
      )}

      <div className="grid gap-4 xl:grid-cols-[1.1fr_1fr]">
        <Panel title="Execução das actividades" subtitle="Distribuição por estado de execução">
          {items.length === 0 ? (
            <div className="flex h-[190px] flex-col items-center justify-center gap-2 rounded-xl bg-slate-50/60 text-center">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-slate-400 shadow-sm"><CalendarCheck2 size={17} /></span>
              <p className="text-[12px] font-semibold text-slate-700">Sem actividades registadas</p>
              <p className="text-[10.5px] text-slate-400">Os indicadores de execução aparecem após a programação.</p>
            </div>
          ) : (
          <div className="h-[190px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} barSize={42}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eef2ef" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 10.5, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 10.5, fill: '#94a3b8' }} axisLine={false} tickLine={false} width={26} />
                <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: 12, border: '1px solid #e5ebe7', fontSize: 12 }} />
                <Bar dataKey="value" name="Actividades" radius={[7, 7, 0, 0]}>
                  {chartData.map((entry) => <Cell key={entry.name} fill={entry.fill} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          )}
          {stats.notRealized > 0 && (
            <div className="mt-2 flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-[10.5px] text-red-700">
              <AlertTriangle size={12} className="shrink-0" /> {stats.notRealized} actividade(s) não realizada(s) exigem justificação registada.
            </div>
          )}
        </Panel>

        <Panel title="Programas de actividades" subtitle="Instrumentos de programação do Secretariado" bodyClassName="p-3">
          {programs.length === 0 ? (
            <EmptyState icon={Megaphone} title="Sem programas" description="Os programas anuais e semestrais aparecerão aqui." compact />
          ) : (
            <div className="max-h-[220px] space-y-1.5 overflow-y-auto pr-1">
              {programs.map((program) => (
                <div key={program.id} className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/40 px-3 py-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-emerald-700 shadow-sm"><CalendarDays size={14} /></span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11.5px] font-semibold text-slate-800">{program.title}</p>
                    <p className="truncate text-[10px] text-slate-400">
                      {program.type === 'ANNUAL' ? 'Anual' : 'Semestral'} · {program.year}
                      {program.semester ? ` · ${program.semester}º semestre` : ''} · {program._count?.activities ?? 0} actividades
                    </p>
                  </div>
                  <Badge tone={program.status === 'PUBLISHED' ? 'green' : program.status === 'CLOSED' ? 'default' : 'amber'}>{program.status === 'PUBLISHED' ? 'Publicado' : program.status === 'CLOSED' ? 'Fechado' : 'Rascunho'}</Badge>
                </div>
              ))}
            </div>
          )}
        </Panel>
      </div>

      <Panel
        title="Actividades"
        subtitle={`${filtered.length} de ${items.length} registos`}
        bodyClassName="p-0"
        action={
          <div className="flex flex-wrap items-center gap-1.5">
            {['ALL', 'PENDING', 'REALIZED', 'NOT_REALIZED'].map((status) => (
              <button key={status} onClick={() => setStatusFilter(status)} className={`rounded-lg px-2.5 py-1 text-[10.5px] font-semibold transition ${statusFilter === status ? 'bg-[var(--primary)] text-white' : 'bg-slate-100 text-slate-500'}`}>
                {status === 'ALL' ? 'Todas' : EXEC_LABEL[status]}
              </button>
            ))}
          </div>
        }
      >
        <div className="border-b border-slate-100 p-4">
          <div className="relative max-w-sm">
            <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input className="pl-9" placeholder="Pesquisar actividade, comissão ou programa..." value={query} onChange={(event) => setQuery(event.target.value)} />
          </div>
        </div>

        {loading ? (
          <div className="space-y-2 p-4">{Array.from({ length: 5 }).map((_, index) => <div key={index} className="h-14 animate-pulse rounded-xl bg-slate-50" />)}</div>
        ) : filtered.length === 0 ? (
          <div className="p-5">
            <EmptyState
              icon={CalendarCheck2}
              title="Sem actividades"
              description={query || statusFilter !== 'ALL' ? 'Nenhuma actividade corresponde aos filtros.' : 'A programação anual e as actividades das secretarias aparecerão aqui.'}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-[860px]">
              <thead>
                <tr>
                  <th>Actividade</th>
                  <th>Secretaria</th>
                  <th>Programa</th>
                  <th>Data</th>
                  <th>Aprovação</th>
                  <th>Execução</th>
                  <th className="text-right">Acções</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((activity) => (
                  <tr key={activity.id}>
                    <td>
                      <p className="text-[12px] font-semibold text-slate-800">{activity.title}</p>
                      <p className="text-[10px] text-slate-400">{activity.type === 'PLANNED' ? 'Programada' : 'Adicional'}</p>
                    </td>
                    <td className="text-[11px] text-slate-500">{activity.committee?.name || '—'}</td>
                    <td className="text-[11px] text-slate-500">{activity.program?.title || '—'}</td>
                    <td className="whitespace-nowrap text-[11px] text-slate-500">{formatDate(activity.plannedDate)}</td>
                    <td><Badge tone={REVIEW_TONE[activity.reviewStatus] || 'default'}>{REVIEW_LABEL[activity.reviewStatus] || activity.reviewStatus}</Badge></td>
                    <td><Badge tone={EXEC_TONE[activity.executionStatus] || 'default'}>{EXEC_LABEL[activity.executionStatus] || activity.executionStatus}</Badge></td>
                    <td className="text-right">
                      {canReview && activity.reviewStatus === 'SUBMITTED' ? (
                        <div className="inline-flex gap-1.5">
                          <button onClick={() => void review(activity.id, 'VALIDATED')} className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-1 text-[10.5px] font-semibold text-emerald-700 transition hover:bg-emerald-100"><ThumbsUp size={11} /> Aprovar</button>
                          <button onClick={() => void review(activity.id, 'RETURNED')} className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2 py-1 text-[10.5px] font-semibold text-red-700 transition hover:bg-red-100"><RotateCcw size={11} /> Devolver</button>
                        </div>
                      ) : activity.objectiveCompletion != null ? (
                        <span className="text-[10.5px] text-slate-400">{activity.objectiveCompletion}% cumprido</span>
                      ) : (
                        <span className="text-[10.5px] text-slate-300">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      {canManage && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-[11.5px] text-slate-500">
          <span>O registo de execução compete ao Secretariado Executivo e às secretarias responsáveis.</span>
          <button onClick={() => setShowStatusForm(true)} className="inline-flex items-center gap-1 font-semibold text-[var(--primary)] hover:underline">Actualizar execução <CalendarCheck2 size={12} /></button>
        </div>
      )}
    </div>
  );
}
