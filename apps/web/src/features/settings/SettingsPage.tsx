import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Settings, ShieldCheck, Bell, Database, Building2, CheckCircle2, Clock3,
  AlertTriangle, ArrowRight, Server, Lock, FileText, Globe,
} from 'lucide-react';
import { api } from '../../lib/api';
import { ModuleHeader } from '../../components/ui/ModuleHeader';
import { Panel } from '../../components/ui/Panel';
import { Badge } from '../../components/ui/Badge';

const MODULES = [
  { name: 'Autenticação e RBAC', detail: 'Perfis, permissões e sessões', permission: null, state: 'Activo' },
  { name: 'Membros', detail: 'Cadastro e situação eclesiástica', permission: 'members.view', state: 'Activo' },
  { name: 'Organização', detail: 'Secretarias, comissões e classes', permission: 'organization.view', state: 'Activo' },
  { name: 'Actividades', detail: 'Programas, aprovação e execução', permission: 'activities.view', state: 'Activo' },
  { name: 'Secretariado', detail: 'Reuniões, actas e expediente', permission: 'secretariat.view', state: 'Activo' },
  { name: 'Finanças', detail: 'Orçamento, receitas e despesas', permission: 'finance.view', state: 'Activo' },
  { name: 'Património', detail: 'Inventário e movimentos', permission: 'assets.view', state: 'Activo' },
  { name: 'Relatórios', detail: 'Consolidação e exportação', permission: 'reports.view', state: 'Activo' },
  { name: 'M.E.O. oficial', detail: 'Fórmulas e categorias DDJL 2022', permission: 'statistics.view', state: 'Pendente' },
];

const DECISIONS = [
  { label: 'M.E.O. — Manual DDJL 2022', owner: 'Validação institucional', tone: 'amber' as const },
  { label: 'Categorias de membro', owner: 'Estrutura eclesiástica', tone: 'amber' as const },
  { label: 'Autorização financeira', owner: 'Tesouraria / Direcção', tone: 'amber' as const },
  { label: 'Modelos finais de relatórios', owner: 'Secretariado Executivo', tone: 'blue' as const },
  { label: 'Privacidade e conservação de dados', owner: 'Administração Geral', tone: 'blue' as const },
  { label: 'Infraestrutura e backups', owner: 'Administração Geral', tone: 'blue' as const },
];

