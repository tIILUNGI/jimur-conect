import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { UserCircle, Mail, Phone, ShieldCheck, KeyRound, LogOut, CalendarDays, BadgeCheck, Building2, ArrowRight } from 'lucide-react';
import { api } from '../../lib/api';
import { useAuth } from '../authentication/AuthContext';
import { ModuleHeader } from '../../components/ui/ModuleHeader';
import { Panel } from '../../components/ui/Panel';
import { Badge } from '../../components/ui/Badge';
import { formatDate, formatDateTime, initials } from '../../lib/format';

const PERMISSION_LABELS: Record<string, string> = {
  'users.manage': 'Gerir utilizadores',
  'users.view': 'Consultar utilizadores',
  'audit.view': 'Consultar auditoria',
  'members.manage': 'Gerir membros',
  'members.view': 'Consultar membros',
  'organization.manage': 'Gerir organização',
  'organization.view': 'Consultar organização',
  'activities.manage': 'Gerir actividades',
  'activities.view': 'Consultar actividades',
  'activities.review': 'Aprovar actividades',
  'secretariat.manage': 'Gerir secretariado',
  'secretariat.view': 'Consultar secretariado',
  'finance.manage': 'Gerir finanças',
  'finance.view': 'Consultar finanças',
  'assets.manage': 'Gerir património',
  'assets.view': 'Consultar património',
  'reports.manage': 'Gerir relatórios',
  'reports.view': 'Consultar relatórios',
  'statistics.manage': 'Gerir estatística',
  'statistics.view': 'Consultar estatística',
  'notifications.view': 'Notificações',
};

