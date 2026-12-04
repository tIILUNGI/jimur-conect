import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Network, Plus, Search, Users, ClipboardList, ArrowUpRight, CheckCircle2,
  Building2, CircleSlash2, LayoutGrid,
} from 'lucide-react';
import { api } from '../../lib/api';
import { useAuth } from '../authentication/AuthContext';
import { ModuleHeader } from '../../components/ui/ModuleHeader';
import { Panel } from '../../components/ui/Panel';
import { StatCard } from '../../components/ui/StatCard';
import { EmptyState } from '../../components/ui/EmptyState';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { percent } from '../../lib/format';

type Committee = {
  id: string;
  name: string;
  description?: string | null;
  isActive?: boolean;
  _count?: { members?: number; activities?: number };
};

export function SecretariasPage() {
  const { user } = useAuth();
  const canManage = !!user?.permissions.includes('organization.manage');
  const [committees, setCommittees] = useState<Committee[]>([]);
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', description: '' });
  const [saving, setSaving] = useState(false);

  async function load() {
    setError(null);
    try {
      const [committeeResponse, activityResponse] = await Promise.all([
        api.get<Committee[]>('/committees'),
        api.get('/activities').catch(() => ({ data: [] })),
      ]);
      setCommittees(Array.isArray(committeeResponse.data) ? committeeResponse.data : []);
      setActivities(Array.isArray(activityResponse.data) ? activityResponse.data : []);
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Erro ao carregar secretarias e comissões.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void load(); }, []);

  async function create(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await api.post('/committees', form);
      setForm({ name: '', description: '' });
      setShowForm(false);
      await load();
    } catch (e: any) {
      const message = e?.response?.data?.message;
      setError(Array.isArray(message) ? message.join(' ') : message || 'Erro ao criar secretaria/comissão.');
    } finally {
      setSaving(false);
    }
  }

  const cards = useMemo(() => committees.map((committee) => {
    const items = activities.filter((activity) => activity.committeeId === committee.id);
    const done = items.filter((activity) => activity.executionStatus === 'REALIZED').length;
    const pendingReview = items.filter((activity) => activity.reviewStatus === 'SUBMITTED').length;
    return {
      ...committee,
      activities: items.length || committee._count?.activities || 0,
      members: committee._count?.members || 0,
      done,
      pendingReview,
      progress: percent(done, items.length),
    };
  }), [committees, activities]);

  const filtered = cards.filter((committee) => `${committee.name} ${committee.description || ''}`.toLowerCase().includes(query.trim().toLowerCase()));
  const totalMembers = cards.reduce((sum, committee) => sum + committee.members, 0);
  const pendingReviews = cards.reduce((sum, committee) => sum + committee.pendingReview, 0);
  const realized = cards.reduce((sum, committee) => sum + committee.done, 0);
  const totalActivities = cards.reduce((sum, committee) => sum + committee.activities, 0);

  return (
    <div className="space-y-6">
      <ModuleHeader
        icon={Network}
        eyebrow="Estrutura orgânica"
        title="Secretarias e comissões"
        subtitle="Acompanhe os órgãos de trabalho da JIMUR, os seus responsáveis, programação e execução."
        meta={<><span className="inline-flex items-center gap-1.5"><Building2 size={12} /> {committees.length} órgãos</span><span className="inline-flex items-center gap-1.5"><Users size={12} /> {totalMembers} membros afectos</span><span className="inline-flex items-center gap-1.5"><ClipboardList size={12} /> {totalActivities} actividades</span></>}
        actions={canManage && <Button onClick={() => setShowForm((value) => !value)}>{showForm ? 'Fechar' : <><Plus size={16} /> Nova secretaria</>}</Button>}
      />

      {error && <div className="rounded-xl border border-red-200/80 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Órgãos activos" value={committees.filter((committee) => committee.isActive !== false).length} hint="Secretarias e comissões" icon={Network} tone="emerald" loading={loading} />
        <StatCard label="Membros afectos" value={totalMembers} hint="Distribuídos pelos órgãos" icon={Users} tone="sky" loading={loading} />
        <StatCard label="Actividades realizadas" value={realized} hint={`${totalActivities} programadas`} icon={CheckCircle2} tone="amber" loading={loading} />
        <StatCard label="Aguardam aprovação" value={pendingReviews} hint="Actividades submetidas" icon={CircleSlash2} tone="rose" loading={loading} />
      </div>

      {showForm && canManage && (
        <Panel title="Nova secretaria ou comissão" subtitle="A designação deve corresponder à estrutura aprovada pela JIMUR.">
          <form onSubmit={create} className="grid gap-3 sm:grid-cols-[1fr_1.4fr_auto]">
            <Input placeholder="Nome *" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
            <Input placeholder="Descrição / competência" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
            <Button type="submit" disabled={saving}>{saving ? 'A guardar...' : 'Criar órgão'}</Button>
          </form>
        </Panel>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-sm flex-1">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input className="pl-9" placeholder="Pesquisar órgão..." value={query} onChange={(event) => setQuery(event.target.value)} />
        </div>
        <div className="flex items-center gap-1.5 text-[11.5px] text-slate-500">
          <LayoutGrid size={13} /> {filtered.length} de {cards.length} órgãos
        </div>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => <div key={index} className="h-48 animate-pulse rounded-2xl border border-slate-100 bg-white" />)}
        </div>
      ) : filtered.length === 0 ? (
        <Panel><EmptyState icon={Network} title="Sem secretarias registadas" description={query ? 'Nenhum órgão corresponde à pesquisa.' : 'Crie a estrutura orgânica da JIMUR para começar a programar actividades por órgão.'} /></Panel>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((committee) => (
            <div key={committee.id} className="group relative flex flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-white shadow-[var(--shadow-sm)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[var(--shadow-md)]">
              <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#176b55] to-[#2e9a7c]" />
              <div className="flex-1 p-5">
                <div className="flex items-start justify-between gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700"><Network size={18} strokeWidth={1.9} /></span>
                  <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${committee.isActive === false ? 'bg-slate-100 text-slate-500' : 'bg-emerald-50 text-emerald-700'}`}>
                    {committee.isActive === false ? 'Inactivo' : 'Activo'}
                  </span>
                </div>
                <h3 className="mt-3.5 text-[15px] font-semibold tracking-tight text-slate-900">{committee.name}</h3>
                <p className="mt-1 line-clamp-2 min-h-[34px] text-[12px] leading-relaxed text-slate-500">{committee.description || 'Sem descrição registada.'}</p>

                <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-lg bg-slate-50 py-2"><p className="text-[15px] font-bold leading-none text-slate-800">{committee.activities}</p><p className="mt-1 text-[9.5px] uppercase tracking-wide text-slate-400">Actividades</p></div>
                  <div className="rounded-lg bg-slate-50 py-2"><p className="text-[15px] font-bold leading-none text-slate-800">{committee.members}</p><p className="mt-1 text-[9.5px] uppercase tracking-wide text-slate-400">Membros</p></div>
                  <div className="rounded-lg bg-slate-50 py-2"><p className="text-[15px] font-bold leading-none text-slate-800">{committee.progress}%</p><p className="mt-1 text-[9.5px] uppercase tracking-wide text-slate-400">Execução</p></div>
                </div>

                <div className="mt-3.5">
                  <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-gradient-to-r from-[#176b55] to-[#2e9a7c] transition-all duration-700" style={{ width: `${committee.progress}%` }} />
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-[10.5px] text-slate-400">
                    <span>{committee.done} realizadas</span>
                    {committee.pendingReview > 0 ? <span className="font-medium text-amber-600">{committee.pendingReview} por aprovar</span> : <span>Em execução</span>}
                  </div>
                </div>
              </div>

              <div className="flex border-t border-slate-100">
                <Link to={`/app/comissoes/${committee.id}`} className="flex flex-1 items-center justify-center gap-1.5 py-3 text-[11.5px] font-semibold text-[var(--primary)] transition hover:bg-emerald-50/50">
                  Abrir espaço de trabalho <ArrowUpRight size={13} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