export function SettingsPage() {
  const [health, setHealth] = useState<'checking' | 'ok' | 'error'>('checking');
  const [pendingAccounts, setPendingAccounts] = useState<number | null>(null);

  useEffect(() => {
    let live = true;
    fetch('/api/v1/health')
      .then((response) => { if (live) setHealth(response.ok ? 'ok' : 'error'); })
      .catch(() => { if (live) setHealth('error'); });
    api.get('/users')
      .then(({ data }) => { if (live && Array.isArray(data)) setPendingAccounts(data.filter((account) => account.status === 'PENDING_PASSWORD_CHANGE').length); })
      .catch(() => undefined);
    return () => { live = false; };
  }, []);

  const activeModules = MODULES.filter((module) => module.state === 'Activo').length;

  return (
    <div className="space-y-6">
      <ModuleHeader
        icon={Settings}
        eyebrow="Sistema"
        title="Configurações institucionais"
        subtitle="Estado dos módulos, governação de acessos e matérias que aguardam decisão institucional."
        meta={<><span className="inline-flex items-center gap-1.5"><CheckCircle2 size={12} /> {activeModules} módulos activos</span><span className="inline-flex items-center gap-1.5"><Clock3 size={12} /> {MODULES.length - activeModules} pendente(s)</span><span className="inline-flex items-center gap-1.5"><Server size={12} /> API {health === 'ok' ? 'operacional' : health === 'error' ? 'indisponível' : 'a verificar'}</span></>}
      />

      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-[var(--border)] bg-white p-5 shadow-[var(--shadow-sm)]">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Módulos activos</p>
          <p className="mt-2 text-2xl font-bold text-emerald-700">{activeModules}<span className="text-sm font-medium text-slate-400"> / {MODULES.length}</span></p>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-white p-5 shadow-[var(--shadow-sm)]">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Perfil de segurança</p>
          <p className="mt-2 text-2xl font-bold text-slate-800">RBAC</p>
          <p className="mt-1 text-[10.5px] text-slate-400">Permissões por módulo</p>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-white p-5 shadow-[var(--shadow-sm)]">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Contas pendentes</p>
          <p className="mt-2 text-2xl font-bold text-amber-700">{pendingAccounts ?? '—'}</p>
          <Link to="/app/utilizadores" className="mt-1 inline-flex items-center gap-1 text-[10.5px] font-semibold text-[var(--primary)] hover:underline">Gerir contas <ArrowRight size={10} /></Link>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-white p-5 shadow-[var(--shadow-sm)]">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Serviço API</p>
          <p className={`mt-2 text-2xl font-bold ${health === 'ok' ? 'text-emerald-700' : health === 'error' ? 'text-red-600' : 'text-slate-400'}`}>
            {health === 'ok' ? 'Operacional' : health === 'error' ? 'Indisponível' : 'A verificar'}
          </p>
          <p className="mt-1 text-[10.5px] text-slate-400">/api/v1/health</p>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Panel title="Estado dos módulos" subtitle="Maturidade funcional do sistema" className="xl:col-span-2">
          <div className="grid gap-2 sm:grid-cols-2">
            {MODULES.map((module) => (
              <div key={module.name} className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/40 px-3.5 py-2.5">
                <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${module.state === 'Activo' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                  {module.state === 'Activo' ? <CheckCircle2 size={13} /> : <Clock3 size={13} />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11.5px] font-semibold text-slate-700">{module.name}</p>
                  <p className="truncate text-[10px] text-slate-400">{module.detail}</p>
                </div>
                <Badge tone={module.state === 'Activo' ? 'green' : 'amber'}>{module.state}</Badge>
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="Governação de acessos" subtitle="Adenda v1.2">
          <div className="space-y-3 text-[11.5px] leading-relaxed text-slate-600">
            <div className="flex items-start gap-2.5 rounded-xl bg-emerald-50/60 p-3">
              <ShieldCheck size={15} className="mt-0.5 shrink-0 text-emerald-700" />
              <p>Director Geral e Secretário Executivo são <strong className="text-emerald-800">Administradores Gerais</strong>, em igualdade de estatuto, com responsabilidade partilhada.</p>
            </div>
            <div className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3">
              <Lock size={15} className="mt-0.5 shrink-0 text-slate-500" />
              <p>Palavras-passe nunca são exibidas. Credenciais temporárias são entregues por canal seguro e a alteração é obrigatória no primeiro acesso.</p>
            </div>
            <div className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3">
              <FileText size={15} className="mt-0.5 shrink-0 text-slate-500" />
              <p>Operações administrativas são registadas na auditoria. O Director não detém aprovação exclusiva automática sobre todas as matérias.</p>
            </div>
            <Link to="/app/seguranca" className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2.5 font-semibold text-slate-700 transition hover:bg-slate-50">
              Abrir painel de segurança <ArrowRight size={13} className="text-slate-400" />
            </Link>
          </div>
        </Panel>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="Decisões institucionais pendentes" subtitle="Matérias que não devem ser presumidas pelo sistema">
          <div className="space-y-2">
            {DECISIONS.map((decision) => (
              <div key={decision.label} className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/40 px-3.5 py-2.5">
                <AlertTriangle size={14} className="shrink-0 text-amber-500" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11.5px] font-medium text-slate-700">{decision.label}</p>
                  <p className="text-[10px] text-slate-400">{decision.owner}</p>
                </div>
                <Badge tone={decision.tone}>{decision.tone === 'amber' ? 'Pendente' : 'Em apreciação'}</Badge>
              </div>
            ))}
          </div>
        </Panel>

        <div className="space-y-4">
          <Panel title="Identidade institucional" subtitle="Dados de referência do sistema">
            <div className="flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 p-1.5">
                <img src="/images/favicon-emblem.png" alt="JIMUR" className="h-full w-full object-contain" />
              </span>
              <div>
                <p className="text-[12.5px] font-semibold text-slate-800">Juventude da Igreja Metodista Unida de Redentor</p>
                <p className="mt-0.5 text-[11px] text-slate-500">JIMUR · Intranet oficial JIMUR CONECT</p>
              </div>
            </div>
            <div className="mt-4 grid gap-2 text-[11px] text-slate-500">
              <a href="mailto:jimur.redentor@gmail.com" className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 transition hover:bg-slate-100"><Globe size={13} /> jimur.redentor@gmail.com</a>
              <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2"><Building2 size={13} /> Estrutura orgânica gerida em Organização</div>
            </div>
          </Panel>

          <Panel title="Operação e dados" subtitle="Infraestrutura e conservação">
            <div className="space-y-2.5 text-[11.5px] leading-relaxed text-slate-600">
              <div className="flex items-start gap-2.5"><Database size={14} className="mt-0.5 shrink-0 text-slate-400" /><p>Base de dados relacional com migrações Prisma e registo de auditoria.</p></div>
              <div className="flex items-start gap-2.5"><Bell size={14} className="mt-0.5 shrink-0 text-slate-400" /><p>Notificações internas por perfil e por permissão de módulo.</p></div>
              <div className="flex items-start gap-2.5"><Lock size={14} className="mt-0.5 shrink-0 text-slate-400" /><p>Backups, retenção e ambiente cloud aguardam decisão institucional expressa.</p></div>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