export function ProfilePage() {
  const { user, logout } = useAuth();
  const [me, setMe] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let live = true;
    api.get('/auth/me')
      .then(({ data }) => { if (live) setMe(data); })
      .catch(() => undefined)
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, []);

  const profile = me || user;
  const roleLabel = profile?.roles?.[0]?.name || 'Utilizador';
  const isAdmin = (profile?.roles || []).some((role: any) => ['DIRECTOR', 'SECRETARIO_EXECUTIVO'].includes(role.code));
  const permissions = profile?.permissions || [];

  return (
    <div className="space-y-6">
      <ModuleHeader
        icon={UserCircle}
        eyebrow="Conta pessoal"
        title="Meu perfil"
        subtitle="Informação da conta, perfil de acesso e permissões efectivas no JIMUR CONECT."
        actions={<Link to="/alterar-palavra-passe" className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"><KeyRound size={15} /> Alterar palavra-passe</Link>}
      />

      <div className="grid gap-4 xl:grid-cols-[360px_1fr]">
        <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-white shadow-[var(--shadow-sm)]">
          <div className="relative h-28 overflow-hidden bg-gradient-to-br from-[#0b1f18] via-[#123e32] to-[#176b55]">
            <div className="absolute -right-8 -top-10 h-36 w-36 rounded-full bg-[#f2c94c]/15 blur-2xl" />
            <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.6) 0.6px, transparent 0.6px)', backgroundSize: '16px 16px' }} />
          </div>
          <div className="relative px-5 pb-5">
            <div className="-mt-9 flex h-[72px] w-[72px] items-center justify-center rounded-2xl bg-gradient-to-br from-[#f2c94c] to-[#d9ab2f] text-[22px] font-bold text-[#0b1f18] shadow-lg ring-4 ring-white">
              {initials(profile?.fullName)}
            </div>
            <h2 className="mt-3 text-lg font-bold tracking-tight text-slate-900">{profile?.fullName || 'Utilizador JIMUR'}</h2>
            <p className="text-[12px] text-slate-500">{roleLabel}</p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              <Badge tone={profile?.status === 'ACTIVE' ? 'green' : 'amber'}>{profile?.status === 'ACTIVE' ? 'Conta activa' : profile?.status || 'Pendente'}</Badge>
              {isAdmin && <Badge tone="blue">Administrador Geral</Badge>}
            </div>

            <dl className="mt-5 space-y-3 text-[12px]">
              <div className="flex items-start gap-2.5"><Mail size={14} className="mt-0.5 shrink-0 text-slate-400" /><div className="min-w-0"><dt className="text-[10px] uppercase tracking-wide text-slate-400">Email</dt><dd className="truncate font-medium text-slate-700">{profile?.email || '—'}</dd></div></div>
              <div className="flex items-start gap-2.5"><Phone size={14} className="mt-0.5 shrink-0 text-slate-400" /><div><dt className="text-[10px] uppercase tracking-wide text-slate-400">Telefone</dt><dd className="font-medium text-slate-700">{profile?.phone || 'Não registado'}</dd></div></div>
              <div className="flex items-start gap-2.5"><CalendarDays size={14} className="mt-0.5 shrink-0 text-slate-400" /><div><dt className="text-[10px] uppercase tracking-wide text-slate-400">Conta criada</dt><dd className="font-medium text-slate-700">{profile?.createdAt ? formatDate(profile.createdAt) : '—'}</dd></div></div>
              <div className="flex items-start gap-2.5"><BadgeCheck size={14} className="mt-0.5 shrink-0 text-slate-400" /><div><dt className="text-[10px] uppercase tracking-wide text-slate-400">Último acesso</dt><dd className="font-medium text-slate-700">{profile?.lastLoginAt ? formatDateTime(profile.lastLoginAt) : '—'}</dd></div></div>
            </dl>

            <button onClick={() => void logout()} className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-red-100 bg-red-50/60 px-3 py-2.5 text-[12px] font-semibold text-red-700 transition hover:bg-red-50">
              <LogOut size={14} /> Terminar sessão
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <Panel title="Perfil e âmbito" subtitle="Função institucional e responsabilidades">
            <div className="flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50/60 p-4">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-700 shadow-sm"><Building2 size={17} /></span>
              <div>
                <p className="text-[12.5px] font-semibold text-emerald-900">{roleLabel}</p>
                <p className="mt-1 text-[11.5px] leading-relaxed text-emerald-900/70">
                  {isAdmin
                    ? 'Administrador Geral nos termos da Adenda v1.2. A responsabilidade é partilhada com o outro Administrador Geral; as operações ficam sujeitas a auditoria.'
                    : 'O acesso é limitado pelas permissões atribuídas ao perfil. Contacte um Administrador Geral para alterações.'}
                </p>
              </div>
            </div>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {isAdmin && (
                <Link to="/app/definicoes" className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/50 px-3.5 py-2.5 text-[11.5px] font-medium text-slate-700 transition hover:border-slate-200 hover:bg-white">
                  Configurações do sistema <ArrowRight size={13} className="text-slate-400" />
                </Link>
              )}
              <Link to="/app/notificacoes" className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/50 px-3.5 py-2.5 text-[11.5px] font-medium text-slate-700 transition hover:border-slate-200 hover:bg-white">
                Notificações <ArrowRight size={13} className="text-slate-400" />
              </Link>
            </div>
          </Panel>

          <Panel title="Permissões efectivas" subtitle={`${permissions.length} permissões atribuídas ao seu perfil`} action={<ShieldCheck size={16} className="text-emerald-600" />}>
            {permissions.length === 0 ? (
              <p className="text-[12px] text-slate-500">Sem permissões atribuídas.</p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {permissions.map((permission: string) => (
                  <span key={permission} className="rounded-lg bg-slate-100 px-2.5 py-1 text-[10.5px] font-medium text-slate-600">
                    {PERMISSION_LABELS[permission] || permission}
                  </span>
                ))}
              </div>
            )}
          </Panel>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 text-[11.5px] leading-relaxed text-slate-500 shadow-[var(--shadow-sm)]">
            <p className="font-semibold text-slate-700">Privacidade e segurança</p>
            <p className="mt-1.5">
              A palavra-passe nunca é exibida nem armazenada em texto simples. As credenciais temporárias são entregues por canal seguro e a alteração no primeiro acesso é obrigatória.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
