import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Gavel, CheckCircle2, XCircle, Clock3, FileText, ShieldCheck, AlertTriangle,
  ArrowRight, ClipboardList, MessageSquareWarning,
} from 'lucide-react';
import { api } from '../../lib/api';
import { useAuth } from '../authentication/AuthContext';
import { ModuleHeader } from '../../components/ui/ModuleHeader';
import { Panel } from '../../components/ui/Panel';
import { StatCard } from '../../components/ui/StatCard';
import { EmptyState } from '../../components/ui/EmptyState';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { formatDate, formatDateTime } from '../../lib/format';

export function DecisionsPage() {
  const { user } = useAuth();
  const canReview = !!user?.permissions.includes('activities.review');
  const [activities, setActivities] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [accounts, setAccounts] = useState<any[]>([]);
  const [audit, setAudit] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [reasonFor, setReasonFor] = useState<string | null>(null);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState<string | null>(null);

  async function load() {
    setError(null);
    try {
      const [activityResponse, reportResponse, userResponse, auditResponse] = await Promise.allSettled([
        api.get('/activities'),
        api.get('/reports'),
        api.get('/users'),
        api.get('/audit', { params: { limit: 20 } }),
      ]);
      if (activityResponse.status === 'fulfilled') setActivities(Array.isArray(activityResponse.value.data) ? activityResponse.value.data : []);
      if (reportResponse.status === 'fulfilled') setReports(Array.isArray(reportResponse.value.data) ? reportResponse.value.data : []);
      if (userResponse.status === 'fulfilled') setAccounts(Array.isArray(userResponse.value.data) ? userResponse.value.data : []);
      if (auditResponse.status === 'fulfilled') setAudit(Array.isArray(auditResponse.value.data) ? auditResponse.value.data : []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void load(); }, []);

  async function review(activity: any, reviewStatus: 'VALIDATED' | 'RETURNED') {
    setBusy(activity.id);
    setError(null);
    setNotice(null);
    try {
      await api.post(`/activities/${activity.id}/review-status`, {
        reviewStatus,
        reason: reviewStatus === 'RETURNED' ? reason || 'Devolvida para correcção.' : undefined,
      });
      setNotice(reviewStatus === 'VALIDATED' ? `Actividade "${activity.title}" aprovada.` : `Actividade "${activity.title}" devolvida ao órgão proponente.`);
      setReasonFor(null);
      setReason('');
      await load();
    } catch (e: any) {
      const message = e?.response?.data?.message;
      setError(Array.isArray(message) ? message.join(' ') : message || 'Erro ao registar a decisão.');
    } finally {
      setBusy(null);
    }
  }

  const pendingActivities = useMemo(() => activities.filter((item) => item.reviewStatus === 'SUBMITTED'), [activities]);
  const pendingReports = useMemo(() => reports.filter((item) => !['APPROVED', 'VALIDATED', 'ARCHIVED'].includes(String(item.status || '').toUpperCase())), [reports]);
  const pendingAccounts = useMemo(() => accounts.filter((item) => item.status === 'PENDING_PASSWORD_CHANGE'), [accounts]);
  const recentDecisions = audit.filter((entry) => ['ACTIVITY_REVIEW_STATUS_CHANGED', 'REPORT_APPROVED', 'USER_SUSPENDED', 'USER_ACTIVATED'].includes(entry.action));
  const totalPending = pendingActivities.length + pendingReports.length + pendingAccounts.length;

  return (
    <div className="space-y-6">
      <ModuleHeader
        icon={Gavel}
        eyebrow="Aprovações e acompanhamento"
        title="Orientações e decisões"
        subtitle="Aprecie actividades submetidas, acompanhe relatórios e assegure o cumprimento das orientações institucionais."
        meta={<><span className="inline-flex items-center gap-1.5"><Clock3 size={12} /> {totalPending} matérias pendentes</span><span className="inline-flex items-center gap-1.5"><ShieldCheck size={12} /> Decisões registadas em auditoria</span></>}
      />

      {notice && <div className="rounded-xl border border-emerald-200/80 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</div>}
      {error && <div className="rounded-xl border border-red-200/80 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Actividades por aprovar" value={pendingActivities.length} hint="Submetidas pelos órgãos" icon={ClipboardList} tone="amber" loading={loading} />
        <StatCard label="Relatórios por apreciar" value={pendingReports.length} hint="Aguardam validação institucional" icon={FileText} tone="sky" loading={loading} />
        <StatCard label="Contas por activar" value={pendingAccounts.length} hint="Primeiro acesso pendente" icon={ShieldCheck} tone="rose" loading={loading} />
        <StatCard label="Decisões recentes" value={recentDecisions.length} hint="Últimos 20 registos de auditoria" icon={Gavel} tone="violet" loading={loading} />
      </div>

      <Panel
        title="Actividades a aguardar decisão"
        subtitle="Aprovar autoriza a execução; devolver exige fundamentação registada."
        bodyClassName="p-0"
        action={<Link to="/app/actividades" className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[var(--primary)] hover:underline">Ver todas <ArrowRight size={12} /></Link>}
      >
        {loading ? (
          <div className="space-y-2 p-4">{Array.from({ length: 3 }).map((_, index) => <div key={index} className="h-20 animate-pulse rounded-xl bg-slate-50" />)}</div>
        ) : pendingActivities.length === 0 ? (
          <div className="p-5"><EmptyState icon={CheckCircle2} title="Nenhuma actividade pendente" description="Todas as actividades submetidas foram apreciadas." compact /></div>
        ) : (
          <div className="divide-y divide-slate-100">
            {pendingActivities.map((activity) => (
              <div key={activity.id} className="px-5 py-4">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-start">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700"><Clock3 size={16} /></span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-[13px] font-semibold text-slate-900">{activity.title}</p>
                      <Badge tone="amber">Aguarda aprovação</Badge>
                    </div>
                    <p className="mt-1 text-[11.5px] text-slate-500">
                      {activity.committee?.name || 'Órgão não indicado'}
                      {activity.plannedDate ? ` · ${formatDate(activity.plannedDate)}` : ''}
                      {activity.responsible ? ` · ${activity.responsible}` : ''}
                    </p>
                    {activity.objective && <p className="mt-1 line-clamp-2 text-[11.5px] text-slate-500">{activity.objective}</p>}
                  </div>
                  {canReview && (
                    <div className="flex shrink-0 flex-wrap gap-2">
                      <Button className="px-3 py-1.5 text-[11.5px]" disabled={busy === activity.id} onClick={() => void review(activity, 'VALIDATED')}>
                        <CheckCircle2 size={13} /> Aprovar
                      </Button>
                      <Button variant="secondary" className="px-3 py-1.5 text-[11.5px]" onClick={() => { setReasonFor(reasonFor === activity.id ? null : activity.id); setReason(''); }}>
                        <XCircle size={13} /> Devolver
                      </Button>
                    </div>
                  )}
                </div>

                {reasonFor === activity.id && canReview && (
                  <div className="mt-3 rounded-xl border border-amber-100 bg-amber-50/60 p-3">
                    <label className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-amber-900"><MessageSquareWarning size={12} /> Fundamentação da devolução</label>
                    <textarea
                      className="min-h-[70px] w-full rounded-lg border border-amber-200 bg-white px-3 py-2 text-[12px] outline-none focus:border-amber-400 focus:ring-4 focus:ring-amber-400/10"
                      value={reason}
                      onChange={(event) => setReason(event.target.value)}
                      placeholder="Indique o que debe ser corrigido antes da execução..."
                    />
                    <div className="mt-2 flex justify-end gap-2">
                      <Button variant="ghost" className="px-2.5 py-1 text-[11px]" onClick={() => setReasonFor(null)}>Cancelar</Button>
                      <Button className="bg-amber-600 px-3 py-1 text-[11px] hover:bg-amber-700" disabled={!reason.trim() || busy === activity.id} onClick={() => void review(activity, 'RETURNED')}>
                        Confirmar devolução
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </Panel>

      <div className="grid gap-4 xl:grid-cols-3">
        <Panel title="Relatórios por apreciar" subtitle="Validação institucional" className="xl:col-span-2">
          {pendingReports.length === 0 ? (
            <EmptyState icon={FileText} title="Sem relatórios pendentes" description="Os relatórios submetidos aparecerão nesta lista." compact />
          ) : (
            <div className="space-y-2">
              {pendingReports.slice(0, 6).map((report) => (
                <Link key={report.id} to="/app/relatorios" className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/50 px-3 py-2.5 transition hover:border-slate-200 hover:bg-white">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-slate-500 shadow-sm"><FileText size={14} /></span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12px] font-semibold text-slate-800">{report.title}</p>
                    <p className="truncate text-[10.5px] text-slate-500">{report.type}{report.committee?.name ? ` · ${report.committee.name}` : ''} · {formatDate(report.createdAt)}</p>
                  </div>
                  <Badge tone="amber">{report.status}</Badge>
                </Link>
              ))}
              <Link to="/app/relatorios" className="flex items-center justify-center gap-1 pt-1 text-[11px] font-semibold text-[var(--primary)] hover:underline">Abrir relatórios <ArrowRight size={12} /></Link>
            </div>
          )}
        </Panel>

        <Panel title="Contas por activar" subtitle="Segurança de acesso">
          {pendingAccounts.length === 0 ? (
            <EmptyState icon={ShieldCheck} title="Sem pendências" description="Todas as contas concluíram o primeiro acesso." compact />
          ) : (
            <div className="space-y-2">
              {pendingAccounts.slice(0, 5).map((account) => (
                <div key={account.id} className="flex items-center gap-2.5 rounded-xl bg-slate-50/60 px-3 py-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-100 text-[10px] font-bold text-amber-700">{account.fullName?.slice(0, 2).toUpperCase()}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11.5px] font-semibold text-slate-700">{account.fullName}</p>
                    <p className="truncate text-[10px] text-slate-400">{account.email}</p>
                  </div>
                  <Badge tone="amber">Pendente</Badge>
                </div>
              ))}
              <Link to="/app/utilizadores" className="flex items-center justify-center gap-1 pt-1 text-[11px] font-semibold text-[var(--primary)] hover:underline">Gerir contas <ArrowRight size={12} /></Link>
            </div>
          )}
        </Panel>
      </div>

      <Panel title="Registo de decisões" subtitle="Operações de aprovação e gestão de contas">
        {recentDecisions.length === 0 ? (
          <EmptyState icon={Gavel} title="Sem decisões registadas" description="As aprovações e devoluções ficam registadas na auditoria." compact />
        ) : (
          <div className="space-y-2.5">
            {recentDecisions.slice(0, 8).map((entry) => (
              <div key={entry.id} className="flex items-start gap-2.5">
                <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${entry.outcome === 'FAILURE' ? 'bg-red-500' : 'bg-emerald-500'}`} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11.5px] font-medium text-slate-700">{entry.action.replaceAll('_', ' ').toLowerCase()}</p>
                  <p className="truncate text-[10.5px] text-slate-400">{entry.actorUser?.fullName || 'Sistema'} · {formatDateTime(entry.createdAt)}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </Panel>

      <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-[11.5px] leading-relaxed text-slate-500">
        <AlertTriangle size={14} className="mt-0.5 shrink-0 text-amber-500" />
        O Director Geral não substitui a competência própria dos órgãos. As decisões aqui registadas são operações administrativas auditadas e não atribuem aprovação exclusiva sobre todas as matérias.
      </div>
    </div>
  );
}
