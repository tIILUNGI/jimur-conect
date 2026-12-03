import { FormEvent, useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';
import { api } from '../../lib/api';
import { Card } from '../../components/ui/Card';
import { PageHeader } from '../../components/ui/PageHeader';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';

type Member = { id: string; fullName: string; memberNumber?: string; phone?: string; email?: string; status: string; memberCategory?: string; classGroup?: { name: string } };

export function MembersPage() {
  const [items, setItems] = useState<Member[]>([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ fullName: '', memberNumber: '', phone: '', email: '', memberCategory: '' });

  async function load() {
    setLoading(true); setError(null);
    try { const { data } = await api.get<Member[]>('/members', { params: { q: q || undefined } }); setItems(data); }
    catch (e: any) { setError(e?.response?.data?.message || 'Erro ao carregar membros.'); }
    finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, []);

  async function create(e: FormEvent) {
    e.preventDefault(); setError(null);
    try {
      await api.post('/members', { ...form, email: form.email || undefined });
      setForm({ fullName: '', memberNumber: '', phone: '', email: '', memberCategory: '' });
      setShowForm(false); await load();
    } catch (e: any) { setError(e?.response?.data?.message || 'Erro ao criar membro.'); }
  }

  const statusTone = (s: string) => s === 'ACTIVE' ? 'green' : s === 'INACTIVE' ? 'amber' : 'red';
  const stats = {
    total: items.length,
    active: items.filter(m => m.status === 'ACTIVE').length,
    inactive: items.filter(m => m.status === 'INACTIVE').length,
    other: items.filter(m => !['ACTIVE','INACTIVE'].includes(m.status)).length,
  };
  const chartData = [
    { name: 'Activos', value: stats.active, fill: '#1f5c4d' },
    { name: 'Inactivos', value: stats.inactive, fill: '#d97706' },
    { name: 'Outros', value: stats.other, fill: '#64748b' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Membros" subtitle="Cadastro e acompanhamento dos membros da JIMUR." actions={<Button onClick={() => setShowForm((v) => !v)}>{showForm ? 'Fechar' : 'Novo membro'}</Button>} />
      {error && <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{String(error)}</div>}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="p-5"><div className="text-sm text-slate-500">Total</div><div className="mt-2 text-3xl font-semibold">{stats.total}</div></Card>
        <Card className="p-5"><div className="text-sm text-slate-500">Activos</div><div className="mt-2 text-3xl font-semibold text-emerald-700">{stats.active}</div></Card>
        <Card className="p-5"><div className="text-sm text-slate-500">Inactivos</div><div className="mt-2 text-3xl font-semibold text-amber-700">{stats.inactive}</div></Card>
        <Card className="p-5"><div className="text-sm text-slate-500">Outros estados</div><div className="mt-2 text-3xl font-semibold text-slate-700">{stats.other}</div></Card>
      </div>

      <Card className="p-5">
        <h2 className="text-base font-semibold text-slate-900 mb-1">Distribuição por estado</h2>
        <p className="text-sm text-slate-500 mb-4">Visão geral dos membros registados</p>
        <div className="h-56"><ResponsiveContainer width="100%" height="100%"><BarChart data={chartData}><CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" /><XAxis dataKey="name" tick={{fontSize:12}} /><YAxis allowDecimals={false} tick={{fontSize:12}} /><Tooltip /><Bar dataKey="value" name="Membros" radius={[6,6,0,0]}>{chartData.map((d,i)=><Cell key={i} fill={d.fill} />)}</Bar></BarChart></ResponsiveContainer></div>
      </Card>

      {showForm && (
        <Card className="p-5">
          <h2 className="mb-4 font-semibold text-slate-900">Novo membro</h2>
          <form onSubmit={create} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <Input placeholder="Nome completo *" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
            <Input placeholder="Nº de membro" value={form.memberNumber} onChange={(e) => setForm({ ...form, memberNumber: e.target.value })} />
            <Input placeholder="Telefone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <Input placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <Input placeholder="Categoria (pendente validação)" value={form.memberCategory} onChange={(e) => setForm({ ...form, memberCategory: e.target.value })} />
            <div className="sm:col-span-2 lg:col-span-3"><Button type="submit">Guardar membro</Button></div>
          </form>
        </Card>
      )}

      <Card className="p-5">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row">
          <Input placeholder="Pesquisar por nome, nº ou email" value={q} onChange={(e) => setQ(e.target.value)} />
          <Button variant="secondary" onClick={() => void load()}>Pesquisar</Button>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-slate-600"><tr><th className="px-3 py-2 text-left">Nome</th><th className="px-3 py-2 text-left">Nº</th><th className="px-3 py-2 text-left">Contacto</th><th className="px-3 py-2 text-left">Classe</th><th className="px-3 py-2 text-left">Estado</th></tr></thead>
            <tbody>
              {loading ? <tr><td colSpan={5} className="px-3 py-4 text-slate-500">A carregar...</td></tr>
                : items.length === 0 ? <tr><td colSpan={5} className="px-3 py-4 text-slate-500">Nenhum membro registado.</td></tr>
                : items.map((m) => (
                  <tr key={m.id} className="border-t border-slate-100">
                    <td className="px-3 py-2 font-medium text-slate-900">{m.fullName}</td>
                    <td className="px-3 py-2 text-slate-600">{m.memberNumber || '—'}</td>
                    <td className="px-3 py-2 text-slate-600">{m.phone || m.email || '—'}</td>
                    <td className="px-3 py-2 text-slate-600">{m.classGroup?.name || '—'}</td>
                    <td className="px-3 py-2"><Badge tone={statusTone(m.status) as any}>{m.status}</Badge></td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
