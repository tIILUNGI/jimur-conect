import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Package, Plus, Search, MapPin, Wrench, AlertTriangle, Archive, Boxes, Coins } from 'lucide-react';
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
import { kz, formatDate } from '../../lib/format';

const STATUS_TONE: Record<string, BadgeTone> = { GOOD: 'green', DAMAGED: 'amber', MAINTENANCE: 'blue', WRITTEN_OFF: 'red' };
const STATUS_LABEL: Record<string, string> = { GOOD: 'Bom estado', DAMAGED: 'Danificado', MAINTENANCE: 'Em manutenção', WRITTEN_OFF: 'Abatido' };

export function AssetsPage() {
  const { user } = useAuth();
  const canManage = !!user?.permissions.includes('assets.manage');
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: '', code: '', category: '', location: '', responsible: '', value: '', acquisitionDate: '', status: 'GOOD', notes: '' });

  async function load() {
    setError(null);
    try {
      const { data } = await api.get('/assets');
      setItems(Array.isArray(data) ? data : []);
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Erro ao carregar o património.');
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
      await api.post('/assets', {
        ...form,
        value: form.value ? Number(form.value) : undefined,
        acquisitionDate: form.acquisitionDate || undefined,
        notes: form.notes || undefined,
      });
      setForm({ name: '', code: '', category: '', location: '', responsible: '', value: '', acquisitionDate: '', status: 'GOOD', notes: '' });
      setShowForm(false);
      setNotice('Bem registado no inventário.');
      await load();
    } catch (e: any) {
      const message = e?.response?.data?.message;
      setError(Array.isArray(message) ? message.join(' ') : message || 'Erro ao registar o bem.');
    } finally {
      setSaving(false);
    }
  }

  const counts = useMemo(() => ({
    good: items.filter((item) => item.status === 'GOOD').length,
    damaged: items.filter((item) => item.status === 'DAMAGED').length,
    maintenance: items.filter((item) => item.status === 'MAINTENANCE').length,
    writtenOff: items.filter((item) => item.status === 'WRITTEN_OFF').length,
    value: items.reduce((sum, item) => sum + Number(item.value || 0), 0),
    locations: new Set(items.map((item) => item.location).filter(Boolean)).size,
  }), [items]);

  const chartData = [
    { name: 'Bom estado', value: counts.good, fill: '#1a6b57' },
    { name: 'Danificado', value: counts.damaged, fill: '#d97706' },
    { name: 'Manutenção', value: counts.maintenance, fill: '#2563eb' },
    { name: 'Abatido', value: counts.writtenOff, fill: '#dc2626' },
  ];

  const filtered = items.filter((item) => {
    const matchesQuery = `${item.name} ${item.code || ''} ${item.category || ''} ${item.location || ''} ${item.responsible || ''}`.toLowerCase().includes(query.trim().toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || item.status === statusFilter;
    return matchesQuery && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <ModuleHeader
        icon={Package}
        eyebrow="Património institucional"
        title="Inventário e bens"
        subtitle="Controlo dos bens móveis e equipamentos da JIMUR, com localização, responsável e estado de conservação."
        meta={<><span className="inline-flex items-center gap-1.5"><Boxes size={12} /> {items.length} bens</span><span className="inline-flex items-center gap-1.5"><Coins size={12} /> {kz(counts.value)} de valor registado</span><span className="inline-flex items-center gap-1.5"><MapPin size={12} /> {counts.locations} localizações</span></>}
        actions={canManage && <Button onClick={() => setShowForm((value) => !value)}>{showForm ? 'Fechar' : <><Plus size={16} /> Registar bem</>}</Button>}
      />

      {notice && <div className="rounded-xl border border-emerald-200/80 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</div>}
      {error && <div className="rounded-xl border border-red-200/80 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Bens inventariados" value={items.length} hint={`${counts.locations} localizações`} icon={Package} tone="emerald" loading={loading} />
        <StatCard label="Em bom estado" value={counts.good} hint="Prontos a usar" icon={Boxes} tone="sky" loading={loading} />
        <StatCard label="Danificados / manutenção" value={counts.damaged + counts.maintenance} hint="Requerem intervenção" icon={Wrench} tone="amber" loading={loading} />
        <StatCard label="Valor registado" value={kz(counts.value)} hint="Somatório dos bens com valor" icon={Coins} tone="violet" loading={loading} />
      </div>

      {showForm && canManage && (
        <Panel title="Registar bem" subtitle="O código interno ajuda a localizar o bem no inventário.">
          <form onSubmit={create} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <Input placeholder="Nome do bem *" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
            <Input placeholder="Código" value={form.code} onChange={(event) => setForm({ ...form, code: event.target.value })} />
            <Input placeholder="Categoria" value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} />
            <Input placeholder="Localização" value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} />
            <Input placeholder="Responsável" value={form.responsible} onChange={(event) => setForm({ ...form, responsible: event.target.value })} />
            <Input type="number" min={0} step="0.01" placeholder="Valor (Kz)" value={form.value} onChange={(event) => setForm({ ...form, value: event.target.value })} />
            <Input type="date" value={form.acquisitionDate} onChange={(event) => setForm({ ...form, acquisitionDate: event.target.value })} />
            <select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>
              <option value="GOOD">Bom estado</option>
              <option value="DAMAGED">Danificado</option>
              <option value="MAINTENANCE">Em manutenção</option>
              <option value="WRITTEN_OFF">Abatido</option>
            </select>
            <Input placeholder="Notas" value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} />
            <div className="flex gap-2 sm:col-span-2 lg:col-span-3">
              <Button type="submit" disabled={saving}>{saving ? 'A guardar...' : 'Registar bem'}</Button>
              <Button type="button" variant="ghost" onClick={() => setShowForm(false)}>Cancelar</Button>
            </div>
          </form>
        </Panel>
      )}

      <Panel title="Estado do património" subtitle="Distribuição dos bens por estado de conservação">
        {items.length === 0 ? (
          <div className="flex h-[190px] flex-col items-center justify-center gap-2 rounded-xl bg-slate-50/60 text-center">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-slate-400 shadow-sm"><Package size={17} /></span>
            <p className="text-[12px] font-semibold text-slate-700">Inventário por preencher</p>
            <p className="text-[10.5px] text-slate-400">O estado dos bens aparece após o primeiro registo.</p>
          </div>
        ) : (
        <div className="h-[190px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} barSize={40}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eef2ef" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} width={22} />
              <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: 12, border: '1px solid #e5ebe7', fontSize: 12 }} />
              <Bar dataKey="value" radius={[7, 7, 0, 0]}>
                {chartData.map((entry) => <Cell key={entry.name} fill={entry.fill} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        )}
      </Panel>

      <Panel title="Inventário" subtitle={`${filtered.length} de ${items.length} bens`} bodyClassName="p-0">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center">
          <div className="relative max-w-sm flex-1">
            <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input className="pl-9" placeholder="Pesquisar bem, código ou localização..." value={query} onChange={(event) => setQuery(event.target.value)} />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {['ALL', 'GOOD', 'DAMAGED', 'MAINTENANCE', 'WRITTEN_OFF'].map((status) => (
              <button key={status} onClick={() => setStatusFilter(status)} className={`rounded-lg px-2.5 py-1 text-[10.5px] font-semibold transition ${statusFilter === status ? 'bg-[var(--primary)] text-white' : 'bg-slate-100 text-slate-500'}`}>
                {status === 'ALL' ? 'Todos' : STATUS_LABEL[status]}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="space-y-2 p-4">{Array.from({ length: 4 }).map((_, index) => <div key={index} className="h-12 animate-pulse rounded-xl bg-slate-50" />)}</div>
        ) : filtered.length === 0 ? (
          <div className="p-5"><EmptyState icon={Package} title="Sem bens registados" description="Registe os bens da JIMUR para manter o inventário actualizado." action={canManage ? <Button onClick={() => setShowForm(true)}><Plus size={15} /> Registar bem</Button> : undefined} /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-[720px]">
              <thead><tr><th>Código</th><th>Bem</th><th>Categoria</th><th>Localização</th><th>Responsável</th><th>Estado</th></tr></thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item.id}>
                    <td className="text-[11px] font-mono text-slate-500">{item.code || '—'}</td>
                    <td>
                      <p className="text-[12px] font-medium text-slate-800">{item.name}</p>
                      <p className="text-[10px] text-slate-400">{item.acquisitionDate ? formatDate(item.acquisitionDate) : 'Data não registada'}{item.value ? ` · ${kz(item.value)}` : ''}</p>
                    </td>
                    <td className="text-[11px] text-slate-500">{item.category || '—'}</td>
                    <td className="text-[11px] text-slate-500">{item.location || '—'}</td>
                    <td className="text-[11px] text-slate-500">{item.responsible || '—'}</td>
                    <td><Badge tone={STATUS_TONE[item.status] || 'default'}>{STATUS_LABEL[item.status] || item.status}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      {counts.writtenOff > 0 && (
        <div className="flex items-center gap-2 rounded-xl border border-red-100 bg-red-50/60 px-4 py-3 text-[11.5px] text-red-700">
          <Archive size={14} className="shrink-0" /> {counts.writtenOff} bem(ns) abatido(s). O abate deve ter suporte documental e aprovação competente.
        </div>
      )}
      {counts.damaged + counts.maintenance > 0 && (
        <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-[11.5px] text-amber-800">
          <AlertTriangle size={14} className="shrink-0" /> {counts.damaged + counts.maintenance} bem(ns) requerem intervenção ou manutenção.
        </div>
      )}
    </div>
  );
}
