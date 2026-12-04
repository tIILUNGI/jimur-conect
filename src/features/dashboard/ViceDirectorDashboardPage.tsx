import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Network, ClipboardList, CheckCircle2, XCircle, Clock3, AlertTriangle, CalendarDays,
  FileText, MessageSquare, ArrowRight, Building2, Target, Activity,
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';
import { api } from '../../lib/api';
import { useAuth } from '../authentication/AuthContext';
import { StatCard } from '../../components/ui/StatCard';
import { Panel } from '../../components/ui/Panel';
import { EmptyState } from '../../components/ui/EmptyState';
import { Badge } from '../../components/ui/Badge';
import { formatDate, percent } from '../../lib/format';

export function ViceDirectorDashboardPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<{ committees: any[]; activities: any[]; meetings: any[]; reports: any[]; classes: any[] }>({
    committees: [], activities: [], meetings: [], reports: [], classes: [],
  });

  useEffect(() => {
    let live = true;
    Promise.allSettled([
      api.get('/committees'),
      api.get('/activities'),
      api.get('/meetings'),
      api.get('/reports'),
      api.get('/classes'),
    ]).then(([c, a, m, r, cl]) => {
      if (!live) return;
      setData({
        committees: c.status === 'fulfilled' && Array.isArray(c.value.data) ? c.value.data : [],
        activities: a.status === 'fulfilled' && Array.isArray(a.value.data) ? a.value.data : [],
        meetings: m.status === 'fulfilled' && Array.isArray(m.value.data) ? m.value.data : [],
        reports: r.status === 'fulfilled' && Array.isArray(r.value.data) ? r.value.data : [],
        classes: cl.status === 'fulfilled' && Array.isArray(cl.value.data) ? cl.value.data : [],
      });
      setLoading(false);
    });
    return () => { live = false; };
  }, []);

  const now = new Date();
  const activities = data.activities;
  const realized = activities.filter((a) => a.executionStatus === 'REALIZED').length;
  const notRealized = activities.filter((a) => a.executionStatus === 'NOT_REALIZED').length;
  const pending = activities.filter((a) => a.executionStatus === 'PENDING').length;
  const overdue = activities.filter((a) => a.executionStatus === 'PENDING' && a.plannedDate && new Date(a.plannedDate) < now).length;
  const upcoming = activities
    .filter((a) => a.plannedDate && new Date(a.plannedDate) >= now)
    .sort((a, b) => new Date(a.plannedDate).getTime() - new Date(b.plannedDate).getTime())
    .slice(0, 6);
  const upcomingMeetings = data.meetings
    .filter((m) => m.status !== 'CANCELLED' && new Date(m.date) >= now)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 5);
  const submittedReports = data.reports.filter((r) => r.status === 'SUBMITTED').length;
  const pendingReports = data.reports.filter((r) => r.status === 'DRAFT' || r.status === 'RETURNED').length;

  const committeeStats = useMemo(() => data.committees.map((c) => {
    const items = activities.filter((a) => a.committeeId === c.id);
    const done = items.filter((a) => a.executionStatus === 'REALIZED').length;
    const late = items.filter((a) => a.executionStatus === 'PENDING' && a.plannedDate && new Date(a.plannedDate) < now).length;
    return { ...c, total: items.length, done, late, progress: percent(done, items.length) };
  }).sort((a, b) => b.late - a.late || b.total - a.total), [data.committees, activities]);

  const attention = committeeStats.filter((c) => c.late > 0 || (c.total > 0 && c.progress < 40)).slice(0, 5);

  const chartData = [
    { name: 'Realizadas', value: realized, fill: '#1a6b57' },
    { name: 'Pendentes', value: pending, fill: '#d97706' },
    { name: 'Não realizadas', value: notRealized, fill: '#dc2626' },
  ];

  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 12) return 'Bom dia';
    if (h < 18) return 'Boa tarde';
    return 'Boa noite';
  })();
  const firstName = user?.fullName?.split(' ')[0] || 'Vice-Director';

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl border border-[#123e32]/20 bg-gradient-to-br from-[#0a1712] via-[#123e32] to-[#176b55] p-6 text-white shadow-[0_24px_60px_rgba(10,23,18,0.22)] sm:p-7">
        <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-[#f2c94c]/15 blur-3xl" />
        <div className="absolute -bottom-16 left-1/3 h-48 w-48 rounded-full bg-emerald-300/10 blur-3xl" />
        <div className="relative flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#f2c94c]">
              <Activity size={12} /> Acompanhamento institucional
            </p>
            <h1 className="mt-4 text-2xl font-bold tracking-tight sm:text-[32px]">{greeting}, {firstName}.</h1>
            <p className="mt-2 max-w-2xl text-[13.5px] leading-relaxed text-white/75">
              Supervisão do funcionamento das secretarias, das actividades nas classes e do cumprimento das orientações do Director.
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-right">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/50">Execução global</p>
            <p className="mt-1 text-2xl font-bold text-[#f2c94c]">{percent(realized, activities.length)}%</p>
            <p className="text-[11px] text-white/60">{realized} de {activities.length} actividades</p>
          </div>
        </div>
      </section>

      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Secretarias e comissões" value={data.committees.length} hint="Órgãos acompanhados" icon={Network} tone="emerald" loading={loading} />
        <StatCard label="Actividades programadas" value={activities.length} hint={`${pending} pendentes`} icon={ClipboardList} tone="sky" loading={loading} />
        <StatCard label="Actividades realizadas" value={realized} hint={`${notRealized} não realizadas`} icon={CheckCircle2} tone="violet" loading={loading} />
        <StatCard label="Actividades atrasadas" value={overdue} hint="Requerem acompanhamento" icon={AlertTriangle} tone="rose" loading={loading} />
      </div>

      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Próximas actividades" value={upcoming.length} hint="No calendário futuro" icon={CalendarDays} tone="amber" loading={loading} />
        <StatCard label="Reuniões agendadas" value={upcomingMeetings.length} hint="Próximos encontros" icon={FileText} tone="sky" loading={loading} />
        <StatCard label="Relatórios submetidos" value={submittedReports} hint={`${pendingReports} pendentes/rascunho`} icon={FileText} tone="emerald" loading={loading} />
        <StatCard label="Classes locais" value={data.classes.length} hint="Em acompanhamento" icon={Building2} tone="slate" loading={loading} />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Panel title="Estado das actividades" subtitle="Distribuição por execução" className="xl:col-span-1">
          {activities.length === 0 ? (
            <EmptyState icon={ClipboardList} title="Sem actividades" description="As actividades programadas pelas secretarias aparecerão aqui." compact />
          ) : (
            <div className="h-[210px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} barSize={36}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#eef2ef" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 10.5, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 10.5, fill: '#94a3b8' }} axisLine={false} tickLine={false} width={24} />
                  <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: 12, border: '1px solid #e5ebe7', fontSize: 12 }} />
                  <Bar dataKey="value" radius={[7, 7, 0, 0]}>{chartData.map((e) => <Cell key={e.name} fill={e.fill} />)}</Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Panel>

        <Panel title="Acompanhamento por secretaria" subtitle="Progresso e atrasos" className="xl:col-span-2" action={<Link to="/app/secretarias" className="text-[11px] font-semibold text-[var(--primary)] hover:underline">Ver todas</Link>}>
          {committeeStats.length === 0 ? (
            <EmptyState icon={Network} title="Sem secretarias" description="As secretarias e comissões registadas aparecerão aqui." compact />
          ) : (
            <div className="space-y-3">
              {committeeStats.slice(0, 6).map((c) => (
                <div key={c.id} className="flex items-center gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2 text-[11.5px]">
                      <span className="truncate font-medium text-slate-700">{c.name}</span>
                      <span className="shrink-0 text-slate-400">{c.done}/{c.total} · {c.progress}%</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-gradient-to-r from-[#176b55] to-[#2e9a7c]" style={{ width: `${c.progress}%` }} />
                    </div>
                  </div>
                  {c.late > 0 ? <Badge tone="red">{c.late} atrasada(s)</Badge> : c.total === 0 ? <Badge tone="default">Sem plano</Badge> : <Badge tone="green">Em dia</Badge>}
                </div>
              ))}
            </div>
          )}
        </Panel>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="Secretarias que necessitam de acompanhamento" subtitle="Atrasos ou execução baixa" action={<Link to="/app/secretarias" className="text-[11px] font-semibold text-[var(--primary)] hover:underline">Acompanhar</Link>}>
          {attention.length === 0 ? (
            <EmptyState icon={CheckCircle2} title="Sem alertas críticos" description="Nenhuma secretaria apresenta atrasos ou execução baixa neste momento." compact />
          ) : (
            <div className="space-y-2.5">
              {attention.map((c) => (
                <div key={c.id} className="flex items-center gap-3 rounded-xl border border-amber-100 bg-amber-50/40 px-3.5 py-2.5">
                  <AlertTriangle size={14} className="shrink-0 text-amber-600" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12px] font-semibold text-slate-800">{c.name}</p>
                    <p className="text-[10.5px] text-slate-500">{c.late > 0 ? `${c.late} actividade(s) atrasada(s)` : `Execução em ${c.progress}%`}</p>
                  </div>
                  <Link to={`/app/comissoes/${c.id}`} className="shrink-0 text-[10.5px] font-semibold text-[var(--primary)] hover:underline">Abrir</Link>
                </div>
              ))}
            </div>
          )}
        </Panel>

        <Panel title="Próximas actividades" subtitle="Calendário operacional" action={<Link to="/app/actividades" className="text-[11px] font-semibold text-[var(--primary)] hover:underline">Ver todas</Link>}>
          {upcoming.length === 0 ? (
            <EmptyState icon={CalendarDays} title="Sem actividades futuras" description="As próximas actividades programadas aparecerão aqui." compact />
          ) : (
            <div className="space-y-2.5">
              {upcoming.map((a) => (
                <div key={a.id} className="flex items-start gap-3">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12px] font-medium text-slate-800">{a.title}</p>
                    <p className="text-[10.5px] text-slate-400">{formatDate(a.plannedDate)} · {a.committee?.name || 'Sem secretaria'}</p>
                  </div>
                  <Badge tone={a.executionStatus === 'REALIZED' ? 'green' : 'amber'}>{a.executionStatus === 'REALIZED' ? 'Realizada' : 'Pendente'}</Badge>
                </div>
              ))}
            </div>
          )}
        </Panel>
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-[11.5px] leading-relaxed text-slate-500">
        <MessageSquare size={14} className="mt-0.5 shrink-0 text-slate-400" />
        Perfil de consulta e supervisão. Pode registar observações e recomendações, mas não editar directamente os registos operacionais das secretarias. A substituição do Director, quando activada, deve ficar documentada.
      </div>
    </div>
  );
}
