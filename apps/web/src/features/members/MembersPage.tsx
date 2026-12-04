import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Users, UserCheck, UserMinus, ShieldQuestion, Plus, Search, Phone, Mail, GraduationCap, Hash, X } from 'lucide-react';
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
import { formatDate, initials } from '../../lib/format';

type Member = { id: string; fullName: string; memberNumber?: string; phone?: string; email?: string; status: string; memberCategory?: string; classGroup?: { name: string }; createdAt?: string };

const STATUS_TONE: Record<string, BadgeTone> = { ACTIVE: 'green', INACTIVE: 'amber', TRANSFERRED: 'blue', SUSPENDED: 'red', DECEASED: 'default' };
const STATUS_LABEL: Record<string, string> = { ACTIVE: 'Activo', INACTIVE: 'Inactivo', TRANSFERRED: 'Transferido', SUSPENDED: 'Suspenso', DECEASED: 'Falecido' };

export function MembersPage() {
  const { user } = useAuth();
  const canManage = !!user?.permissions.includes('members.manage') || !!user?.permissions.includes('members.view');
  const [items, setItems] = useState<Member[]>([]);
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ fullName: '', memberNumber: '', phone: '', email: '', memberCategory: '' });

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.get<Member[]>('/members');
      setItems(Array.isArray(data) ? data : []);
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Erro ao carregar membros.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void load(); }, []);

  async function create(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      await api.post('/members', {
        ...form,
        memberNumber: form.memberNumber || undefined,
        phone: form.phone || undefined,
        email: form.email || undefined,
        memberCategory: form.memberCategory || undefined,
      });
      setForm({ fullName: '', memberNumber: '', phone: '', email: '', memberCategory: '' });
      setShowForm(false);
      setNotice('Membro registado no cadastro.');
      await load();
    } catch (e: any) {
      const message = e?.response?.data?.message;
      setError(Array.isArray(message) ? message.join(' ') : message || 'Erro ao criar membro.');
    } finally {
      setSaving(false);
    }
  }

  const stats = useMemo(() => ({
    total: items.length,
    active: items.filter((member) => member.status === 'ACTIVE').length,
    inactive: items.filter((member) => member.status === 'INACTIVE').length,
    other: items.filter((member) => !['ACTIVE', 'INACTIVE'].includes(member.status)).length,
    classes: new Set(items.map((member) => member.classGroup?.name).filter(Boolean)).size,
  }), [items]);

  const chartData = [
    { name: 'Activos', value: stats.active, fill: '#1a6b57' },
    { name: 'Inactivos', value: stats.inactive, fill: '#d97706' },
    { name: 'Outros', value: stats.other, fill: '#64748b' },
  ];

  const filtered = items.filter((member) => {
    const haystack = `${member.fullName} ${member.memberNumber || ''} ${member.email || ''} ${member.phone || ''} ${member.classGroup?.name || ''}`.toLowerCase();
    const matchesQuery = haystack.includes(q.trim().toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || member.status === statusFilter;
    return matchesQuery && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <ModuleHeader
        icon={Users}
        eyebrow="Cadastro institucional"
        title="Membros"
        subtitle="Registo e acompanhamento dos membros da JIMUR, com situação eclesiástica, classe e contactos actualizados."
        meta={
          <>
            <span className="inline-flex items-center gap-1.5"><Users size={12} /> {stats.total} membros</span>
            <span className="inline-flex items-center gap-1.5"><UserCheck size={12} /> {stats.active} activos</span>
            <span className="inline-flex items-center gap-1.5"><GraduationCap size={12} /> {stats.classes} classes</span>
          </>
        }
        actions={canManage && (
          <Button onClick={() => setShowForm((value) => !value)}>
            {showForm ? <><X size={15} /> Fechar</> : <><Plus size={16} /> Novo membro</>}
          </Button>
        )}
      />

      {notice && <div className="rounded-xl border border-emerald-200/80 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</div>}
      {error && <div className="rounded-xl border border-red-200/80 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total de membros" value={stats.total} hint="Registos no cadastro" icon={Users} tone="emerald" loading={loading} />
        <StatCard label="Membros activos" value={stats.active} hint="Em plena comunhão" icon={UserCheck} tone="sky" loading={loading} />
        <StatCard label="Membros inactivos" value={stats.inactive} hint="Sem actividade registada" icon={UserMinus} tone="amber" loading={loading} />
        <StatCard label="Outros estados" value={stats.other} hint="Transferidos, suspensos ou falecidos" icon={ShieldQuestion} tone="violet" loading={loading} />
      </div>

      {showForm && canManage && (
        <Panel title="Novo membro" subtitle="Os campos assinalados são obrigatórios. A categoria fica sujeita a validação institucional.">
          <form onSubmit={create} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <Input placeholder="Nome completo *" value={form.fullName} onChange={(event) => setForm({ ...form, fullName: event.target.value })} required />
            <Input placeholder="Nº de membro" value={form.memberNumber} onChange={(event) => setForm({ ...form, memberNumber: event.target.value })} />
            <Input placeholder="Telefone" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} />
            <Input placeholder="Email" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
            <Input placeholder="Categoria (sujeita a validação)" value={form.memberCategory} onChange={(event) => setForm({ ...form, memberCategory: event.target.value })} />
            <div className="flex gap-2 sm:col-span-2 lg:col-span-3">
              <Button type="submit" disabled={saving}>{saving ? 'A guardar...' : 'Guardar membro'}</Button>
              <Button type="button" variant="ghost" onClick={() => setShowForm(false)}>Cancelar</Button>
            </div>
          </form>
        </Panel>
      )}

      <div className="grid gap-4 xl:grid-cols-[1.1fr_1fr]">
        <Panel title="Distribuição por estado" subtitle="Situação actual dos membros registados">
          {items.length === 0 ? (
            <div className="flex h-[190px] flex-col items-center justify-center gap-2 rounded-xl bg-slate-50/60 text-center">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-slate-400 shadow-sm"><Users size={17} /></span>
              <p className="text-[12px] font-semibold text-slate-700">Ainda sem membros</p>
              <p className="text-[10.5px] text-slate-400">A distribuição aparece quando o cadastro tiver registos.</p>
            </div>
          ) : (
          <div className="h-[190px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} barSize={42}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eef2ef" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 10.5, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 10.5, fill: '#94a3b8' }} axisLine={false} tickLine={false} width={26} />
                <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: 12, border: '1px solid #e5ebe7', fontSize: 12 }} />
                <Bar dataKey="value" name="Membros" radius={[7, 7, 0, 0]}>
                  {chartData.map((entry) => <Cell key={entry.name} fill={entry.fill} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          )}
        </Panel>

        <Panel title="Leitura rápida" subtitle="Indicadores do cadastro">
          <div className="space-y-2.5">
            {[
              { label: 'Membros activos', value: stats.active, total: stats.total, tone: 'bg-emerald-500' },
              { label: 'Membros inactivos', value: stats.inactive, total: stats.total, tone: 'bg-amber-500' },
              { label: 'Outros estados', value: stats.other, total: stats.total, tone: 'bg-slate-400' },
            ].map((row) => (
              <div key={row.label}>
                <div className="flex items-center justify-between text-[11.5px]">
                  <span className="font-medium text-slate-600">{row.label}</span>
                  <span className="font-semibold text-slate-800">{row.value}</span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <div className={`h-full rounded-full ${row.tone}`} style={{ width: `${row.total ? Math.round((row.value / row.total) * 100) : 0}%` }} />
                </div>
              </div>
            ))}
            <p className="pt-1 text-[10.5px] leading-relaxed text-slate-400">
              Os indicadores resultam do cadastro. Categorias e classificação eclesiástica seguem a estrutura institucional validada.
            </p>
          </div>
        </Panel>
      </div>

      <Panel
        title="Cadastro de membros"
        subtitle={`${filtered.length} de ${items.length} registos`}
        bodyClassName="p-0"
        action={
          <div className="flex flex-wrap gap-1.5">
            {['ALL', 'ACTIVE', 'INACTIVE'].map((status) => (
              <button key={status} onClick={() => setStatusFilter(status)} className={`rounded-lg px-2.5 py-1 text-[10.5px] font-semibold transition ${statusFilter === status ? 'bg-[var(--primary)] text-white' : 'bg-slate-100 text-slate-500'}`}>
                {status === 'ALL' ? 'Todos' : STATUS_LABEL[status]}
              </button>
            ))}
          </div>
        }
      >
        <div className="border-b border-slate-100 p-4">
          <div className="relative max-w-sm">
            <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input className="pl-9" placeholder="Pesquisar por nome, nº, email ou classe..." value={q} onChange={(event) => setQ(event.target.value)} />
          </div>
        </div>

        {loading ? (
          <div className="space-y-2 p-4">{Array.from({ length: 5 }).map((_, index) => <div key={index} className="h-12 animate-pulse rounded-xl bg-slate-50" />)}</div>
        ) : filtered.length === 0 ? (
          <div className="p-5">
            <EmptyState
              icon={Users}
              title="Sem membros"
              description={q || statusFilter !== 'ALL' ? 'Nenhum membro corresponde aos filtros aplicados.' : 'Registe o primeiro membro para iniciar o cadastro institucional.'}
              action={canManage && !q && statusFilter === 'ALL' ? <Button onClick={() => setShowForm(true)}><Plus size={15} /> Novo membro</Button> : undefined}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-[760px]">
              <thead>
                <tr>
                  <th>Membro</th>
                  <th>Nº</th>
                  <th>Contacto</th>
                  <th>Classe</th>
                  <th>Registo</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((member) => (
                  <tr key={member.id}>
                    <td>
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-[10.5px] font-bold text-emerald-700">{initials(member.fullName)}</span>
                        <div className="min-w-0">
                          <p className="truncate text-[12px] font-semibold text-slate-800">{member.fullName}</p>
                          {member.memberCategory && <p className="text-[10px] text-slate-400">{member.memberCategory}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="text-[11px] text-slate-500"><span className="inline-flex items-center gap-1"><Hash size={10} />{member.memberNumber || '—'}</span></td>
                    <td>
                      <div className="space-y-0.5 text-[11px] text-slate-500">
                        {member.phone && <p className="flex items-center gap-1"><Phone size={10} />{member.phone}</p>}
                        {member.email && <p className="flex items-center gap-1"><Mail size={10} />{member.email}</p>}
                        {!member.phone && !member.email && '—'}
                      </div>
                    </td>
                    <td className="text-[11px] text-slate-500">{member.classGroup?.name || '—'}</td>
                    <td className="whitespace-nowrap text-[11px] text-slate-500">{formatDate(member.createdAt)}</td>
                    <td><Badge tone={STATUS_TONE[member.status] || 'default'}>{STATUS_LABEL[member.status] || member.status}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}
