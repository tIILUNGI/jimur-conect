import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Network, Users2, Building2, Layers, BriefcaseBusiness, Plus, ArrowUpRight, Search, Landmark } from 'lucide-react';
import { api } from '../../lib/api';
import { useAuth } from '../authentication/AuthContext';
import { ModuleHeader } from '../../components/ui/ModuleHeader';
import { Panel } from '../../components/ui/Panel';
import { StatCard } from '../../components/ui/StatCard';
import { EmptyState } from '../../components/ui/EmptyState';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';

type Tab = 'committees' | 'classes' | 'leadership';

export function OrganizationPage() {
  const { user } = useAuth();
  const canManage = !!user?.permissions.includes('organization.manage');
  const [tab, setTab] = useState<Tab>('committees');
  const [committees, setCommittees] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [leadership, setLeadership] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [leader, setLeader] = useState({ userId: '', title: '', body: '' });
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  async function load() {
    setError(null);
    try {
      const [committeeResponse, classResponse, leadershipResponse] = await Promise.all([
        api.get('/committees'),
        api.get('/classes'),
        api.get('/leadership'),
      ]);
      setCommittees(Array.isArray(committeeResponse.data) ? committeeResponse.data : []);
      setClasses(Array.isArray(classResponse.data) ? classResponse.data : []);
      setLeadership(Array.isArray(leadershipResponse.data) ? leadershipResponse.data : []);
      try {
        const usersResponse = await api.get('/users');
        setUsers(Array.isArray(usersResponse.data) ? usersResponse.data : []);
      } catch { /* sem permissão de leitura de utilizadores */ }
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Erro ao carregar a estrutura organizacional.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void load(); }, []);

  async function createCommittee(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      await api.post('/committees', { name, description: desc || undefined });
      setName('');
      setDesc('');
      setNotice('Órgão criado na estrutura organizacional.');
      await load();
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Erro ao criar comissão.');
    } finally {
      setSaving(false);
    }
  }

  async function createClass(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      await api.post('/classes', { name, description: desc || undefined });
      setName('');
      setDesc('');
      setNotice('Classe criada.');
      await load();
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Erro ao criar classe.');
    } finally {
      setSaving(false);
    }
  }

  async function createLeadership(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      await api.post('/leadership', leader);
      setLeader({ userId: '', title: '', body: '' });
      setNotice('Cargo atribuído.');
      await load();
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Erro ao atribuir cargo.');
    } finally {
      setSaving(false);
    }
  }

  const stats = useMemo(() => ({
    committees: committees.length,
    classes: classes.length,
    leadership: leadership.filter((item) => item.isActive).length,
    members: classes.reduce((sum, item) => sum + (item._count?.members || 0), 0),
  }), [committees, classes, leadership]);

  const tabs: Array<{ key: Tab; label: string; icon: typeof Network; count: number }> = [
    { key: 'committees', label: 'Secretarias e comissões', icon: Building2, count: committees.length },
    { key: 'classes', label: 'Classes', icon: Layers, count: classes.length },
    { key: 'leadership', label: 'Cargos e mandatos', icon: BriefcaseBusiness, count: leadership.length },
  ];

  const filteredCommittees = committees.filter((item) => `${item.name} ${item.description || ''}`.toLowerCase().includes(query.trim().toLowerCase()));
  const filteredClasses = classes.filter((item) => `${item.name} ${item.description || ''}`.toLowerCase().includes(query.trim().toLowerCase()));
  const filteredLeadership = leadership.filter((item) => `${item.user?.fullName || ''} ${item.title || ''} ${item.body || ''}`.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <div className="space-y-6">
      <ModuleHeader
        icon={Network}
        eyebrow="Estrutura orgânica"
        title="Organização"
        subtitle="Arquitectura institucional da JIMUR: secretarias e comissões de trabalho, classes e cargos de direcção."
        meta={
          <>
            <span className="inline-flex items-center gap-1.5"><Building2 size={12} /> {stats.committees} órgãos</span>
            <span className="inline-flex items-center gap-1.5"><Layers size={12} /> {stats.classes} classes</span>
            <span className="inline-flex items-center gap-1.5"><BriefcaseBusiness size={12} /> {stats.leadership} cargos activos</span>
          </>
        }
        actions={<Link to="/app/secretarias" className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50">Abrir mapa de secretarias <ArrowUpRight size={14} /></Link>}
      />

      {notice && <div className="rounded-xl border border-emerald-200/80 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</div>}
      {error && <div className="rounded-xl border border-red-200/80 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Secretarias e comissões" value={stats.committees} hint="Órgãos de trabalho" icon={Building2} tone="emerald" loading={loading} />
        <StatCard label="Classes" value={stats.classes} hint="Organização eclesiástica" icon={Layers} tone="sky" loading={loading} />
        <StatCard label="Cargos activos" value={stats.leadership} hint="Mandatos em exercício" icon={BriefcaseBusiness} tone="violet" loading={loading} />
        <StatCard label="Membros em classes" value={stats.members} hint="Distribuição registada" icon={Users2} tone="amber" loading={loading} />
      </div>

      <div className="flex flex-col gap-3 border-b border-slate-200/70 pb-1 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1">
          {tabs.map((item) => {
            const Icon = item.icon;
            const active = tab === item.key;
            return (
              <button
                key={item.key}
                onClick={() => { setTab(item.key); setQuery(''); }}
                className={`inline-flex items-center gap-2 rounded-t-xl border-b-2 px-3.5 py-2.5 text-[12px] font-semibold transition ${active ? 'border-[var(--primary)] text-[var(--primary)]' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
              >
                <Icon size={14} /> {item.label}
                <span className={`rounded-full px-1.5 py-0.5 text-[9.5px] font-bold ${active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>{item.count}</span>
              </button>
            );
          })}
        </div>
        <div className="relative w-full sm:w-60">
          <Search size={13} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input className="!py-1.5 !pl-8 !text-[11px]" placeholder="Filtrar estrutura..." value={query} onChange={(event) => setQuery(event.target.value)} />
        </div>
      </div>

      {tab === 'committees' && (
        <div className="grid gap-4 xl:grid-cols-[1fr_320px]">
          <Panel title="Secretarias e comissões" subtitle={`${filteredCommittees.length} órgãos registados`} bodyClassName="p-0">
            {loading ? (
              <div className="space-y-2 p-4">{Array.from({ length: 5 }).map((_, index) => <div key={index} className="h-12 animate-pulse rounded-xl bg-slate-50" />)}</div>
            ) : filteredCommittees.length === 0 ? (
              <div className="p-5"><EmptyState icon={Building2} title="Sem órgãos" description="Crie as secretarias e comissões de trabalho da JIMUR." compact /></div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredCommittees.map((committee) => (
                  <Link key={committee.id} to={`/app/comissoes/${committee.id}`} className="flex items-center gap-3 px-5 py-3.5 transition hover:bg-slate-50/70">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700"><Building2 size={15} /></span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12.5px] font-semibold text-slate-800">{committee.name}</p>
                      <p className="truncate text-[10.5px] text-slate-400">{committee.description || 'Sem descrição registada.'}</p>
                    </div>
                    <div className="hidden shrink-0 items-center gap-4 text-[10.5px] text-slate-500 sm:flex">
                      <span>{committee._count?.activities ?? 0} actividades</span>
                      <span>{committee._count?.members ?? 0} membros</span>
                    </div>
                    <ArrowUpRight size={14} className="shrink-0 text-slate-300" />
                  </Link>
                ))}
              </div>
            )}
          </Panel>

          {canManage && (
            <Panel title="Criar órgão" subtitle="Secretaria ou comissão de trabalho">
              <form onSubmit={createCommittee} className="space-y-3">
                <Input placeholder="Nome do órgão *" value={name} onChange={(event) => setName(event.target.value)} required />
                <Input placeholder="Descrição" value={desc} onChange={(event) => setDesc(event.target.value)} />
                <Button type="submit" disabled={saving}>{saving ? 'A guardar...' : <><Plus size={15} /> Adicionar órgão</>}</Button>
              </form>
              <p className="mt-3 text-[10.5px] leading-relaxed text-slate-400">A criação de órgãos é registada na auditoria institucional.</p>
            </Panel>
          )}
        </div>
      )}

      {tab === 'classes' && (
        <div className="grid gap-4 xl:grid-cols-[1fr_320px]">
          <Panel title="Classes" subtitle={`${filteredClasses.length} classes registadas`} bodyClassName="p-0">
            {filteredClasses.length === 0 ? (
              <div className="p-5"><EmptyState icon={Layers} title="Sem classes" description="As classes organizam os membros por etapa de formação e idade." compact /></div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredClasses.map((classGroup) => (
                  <div key={classGroup.id} className="flex items-center gap-3 px-5 py-3.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700"><Layers size={15} /></span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12.5px] font-semibold text-slate-800">{classGroup.name}</p>
                      <p className="truncate text-[10.5px] text-slate-400">{classGroup.description || 'Sem descrição registada.'}</p>
                    </div>
                    <Badge tone="blue">{classGroup._count?.members ?? 0} membros</Badge>
                  </div>
                ))}
              </div>
            )}
          </Panel>

          {canManage && (
            <Panel title="Criar classe" subtitle="Unidade de organização de membros">
              <form onSubmit={createClass} className="space-y-3">
                <Input placeholder="Nome da classe *" value={name} onChange={(event) => setName(event.target.value)} required />
                <Input placeholder="Descrição" value={desc} onChange={(event) => setDesc(event.target.value)} />
                <Button type="submit" disabled={saving}>{saving ? 'A guardar...' : <><Plus size={15} /> Adicionar classe</>}</Button>
              </form>
            </Panel>
          )}
        </div>
      )}

      {tab === 'leadership' && (
        <div className="grid gap-4 xl:grid-cols-[1fr_320px]">
          <Panel title="Cargos e mandatos" subtitle={`${filteredLeadership.length} atribuições registadas`} bodyClassName="p-0">
            {filteredLeadership.length === 0 ? (
              <div className="p-5"><EmptyState icon={BriefcaseBusiness} title="Sem cargos atribuídos" description="Atribua cargos de direcção aos utilizadores da plataforma." compact /></div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredLeadership.map((item) => (
                  <div key={item.id} className="flex items-center gap-3 px-5 py-3.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-700"><Landmark size={15} /></span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12.5px] font-semibold text-slate-800">{item.user?.fullName || 'Utilizador'}</p>
                      <p className="truncate text-[10.5px] text-slate-400">{item.title}{item.body ? ` · ${item.body}` : ''}</p>
                    </div>
                    <Badge tone={item.isActive ? 'green' : 'default'}>{item.isActive ? 'Activo' : 'Cessado'}</Badge>
                  </div>
                ))}
              </div>
            )}
          </Panel>

          {canManage && (
            <Panel title="Atribuir cargo" subtitle="Mandato institucional">
              <form onSubmit={createLeadership} className="space-y-3">
                <select value={leader.userId} onChange={(event) => setLeader({ ...leader, userId: event.target.value })} required>
                  <option value="">Utilizador *</option>
                  {users.map((account) => <option key={account.id} value={account.id}>{account.fullName}</option>)}
                </select>
                <Input placeholder="Cargo *" value={leader.title} onChange={(event) => setLeader({ ...leader, title: event.target.value })} required />
                <Input placeholder="Órgão / corpo" value={leader.body} onChange={(event) => setLeader({ ...leader, body: event.target.value })} />
                <Button type="submit" disabled={saving}>{saving ? 'A guardar...' : <><Plus size={15} /> Atribuir cargo</>}</Button>
              </form>
            </Panel>
          )}
        </div>
      )}
    </div>
  );
}
