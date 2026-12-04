import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users, ShieldCheck, UserPlus, UserCheck, LockKeyhole, Clock3, KeyRound, Ban,
  RotateCcw, Copy, CheckCircle2, Search, ArrowRight, Crown, X,
} from 'lucide-react';
import { api } from '../../lib/api';
import { useAuth } from '../authentication/AuthContext';
import { ModuleHeader } from '../../components/ui/ModuleHeader';
import { Panel } from '../../components/ui/Panel';
import { StatCard } from '../../components/ui/StatCard';
import { EmptyState } from '../../components/ui/EmptyState';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge, BadgeTone } from '../../components/ui/Badge';
import { formatDateTime, initials } from '../../lib/format';

type Role = { id: string; code: string; name: string };
type User = { id: string; fullName: string; email: string; status: string; mustChangePassword: boolean; roles: { code: string; name: string }[]; createdAt: string; lastLoginAt?: string | null };

const STATUS_TONE: Record<string, BadgeTone> = { ACTIVE: 'green', PENDING_PASSWORD_CHANGE: 'amber', SUSPENDED: 'red', INACTIVE: 'default' };
const STATUS_LABEL: Record<string, string> = { ACTIVE: 'Activa', PENDING_PASSWORD_CHANGE: '1.º acesso pendente', SUSPENDED: 'Suspensa', INACTIVE: 'Inactiva' };
const ADMIN_ROLES = ['DIRECTOR', 'SECRETARIO_EXECUTIVO'];

