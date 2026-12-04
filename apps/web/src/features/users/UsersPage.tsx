import { FormEvent, useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { useAuth } from '../authentication/AuthContext';
import { Card } from '../../components/ui/Card';
import { PageHeader } from '../../components/ui/PageHeader';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';

type Role = { id: string; code: string; name: string };
type User = { id: string; fullName: string; email: string; status: string; mustChangePassword: boolean; roles: { code: string; name: string }[]; createdAt: string; lastLoginAt?: string | null; };

export function UsersPage() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [roleCodes, setRoleCodes] = useState<string[]>([]);

  async function load() {
    setLoading(true); setError(null);
    try {
      const [u, r] = await Promise.all([api.get<User[]>('/users'), api.get<Role[]>('/users/meta/roles')]);
      setUsers(u.data); setRoles(r.data);
    } catch (err: any) { setError(err?.response?.data?.message || 'Erro ao carregar utilizadores.'); }
    finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, []);

  async function createUser(e: FormEvent) {
    e.preventDefault(); setError(null); setNotice(null);
    try {
      const { data } = await api.post('/users', { fullName, email, roleCodes });
      setNotice(data.temporaryPassword ? `Utilizador criado. Credencial temporária (entregar de forma segura): ${data.temporaryPassword}` : 'Utilizador criado.');
      setFullName(''); setEmail(''); setRoleCodes([]); await load();
    } catch (err: any) { const msg = err?.response?.data?.message; setError(Array.isArray(msg) ? msg.join(' ') : msg || 'Erro ao criar utilizador.'); }
  }

  async function toggleStatus(u: User) {
    setError(null); setNotice(null);
    const action = u.status === 'SUSPENDED' ? 'activate' : 'suspend';
    try { await api.post(`/users/${u.id}/${action}`); setNotice(`Utilizador ${action === 'activate' ? 'reactivado' : 'suspenso'}.`); await load(); }
    catch (err: any) { setError(err?.response?.data?.message || 'Erro ao alterar estado.'); }
  }

  async function resetPassword(id: string) {
    setError(null); setNotice(null);
    try { const { data } = await api.post(`/users/${id}/password-reset/initiate`); setNotice(`Token de reposição (uso único, 30 min): ${data.resetToken}`); }
    catch (err: any) { setError(err?.response?.data?.message || 'Erro ao iniciar reposição.'); }
  }

  const canManage = me?.permissions.includes('users.manage');
  if (!canManage) return <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">Sem permissão para gerir utilizadores.</div>;

  const statusTone = (s: string) => s === 'ACTIVE' ? 'green' : s === 'SUSPENDED' ? 'red' : 'amber';

  return (
    <div className="space-y-6">
      <PageHeader title="Utilizadores" subtitle="Gestão de contas restrita ao Director e Secretário Executivo (Adenda v1.2)." />
      {notice && <div className="rounded-xl border border-emerald-200/80 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 break-all">{notice}</div>}
      {error && <div className="rounded-xl border border-red-200/80 bg-red-50 px-4 py-3 text-sm text-red-700">{String(error)}</div>}

      <Card className="p-6">
        <h2 className="text-base font-semibold text-slate-900">Criar utilizador</h2>
        <p className="mt-1 text-sm text-slate-500">A credencial temporária deve ser entregue de forma segura.</p>
        <form onSubmit={createUser} className="mt-5 space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Input placeholder="Nome completo" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
            <Input placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div>
            <div className="mb-2 text-sm font-medium text-slate-700">Perfis</div>
            <div className="flex flex-wrap gap-2">
              {roles.map((r) => {
                const active = roleCodes.includes(r.code);
                return (
                  <label key={r.code} className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-3 text-sm transition ${active ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-[var(--border)] bg-white text-slate-600 hover:bg-slate-50'}`}>
                    <input type="checkbox" className="accent-emerald-600" checked={active} onChange={(e) => setRoleCodes((prev) => e.target.checked ? [...prev, r.code] : prev.filter((c) => c !== r.code))} />
                    {r.name}
                  </label>
                );
              })}
            </div>
          </div>
          <Button type="submit">Criar conta</Button>
        </form>
      </Card>

      <Card className="overflow-hidden">
        <div className="border-b border-slate-100 px-6 py-4">
          <h2 className="text-base font-semibold text-slate-900">Contas registadas</h2>
          <p className="text-sm text-slate-500">{users.length} utilizador(es)</p>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead><tr className="border-b border-slate-100">
              <th className="px-6 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">Nome</th>
              <th className="px-6 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">Email</th>
              <th className="px-6 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">Perfis</th>
              <th className="px-6 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">Estado</th>
              <th className="px-6 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">Acções</th>
            </tr></thead>
            <tbody>
              {loading ? <tr><td className="px-6 py-6 text-sm text-slate-500" colSpan={5}>A carregar...</td></tr>
                : users.map((u) => (
                  <tr key={u.id} className="border-t border-slate-100 transition-colors hover:bg-slate-50/60">
                    <td className="px-6 py-4 text-sm font-medium text-slate-900">{u.fullName}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{u.email}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{u.roles.map((r) => r.name).join(', ')}</td>
                    <td className="px-6 py-4"><Badge tone={statusTone(u.status) as any}>{u.status}</Badge></td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-2">
                        <Button variant="secondary" className="px-3 py-1.5 text-xs" onClick={() => void toggleStatus(u)}>{u.status === 'SUSPENDED' ? 'Reactivar' : 'Suspender'}</Button>
                        <Button variant="ghost" className="px-3 py-1.5 text-xs" onClick={() => void resetPassword(u.id)}>Repor palavra-passe</Button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
