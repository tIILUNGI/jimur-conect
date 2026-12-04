import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck, Lock, KeyRound, Users, History, AlertTriangle, CheckCircle2,
  Fingerprint, ArrowRight, Smartphone, Clock3,
} from 'lucide-react';
import { api } from '../../lib/api';
import { useAuth } from '../authentication/AuthContext';
import { ModuleHeader } from '../../components/ui/ModuleHeader';
import { Panel } from '../../components/ui/Panel';
import { StatCard } from '../../components/ui/StatCard';
import { EmptyState } from '../../components/ui/EmptyState';
import { Badge } from '../../components/ui/Badge';
import { formatDateTime } from '../../lib/format';

export function SecurityPage() {
  const { user } = useAuth();
  const canManageUsers = !!user?.permissions.includes('users.view');
  const [me, setMe] = useState<any>(null);
  const [accounts, setAccounts] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    Promise.allSettled([api.get('/auth/me'), api.get('/users'), api.get('/audit', { params: { limit: 60 } })]).then(([meResponse, usersResponse, auditResponse]) => {
      if (!live) return;
      if (meResponse.status === 'fulfilled') setMe(meResponse.value.data);
      if (usersResponse.status === 'fulfilled') setAccounts(Array.isArray(usersResponse.value.data) ? usersResponse.value.data : []);
      if (auditResponse.status === 'fulfilled') setLogs(Array.isArray(auditResponse.value.data) ? auditResponse.value.data : []);
      setLoading(false);
    });
    return () => { live = false; };
  }, []);

  const authEvents = logs.filter((log) => String(log.action).startsWith('AUTH_'));
  const pending = accounts.filter((account) => account.status === 'PENDING_PASSWORD_CHANGE');
  const suspended = accounts.filter((account) => account.status === 'SUSPENDED');
  const failed = logs.filter((log) => log.outcome === 'FAILURE');
  const modules = useMemo(() => {
    const permissions = me?.permissions || user?.permissions || [];
    const groups: Array<{ label: string; codes: string[] }> = [
      { label: 'Utilizadores', codes: ['users.manage', 'users.view'] },
      { label: 'Organização', codes: ['organization.manage', 'organization.view'] },
      { label: 'Membros', codes: ['members.manage', 'members.view'] },
      { label: 'Actividades', codes: ['activities.review', 'activities.manage', 'activities.view'] },
      { label: 'Secretariado', codes: ['secretariat.manage', 'secretariat.view'] },
      { label: 'Finanças', codes: ['finance.manage', 'finance.view'] },
      { label: 'Património', codes: ['assets.manage', 'assets.view'] },
      { label: 'Relatórios', codes: ['reports.manage', 'reports.view'] },
      { label: 'Estatística', codes: ['statistics.manage', 'statistics.view'] },
      { label: 'Auditoria', codes: ['audit.view'] },
    ];
    return groups.map((group) => ({ ...group, granted: group.codes.filter((code) => permissions.includes(code)) }));
  }, [me, user]);

  return (
    <div className="space-y-6">
      <ModuleHeader
        icon={ShieldCheck}
        eyebrow="Confiança e controlo"
        title="Segurança da conta e do sistema"
        subtitle="Estado do acesso, política de credenciais, contas com primeiro acesso pendente e eventos de autenticação."
        meta={<><span className="inline-flex items-center gap-1.5"><Fingerprint size={12} /> Sessão autenticada</span><span className="inline-flex items-center gap-1.5"><Clock3 size={12} /> Último acesso {me?.lastLoginAt ? formatDateTime(me.lastLoginAt) : 'não registado'}</span></>}
        actions={<Link to="/alterar-palavra-passe" className="inline-flex items-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[var(--primary-dark)]"><KeyRound size={15} /> Alterar palavra-passe</Link>}
      />

      {error && <div className="rounded-xl border border-red-200/80 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Estado da conta" value={me?.status === 'ACTIVE' ? 'Activa' : me?.status || '—'} hint={me?.email || user?.email} icon={CheckCircle2} tone="emerald" loading={loading} />
        <StatCard label="Contas com senha pendente" value={pending.length} hint="Primeiro acesso por concluir" icon={Users} tone="amber" loading={loading} />
        <StatCard label="Contas suspensas" value={suspended.length} hint="Acesso bloqueado" icon={Lock} tone="rose" loading={loading} />
        <StatCard label="Eventos de autenticação" value={authEvents.length} hint="Últimos 60 registos de auditoria" icon={History} tone="sky" loading={loading} />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Panel title="Sessão actual" subtitle="Dados do utilizador autenticado" className="xl:col-span-1">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#176b55] to-[#0e4437] text-[13px] font-bold text-white shadow-sm">
              {(me?.fullName || user?.fullName || 'JC').split(' ').filter(Boolean).slice(0, 2).map((part: string) => part[0]).join('').toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="truncate text-[13.5px] font-semibold text-slate-900">{me?.fullName || user?.fullName}</p>
              <p className="truncate text-[11px] text-slate-500">{me?.roles?.[0]?.name || user?.roles?.[0]?.name || 'Utilizador'}</p>
            </div>
          </div>
          <dl className="mt-4 space-y-2.5 text-[11.5px]">
            <div className="flex items-center justify-between gap-3"><dt className="text-slate-500">Email</dt><dd className="truncate font-medium text-slate-800">{me?.email || user?.email}</dd></div>
            <div className="flex items-center justify-between gap-3"><dt className="text-slate-500">Telefone</dt><dd className="font-medium text-slate-800">{me?.phone || '—'}</dd></div>
            <div className="flex items-center justify-between gap-3"><dt className="text-slate-500">Último acesso</dt><dd className="font-medium text-slate-800">{me?.lastLoginAt ? formatDateTime(me.lastLoginAt) : '—'}</dd></div>
            <div className="flex items-center justify-between gap-3"><dt className="text-slate-500">Senha temporária</dt><dd>{me?.mustChangePassword ? <Badge tone="amber">Alteração pendente</Badge> : <Badge tone="green">Actualizada</Badge>}</dd></div>
          </dl>
          <div className="mt-4 flex items-start gap-2 rounded-xl bg-slate-50 px-3 py-2.5 text-[10.5px] leading-relaxed text-slate-500">
            <Smartphone size={13} className="mt-0.5 shrink-0" />
            A sessão utiliza cookie HttpOnly e renovação de token. Termine sessão em dispositivos partilhados.
          </div>
        </Panel>

        <Panel title="Matriz de acesso" subtitle="Permissões efectivas do seu perfil" className="xl:col-span-2">
          <div className="grid gap-2 sm:grid-cols-2">
            {modules.map((module) => (
              <div key={module.label} className="flex items-center gap-2.5 rounded-xl border border-slate-100 bg-slate-50/40 px-3 py-2.5">
                <span className={`flex h-6 w-6 items-center justify-center rounded-full ${module.granted.length ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-400'}`}>
                  {module.granted.length ? <CheckCircle2 size={13} /> : <Lock size={12} />}
                </span>
                <span className="min-w-0 flex-1 text-[11.5px] font-medium text-slate-700">{module.label}</span>
                <span className="text-[10px] text-slate-400">{module.granted.length ? module.granted.map((code) => code.split('.')[1]).join(' / ') : 'sem acesso'}</span>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      {canManageUsers && (
      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="Contas pendentes" subtitle="Primeiro acesso obrigatório" action={<Link to="/app/utilizadores" className="text-[11px] font-semibold text-[var(--primary)] hover:underline">Gerir</Link>}>
          {pending.length === 0 ? (
            <EmptyState icon={CheckCircle2} title="Sem contas pendentes" description="Todos os utilizadores concluíram a alteração inicial de palavra-passe." compact />
          ) : (
            <div className="space-y-2">
              {pending.map((account) => (
                <div key={account.id} className="flex items-center gap-2.5 rounded-xl bg-slate-50/60 px-3 py-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-100 text-[10px] font-bold text-amber-700">{account.fullName?.slice(0, 2).toUpperCase()}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11.5px] font-semibold text-slate-700">{account.fullName}</p>
                    <p className="truncate text-[10px] text-slate-400">{account.email}</p>
                  </div>
                  <Badge tone="amber">Pendente</Badge>
                </div>
              ))}
            </div>
          )}
        </Panel>

        <Panel title="Autenticação recente" subtitle="Eventos AUTH no registo de auditoria">
          {authEvents.length === 0 ? (
            <EmptyState icon={History} title="Sem eventos" description="Os eventos de autenticação aparecerão aqui." compact />
          ) : (
            <div className="space-y-2.5">
              {authEvents.slice(0, 6).map((log) => (
                <div key={log.id} className="flex items-start gap-2.5">
                  <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${log.outcome === 'FAILURE' ? 'bg-red-500' : 'bg-emerald-500'}`} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11.5px] font-medium text-slate-700">{log.action.replaceAll('_', ' ').toLowerCase()}</p>
                    <p className="truncate text-[10px] text-slate-400">{log.actorUser?.fullName || 'Sistema'} · {formatDateTime(log.createdAt)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Panel>
      </div>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        {[
          { icon: KeyRound, title: 'Palavra-passe', text: 'A alteração é obrigatória no primeiro acesso. Use uma palavra-passe forte e não reutilize credenciais de outros serviços.' },
          { icon: Fingerprint, title: 'Responsabilidade partilhada', text: 'Director Geral e Secretário Executivo são Administradores Gerais. As operações administrativas são auditadas e nenhuma palavra-passe é visível no sistema.' },
          { icon: AlertTriangle, title: 'Contas suspensas', text: `${suspended.length} conta(s) com acesso bloqueado. A reactivação é uma operação administrativa registada na auditoria.` },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="rounded-2xl border border-[var(--border)] bg-white p-5 shadow-[var(--shadow-sm)]">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700"><Icon size={17} /></span>
              <h3 className="mt-3 text-[13px] font-semibold text-slate-900">{item.title}</h3>
              <p className="mt-1 text-[11.5px] leading-relaxed text-slate-500">{item.text}</p>
            </div>
          );
        })}
      </div>

      {!loading && failed.length > 0 && (
        <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-[11.5px] text-amber-800">
          <AlertTriangle size={14} className="shrink-0" /> {failed.length} operação(ões) sem sucesso nos últimos registos. Verifique o histórico completo em auditoria.
          <Link to="/app/auditoria" className="ml-auto inline-flex shrink-0 items-center gap-1 font-semibold hover:underline">Abrir <ArrowRight size={12} /></Link>
        </div>
      )}
    </div>
  );
}