export function UsersPage() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [credential, setCredential] = useState<{ label: string; value: string } | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [roleCodes, setRoleCodes] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState('');
  const [copied, setCopied] = useState(false);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const [usersResponse, rolesResponse] = await Promise.all([api.get<User[]>('/users'), api.get<Role[]>('/users/meta/roles')]);
      setUsers(Array.isArray(usersResponse.data) ? usersResponse.data : []);
      setRoles(Array.isArray(rolesResponse.data) ? rolesResponse.data : []);
    } catch (e: any) {
      const message = e?.response?.data?.message;
      setError(Array.isArray(message) ? message.join(' ') : message || 'Erro ao carregar utilizadores.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void load(); }, []);

  async function createUser(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);
    setCredential(null);
    try {
      const { data } = await api.post('/users', { fullName, email, roleCodes });
      if (data?.temporaryPassword) {
        setCredential({ label: 'Credencial temporária de primeiro acesso', value: data.temporaryPassword });
        setNotice('Conta criada. Entregue a credencial temporária por canal seguro — não voltará a ser exibida.');
      } else {
        setNotice('Conta criada com a credencial definida. A alteração no primeiro acesso mantém-se obrigatória.');
      }
      setFullName('');
      setEmail('');
      setRoleCodes([]);
      setShowForm(false);
      await load();
    } catch (e: any) {
      const message = e?.response?.data?.message;
      setError(Array.isArray(message) ? message.join(' ') : message || 'Erro ao criar utilizador.');
    } finally {
      setSaving(false);
    }
  }

  async function toggleStatus(account: User) {
    setError(null);
    setNotice(null);
    const action = account.status === 'SUSPENDED' ? 'activate' : 'suspend';
    try {
      await api.post(`/users/${account.id}/${action}`);
      setNotice(`Conta ${action === 'activate' ? 'reactivada' : 'suspensa'}. A operação ficou registada na auditoria.`);
      await load();
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Erro ao alterar o estado da conta.');
    }
  }

  async function resetPassword(account: User) {
    setError(null);
    setNotice(null);
    setCredential(null);
    try {
      const { data } = await api.post(`/users/${account.id}/password-reset/initiate`);
      setCredential({ label: `Token de reposição para ${account.fullName}`, value: data.resetToken });
      setNotice('Token de reposição gerado. É de uso único, válido por 30 minutos e deve ser entregue por canal seguro.');
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Erro ao iniciar a reposição de palavra-passe.');
    }
  }

  async function copyCredential() {
    if (!credential) return;
    try {
      await navigator.clipboard.writeText(credential.value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  const canManage = me?.permissions.includes('users.manage');
  const stats = useMemo(() => ({
    total: users.length,
    active: users.filter((account) => account.status === 'ACTIVE').length,
    pending: users.filter((account) => account.status === 'PENDING_PASSWORD_CHANGE').length,
    suspended: users.filter((account) => account.status === 'SUSPENDED').length,
    admins: users.filter((account) => account.roles.some((role) => ADMIN_ROLES.includes(role.code))).length,
  }), [users]);

  const filtered = users.filter((account) => {
    const haystack = `${account.fullName} ${account.email} ${account.roles.map((role) => role.name).join(' ')}`.toLowerCase();
    return haystack.includes(query.trim().toLowerCase());
  });

  if (!canManage) {
    return (
      <Panel>
        <EmptyState icon={LockKeyhole} title="Acesso restrito" description="A gestão de contas está reservada aos Administradores Gerais." />
      </Panel>
    );
  }

  return (
    <div className="space-y-6">
      <ModuleHeader
        icon={ShieldCheck}
        eyebrow="Administração geral"
        title="Utilizadores e permissões"
        subtitle="Gestão das contas de acesso ao JIMUR CONECT. O Director Geral e o Secretário Executivo são Administradores Gerais em igualdade de estatuto, com responsabilidade partilhada."
        meta={
          <>
            <span className="inline-flex items-center gap-1.5"><Users size={12} /> {stats.total} contas</span>
            <span className="inline-flex items-center gap-1.5"><Crown size={12} /> {stats.admins} Administradores Gerais</span>
            <span className="inline-flex items-center gap-1.5"><Clock3 size={12} /> {stats.pending} primeiro acesso pendente</span>
          </>
        }
        actions={<Button onClick={() => setShowForm((value) => !value)}>{showForm ? <><X size={15} /> Fechar</> : <><UserPlus size={16} /> Criar utilizador</>}</Button>}
      />

      {notice && <div className="rounded-xl border border-emerald-200/80 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</div>}
      {error && <div className="rounded-xl border border-red-200/80 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      {credential && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[12px] font-semibold text-amber-900">{credential.label}</p>
              <p className="mt-0.5 text-[10.5px] text-amber-800/70">Visível apenas agora. Não é possível voltar a consultá-la.</p>
            </div>
            <div className="flex items-center gap-2">
              <code className="max-w-full truncate rounded-lg border border-amber-200 bg-white px-3 py-2 text-[12px] font-semibold tracking-wide text-amber-900">{credential.value}</code>
              <button onClick={() => void copyCredential()} className="inline-flex items-center gap-1.5 rounded-lg bg-amber-900 px-2.5 py-2 text-[11px] font-semibold text-white transition hover:bg-amber-800">
                {copied ? <CheckCircle2 size={13} /> : <Copy size={13} />} {copied ? 'Copiado' : 'Copiar'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Contas registadas" value={stats.total} hint="Acesso ao sistema" icon={Users} tone="emerald" loading={loading} />
        <StatCard label="Contas activas" value={stats.active} hint="Acesso em pleno" icon={UserCheck} tone="sky" loading={loading} />
        <StatCard label="Primeiro acesso pendente" value={stats.pending} hint="Alteração de senha obrigatória" icon={Clock3} tone="amber" loading={loading} />
        <StatCard label="Contas suspensas" value={stats.suspended} hint="Acesso bloqueado" icon={Ban} tone="rose" loading={loading} />
      </div>

      {showForm && (
        <Panel title="Criar utilizador" subtitle="A credencial temporária é gerada pelo sistema e deve ser entregue por canal seguro.">
          <form onSubmit={createUser} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <Input placeholder="Nome completo *" value={fullName} onChange={(event) => setFullName(event.target.value)} required />
              <Input placeholder="Email *" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
            </div>
            <div>
              <p className="mb-2 text-[11.5px] font-semibold text-slate-600">Perfis de acesso</p>
              <div className="flex flex-wrap gap-2">
                {roles.map((role) => {
                  const active = roleCodes.includes(role.code);
                  return (
                    <label key={role.id} className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-[11.5px] transition ${active ? 'border-emerald-200 bg-emerald-50 font-semibold text-emerald-800' : 'border-[var(--border)] bg-white text-slate-600 hover:bg-slate-50'}`}>
                      <input type="checkbox" className="accent-emerald-600" checked={active} onChange={(event) => setRoleCodes((prev) => event.target.checked ? [...prev, role.code] : prev.filter((code) => code !== role.code))} />
                      {role.name}
                      {ADMIN_ROLES.includes(role.code) && <Crown size={11} className="text-amber-500" />}
                    </label>
                  );
                })}
              </div>
            </div>
            <div className="flex gap-2">
              <Button type="submit" disabled={saving || roleCodes.length === 0}>{saving ? 'A criar...' : 'Criar conta'}</Button>
              <Button type="button" variant="ghost" onClick={() => setShowForm(false)}>Cancelar</Button>
            </div>
          </form>
        </Panel>
      )}

      <Panel
        title="Contas registadas"
        subtitle={`${filtered.length} de ${users.length} contas`}
        bodyClassName="p-0"
        action={
          <div className="relative w-52">
            <Search size={13} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input className="!py-1.5 !pl-8 !text-[11px]" placeholder="Pesquisar conta..." value={query} onChange={(event) => setQuery(event.target.value)} />
          </div>
        }
      >
        {loading ? (
          <div className="space-y-2 p-4">{Array.from({ length: 4 }).map((_, index) => <div key={index} className="h-14 animate-pulse rounded-xl bg-slate-50" />)}</div>
        ) : filtered.length === 0 ? (
          <div className="p-5"><EmptyState icon={Users} title="Sem contas" description="Nenhuma conta corresponde à pesquisa." /></div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filtered.map((account) => {
              const isMe = account.id === me?.id;
              const isAdmin = account.roles.some((role) => ADMIN_ROLES.includes(role.code));
              return (
                <div key={account.id} className="flex flex-col gap-3 px-5 py-4 transition hover:bg-slate-50/60 lg:flex-row lg:items-center">
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[11.5px] font-bold ${isAdmin ? 'bg-gradient-to-br from-[#f2c94c] to-[#d9ab2f] text-[#0b1f18]' : 'bg-slate-100 text-slate-600'}`}>
                    {initials(account.fullName)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-[12.5px] font-semibold text-slate-800">{account.fullName}</p>
                      {isMe && <Badge tone="blue">Você</Badge>}
                      {isAdmin && <Badge tone="amber">Administrador Geral</Badge>}
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-slate-400">{account.email}</p>
                    <p className="mt-0.5 truncate text-[10.5px] text-slate-400">
                      {account.roles.map((role) => role.name).join(' · ')}
                      {account.lastLoginAt ? ` · último acesso ${formatDateTime(account.lastLoginAt)}` : ' · nunca acedeu'}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <Badge tone={STATUS_TONE[account.status] || 'default'}>{STATUS_LABEL[account.status] || account.status}</Badge>
                    <button onClick={() => void toggleStatus(account)} className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[10.5px] font-semibold transition ${account.status === 'SUSPENDED' ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}`}>
                      {account.status === 'SUSPENDED' ? <><RotateCcw size={12} /> Reactivar</> : <><Ban size={12} /> Suspender</>}
                    </button>
                    <button onClick={() => void resetPassword(account)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[10.5px] font-semibold text-slate-600 transition hover:bg-slate-50">
                      <KeyRound size={12} /> Repor senha
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Panel>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-100 bg-emerald-50/50 px-4 py-3 text-[11.5px] leading-relaxed text-emerald-900/80 lg:col-span-2">
          <ShieldCheck size={15} className="mt-0.5 shrink-0 text-emerald-600" />
          <span>
            <strong className="font-semibold text-emerald-900">Igualdade de estatuto.</strong> O Director Geral e o Secretário Executivo exercem a Administração Geral em condições equivalentes. Nenhuma palavra-passe é armazenada ou exibida; as credenciais temporárias são de uso único e a sua entrega é responsabilidade do administrador.
          </span>
        </div>
        <Link to="/app/auditoria" className="flex items-center justify-between rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-[11.5px] font-semibold text-slate-700 shadow-[var(--shadow-sm)] transition hover:bg-slate-50">
          Ver auditoria das operações <ArrowRight size={13} className="text-slate-400" />
        </Link>
      </div>
    </div>
  );
}
