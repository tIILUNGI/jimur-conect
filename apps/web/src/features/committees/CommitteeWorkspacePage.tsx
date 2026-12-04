import { FormEvent, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../../lib/api';
import { useAuth } from '../authentication/AuthContext';
import { Card } from '../../components/ui/Card';
import { PageHeader } from '../../components/ui/PageHeader';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';

type Workspace = {
  committee: { id: string; name: string; description?: string; isActive: boolean; members: Array<{ id: string; role: string; user: { id: string; fullName: string; email: string } }> };
  stats: { members: number; activities: number; reports: number; pending: number; realized: number; notRealized: number };
  activities: any[];
  reports: any[];
};

export function CommitteeWorkspacePage() {
  const { id } = useParams();
  const { user } = useAuth();
  const canManage = !!user?.permissions.includes('organization.manage');
  const [ws, setWs] = useState<Workspace | null>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [memberForm, setMemberForm] = useState({ userId: '', role: 'COLABORADOR' });

  async function load() {
    if (!id) return;
    setError(null);
    try {
      const { data } = await api.get<Workspace>(`/committees/${id}/workspace`);
      setWs(data);
      if (canManage) {
        try { const u = await api.get('/users'); setUsers(u.data); } catch { /* ignore */ }
      }
    } catch (e: any) { setError(e?.response?.data?.message || 'Erro ao carregar espaço da comissão.'); }
  }
  useEffect(() => { void load(); }, [id]);

  async function addMember(e: FormEvent) {
    e.preventDefault(); if (!id) return;
    setError(null); setNotice(null);
    try {
      await api.post(`/committees/${id}/members`, memberForm);
      setMemberForm({ userId: '', role: 'COLABORADOR' });
      setNotice('Membro adicionado à comissão.');
      await load();
    } catch (e: any) { setError(e?.response?.data?.message || 'Erro ao adicionar membro.'); }
  }

  async function removeMember(memberId: string) {
    if (!id) return;
    if (!confirm('Remover este membro da comissão?')) return;
    try { await api.delete(`/committees/${id}/members/${memberId}`); await load(); }
    catch (e: any) { setError(e?.response?.data?.message || 'Erro ao remover membro.'); }
  }

  const statusTone = (s: string) => s === 'REALIZED' ? 'green' : s === 'NOT_REALIZED' ? 'red' : 'amber';
  const statusLabel = (s: string) => s === 'REALIZED' ? 'REALIZADA' : s === 'NOT_REALIZED' ? 'NÃO REALIZADA' : 'PENDENTE';

  if (!ws) return (
    <div className="space-y-4 animate-pulse">
      <div className="h-10 w-64 rounded-xl bg-slate-200/70" />
      <div className="grid gap-4 sm:grid-cols-3 xl:grid-cols-6">{Array.from({length:6}).map((_,i)=><div key={i} className="h-24 rounded-2xl bg-slate-200/60" />)}</div>
      <div className="h-64 rounded-2xl bg-slate-200/50" />
    </div>
  );

  return (
    <div>
      <PageHeader
        title={ws.committee.name}
        subtitle={ws.committee.description || 'Espaço de trabalho da comissão.'}
        actions={<Link to="/organizacao" className="text-sm font-medium text-[var(--primary)] hover:underline">Voltar à Organização</Link>}
      />
      {notice && <div className="mb-4 rounded-xl border border-emerald-200/80 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</div>}
      {error && <div className="mb-4 rounded-xl border border-red-200/80 bg-red-50 px-4 py-3 text-sm text-red-700">{String(error)}</div>}

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
        <Card className="p-4"><div className="text-sm text-slate-500">Membros</div><div className="text-2xl font-semibold">{ws.stats.members}</div></Card>
        <Card className="p-4"><div className="text-sm text-slate-500">Actividades</div><div className="text-2xl font-semibold">{ws.stats.activities}</div></Card>
        <Card className="p-4"><div className="text-sm text-slate-500">Pendentes</div><div className="text-2xl font-semibold text-amber-700">{ws.stats.pending}</div></Card>
        <Card className="p-4"><div className="text-sm text-slate-500">Realizadas</div><div className="text-2xl font-semibold text-emerald-700">{ws.stats.realized}</div></Card>
        <Card className="p-4"><div className="text-sm text-slate-500">Não realizadas</div><div className="text-2xl font-semibold text-red-700">{ws.stats.notRealized}</div></Card>
        <Card className="p-4"><div className="text-sm text-slate-500">Relatórios</div><div className="text-2xl font-semibold">{ws.stats.reports}</div></Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between"><h2 className="font-semibold text-slate-900">Membros da comissão</h2></div>
          {canManage && (
            <form onSubmit={addMember} className="mb-4 grid gap-3 sm:grid-cols-3">
              <select className="rounded-xl border border-[var(--border)] bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-[#1a6b57] focus:ring-4 focus:ring-[#1a6b57]/10" value={memberForm.userId} onChange={e=>setMemberForm({...memberForm,userId:e.target.value})} required>
                <option value="">Utilizador</option>
                {users.map(u => <option key={u.id} value={u.id}>{u.fullName}</option>)}
              </select>
              <select className="rounded-xl border border-[var(--border)] bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-[#1a6b57] focus:ring-4 focus:ring-[#1a6b57]/10" value={memberForm.role} onChange={e=>setMemberForm({...memberForm,role:e.target.value})}>
                <option value="SECRETARIO">Secretário(a)</option>
                <option value="VICE_SECRETARIO">Vice-Secretário(a)</option>
                <option value="COLABORADOR">Colaborador</option>
              </select>
              <Button type="submit">Adicionar</Button>
            </form>
          )}
          <div className="overflow-x-auto">
            <table className="min-w-full"><thead><tr className="border-b border-slate-100"><th className="px-4 py-3 text-left">Nome</th><th className="px-4 py-3 text-left">Papel</th><th className="px-4 py-3 text-left">Email</th>{canManage && <th className="px-4 py-3"></th>}</tr></thead>
              <tbody>
                {ws.committee.members.map(m => (
                  <tr key={m.id} className="border-t"><td className="px-4 py-3 font-medium">{m.user.fullName}</td><td className="px-4 py-3">{m.role}</td><td className="px-4 py-3 text-slate-600">{m.user.email}</td>{canManage && <td className="px-4 py-3"><button onClick={() => void removeMember(m.id)} className="text-xs text-red-600 hover:underline">Remover</button></td>}</tr>
                ))}
                {ws.committee.members.length === 0 && <tr><td colSpan={canManage?4:3} className="px-4 py-8 text-center text-sm text-slate-500">Sem membros atribuídos.</td></tr>}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between"><h2 className="font-semibold text-slate-900">Relatórios da comissão</h2><Link to="/relatorios" className="text-sm text-[var(--primary)] hover:underline">Ver relatórios</Link></div>
          <div className="space-y-3">
            {ws.reports.map(r => (
              <div key={r.id} className="rounded-xl border border-slate-100 bg-slate-50/40 p-4">
                <div className="font-medium text-slate-900">{r.title}</div>
                <div className="text-xs text-slate-500">{r.type} · {r.status} · {new Date(r.createdAt).toLocaleDateString('pt-AO')}</div>
              </div>
            ))}
            {ws.reports.length === 0 && <div className="text-sm text-slate-500">Sem relatórios registados.</div>}
          </div>
        </Card>
      </div>

      <Card className="mt-6 p-5">
        <div className="mb-4 flex items-center justify-between"><h2 className="font-semibold text-slate-900">Actividades da comissão</h2><Link to={`/actividades?committeeId=${ws.committee.id}`} className="text-sm text-[var(--primary)] hover:underline">Gerir actividades</Link></div>
        <div className="overflow-x-auto">
          <table className="min-w-full"><thead><tr className="border-b border-slate-100"><th className="px-4 py-3 text-left">Actividade</th><th className="px-4 py-3 text-left">Tipo</th><th className="px-4 py-3 text-left">Data prevista</th><th className="px-4 py-3 text-left">Execução</th><th className="px-4 py-3 text-left">Revisão</th></tr></thead>
            <tbody>
              {ws.activities.map(a => (
                <tr key={a.id} className="border-t"><td className="px-4 py-3 font-medium">{a.title}</td><td className="px-4 py-3">{a.type === 'PLANNED' ? 'Programada' : 'Adicional'}</td><td className="px-4 py-3">{a.plannedDate ? new Date(a.plannedDate).toLocaleDateString('pt-AO') : '—'}</td><td className="px-4 py-3"><Badge tone={statusTone(a.executionStatus) as any}>{statusLabel(a.executionStatus)}</Badge></td><td className="px-4 py-3">{a.reviewStatus}</td></tr>
              ))}
              {ws.activities.length === 0 && <tr><td colSpan={5} className="px-4 py-8 text-center text-sm text-slate-500">Sem actividades registadas para esta comissão.</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
