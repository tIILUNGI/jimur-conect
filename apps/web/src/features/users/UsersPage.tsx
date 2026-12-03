import { FormEvent, useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { useAuth } from '../authentication/AuthContext';

type Role = { id: string; code: string; name: string };
type User = {
  id: string; fullName: string; email: string; status: string; mustChangePassword: boolean;
  roles: { code: string; name: string }[]; createdAt: string; lastLoginAt?: string | null;
};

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
      setUsers(u.data);
      setRoles(r.data);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Erro ao carregar utilizadores.');
    } finally { setLoading(false); }
  }

  useEffect(() => { void load(); }, []);

  async function createUser(e: FormEvent) {
    e.preventDefault(); setError(null); setNotice(null);
    try {
      const { data } = await api.post('/users', { fullName, email, roleCodes });
      setNotice(data.temporaryPassword
        ? `Utilizador criado. Credencial temporária (entregar de forma segura): ${data.temporaryPassword}`
        : 'Utilizador criado.');
      setFullName(''); setEmail(''); setRoleCodes([]);
      await load();
    } catch (err: any) {
      const msg = err?.response?.data?.message;
      setError(Array.isArray(msg) ? msg.join(' ') : msg || 'Erro ao criar utilizador.');
    }
  }

  async function toggleStatus(u: User) {
    setError(null); setNotice(null);
    const action = u.status === 'SUSPENDED' ? 'activate' : 'suspend';
    try {
      await api.post(`/users/${u.id}/${action}`);
      setNotice(`Utilizador ${action === 'activate' ? 'reactivado' : 'suspenso'}.`);
      await load();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Erro ao alterar estado.');
    }
  }

  async function resetPassword(id: string) {
    setError(null); setNotice(null);
    try {
      const { data } = await api.post(`/users/${id}/password-reset/initiate`);
      setNotice(`Token de reposição (uso único, 30 min): ${data.resetToken}`);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Erro ao iniciar reposição.');
    }
  }

  const canManage = me?.permissions.includes('users.manage');
  if (!canManage) return <div className="text-sm text-red-700">Sem permissão para gerir utilizadores.</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Utilizadores</h1>
        <p className="text-sm text-slate-600">Gestão de contas restrita ao Director e Secretário Executivo (Adenda v1.2).</p>
      </div>

      {notice && <div className="rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-800 break-all">{notice}</div>}
      {error && <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}

      <form onSubmit={createUser} className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm space-y-3">
        <h2 className="font-medium text-slate-900">Criar utilizador</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <input className="rounded-md border border-slate-300 px-3 py-2 text-sm" placeholder="Nome completo" value={fullName} onChange={(e) => setFullName(e.target.value)} />
          <input className="rounded-md border border-slate-300 px-3 py-2 text-sm" placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="flex flex-wrap gap-3 text-sm">
          {roles.map((r) => (
            <label key={r.code} className="flex items-center gap-2">
              <input type="checkbox" checked={roleCodes.includes(r.code)} onChange={(e) => setRoleCodes((prev) => e.target.checked ? [...prev, r.code] : prev.filter((c) => c !== r.code))} />
              {r.name}
            </label>
          ))}
        </div>
        <button className="rounded-md bg-slate-900 px-4 py-2 text-sm text-white hover:bg-slate-800">Criar conta</button>
      </form>

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="px-3 py-2">Nome</th><th className="px-3 py-2">Email</th><th className="px-3 py-2">Perfis</th><th className="px-3 py-2">Estado</th><th className="px-3 py-2">Acções</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td className="px-3 py-3 text-slate-500" colSpan={5}>A carregar...</td></tr>
            ) : users.map((u) => (
              <tr key={u.id} className="border-t border-slate-100">
                <td className="px-3 py-2">{u.fullName}</td>
                <td className="px-3 py-2">{u.email}</td>
                <td className="px-3 py-2">{u.roles.map((r) => r.name).join(', ')}</td>
                <td className="px-3 py-2">{u.status}</td>
                <td className="px-3 py-2">
                  <div className="flex flex-wrap gap-2">
                    <button onClick={() => void toggleStatus(u)} className="rounded border border-slate-300 px-2 py-1 text-xs hover:bg-slate-50">
                      {u.status === 'SUSPENDED' ? 'Reactivar' : 'Suspender'}
                    </button>
                    <button onClick={() => void resetPassword(u.id)} className="rounded border border-slate-300 px-2 py-1 text-xs hover:bg-slate-50">
                      Repor palavra-passe
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
