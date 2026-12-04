import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users, Building2, ClipboardList, CheckCircle2, Clock3, CalendarDays,
  FileText, BarChart3, ArrowRight, Activity,
} from 'lucide-react';
import { api } from '../../lib/api';
import { useAuth } from '../authentication/AuthContext';
import { Panel } from '../../components/ui/Panel';
import { StatCard } from '../../components/ui/StatCard';
import { EmptyState } from '../../components/ui/EmptyState';

export function SecretaryDashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<any>({ members: [], activities: [], meetings: [], reports: [], committees: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let live = true;
    Promise.allSettled([
      api.get('/members'),
      api.get('/activities'),
      api.get('/meetings'),
      api.get('/reports'),
      api.get('/committees'),
    ]).then((responses) => {
      if (!live) return;
      const value = (index: number) => responses[index].status === 'fulfilled'
        ? (responses[index] as PromiseFulfilledResult<any>).value.data
        : [];
      setData({
        members: value(0),
        activities: value(1),
        meetings: value(2),
        reports: value(3),
        committees: value(4),
      });
      setLoading(false);
    });
    return () => { live = false; };
  }, []);

  const members = Array.isArray(data.members) ? data.members : [];
  const activities = Array.isArray(data.activities) ? data.activities : [];
  const meetings = Array.isArray(data.meetings) ? data.meetings : [];
  const reports = Array.isArray(data.reports) ? data.reports : [];
  const committees = Array.isArray(data.committees) ? data.committees : [];
  const activeMembers = members.filter((item: any) => item.status === 'ACTIVE').length;
  const inactiveMembers = members.filter((item: any) => item.status === 'INACTIVE').length;
  const transferredMembers = members.filter((item: any) => item.status === 'TRANSFERRED').length;
  const realized = activities.filter((item: any) => item.executionStatus === 'REALIZED').length;
  const pending = activities.filter((item: any) => item.executionStatus === 'PENDING').length;
  const notRealized = activities.filter((item: any) => item.executionStatus === 'NOT_REALIZED').length;
  const pendingReports = reports.filter((item: any) => !['APPROVED', 'VALIDATED'].includes(String(item.status || '').toUpperCase())).length;
  const firstName = user?.fullName?.split(' ').filter(Boolean)[0] || '';
  const greeting = new Date().getHours() < 12 ? 'Bom dia' : new Date().getHours() < 19 ? 'Boa tarde' : 'Boa noite';

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl border border-[#123e32]/20 bg-gradient-to-br from-[#0a1712] via-[#123e32] to-[#176b55] p-6 text-white shadow-[0_24px_60px_rgba(10,23,18,0.22)] sm:p-7">
        <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-[#f2c94c]/15 blur-3xl" />
        <div className="absolute -bottom-16 left-1/3 h-48 w-48 rounded-full bg-emerald-300/10 blur-3xl" />
        <div className="relative flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#f2c94c]">
              <Activity size={12} /> Secretariado Executivo · JIMUR
            </p>
            <h1 className="mt-4 text-2xl font-bold tracking-tight sm:text-[32px]">{greeting}{firstName ? `, ${firstName}` : ''}.</h1>
            <p className="mt-2 max-w-2xl text-[13.5px] leading-relaxed text-white/75">
              Gestão administrativa, documental e organizacional da JIMUR — com acompanhamento dos membros, reuniões, actividades, estatística e relatórios.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/50">Membros</p>
              <p className="mt-1 text-lg font-bold text-[#f2c94c]">{members.length}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/50">Execução</p>
              <p className="mt-1 text-lg font-bold text-white">{activities.length ? Math.round((realized / activities.length) * 100) : 0}%</p>
            </div>
            <div className="col-span-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 sm:col-span-1">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/50">Relatórios</p>
              <p className="mt-1 text-lg font-bold text-white">{pendingReports} pendentes</p>
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard to="/app/membros" label="Membros registados" value={members.length} hint={`${activeMembers} activos · ${inactiveMembers} inactivos · ${transferredMembers} transferidos`} icon={Users} tone="emerald" loading={loading} />
        <StatCard to="/app/secretarias" label="Secretarias e comissões" value={committees.length} hint="Estrutura acompanhada" icon={Building2} tone="sky" loading={loading} />
        <StatCard to="/app/actividades" label="Actividades programadas" value={activities.length} hint={`${realized} realizadas · ${pending} pendentes`} icon={ClipboardList} tone="amber" loading={loading} />
        <StatCard to="/app/relatorios" label="Relatórios por acompanhar" value={pendingReports} hint="Rascunhos ou submetidos" icon={FileText} tone="violet" loading={loading} />
      </div>

      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard to="/app/actividades" label="Actividades realizadas" value={realized} hint={`${activities.length ? Math.round((realized / activities.length) * 100) : 0}% de execução`} icon={CheckCircle2} tone="emerald" loading={loading} />
        <StatCard to="/app/actividades" label="Actividades pendentes" value={pending} hint="Por executar" icon={Clock3} tone="amber" loading={loading} />
        <StatCard to="/app/actividades" label="Não realizadas" value={notRealized} hint="Requerem justificação" icon={ClipboardList} tone="rose" loading={loading} />
        <StatCard to="/app/reunioes" label="Reuniões registadas" value={meetings.length} hint="Actas e presenças" icon={CalendarDays} tone="slate" loading={loading} />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Panel title="Fluxo do Secretariado" subtitle="Acesso directo às responsabilidades do cargo" className="xl:col-span-2">
          <div className="grid gap-2 sm:grid-cols-2">
            {[
              { to: '/app/membros', label: 'Actualizar rol de membros', detail: 'Fichas, classes, categorias e ocorrências', icon: Users },
              { to: '/app/reunioes', label: 'Organizar reuniões e actas', detail: 'Convocatórias, presenças e deliberações', icon: FileText },
              { to: '/app/documentos', label: 'Organizar arquivo documental', detail: 'Documentos, categorias e referências', icon: FileText },
              { to: '/app/estatistica', label: 'Preparar o M.E.O.', detail: 'Número real, físico, ocorrências e diferenças', icon: BarChart3 },
            ].map((item) => {
              const Icon = item.icon;
              return <Link key={item.to} to={item.to} className="group flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/50 p-3 transition hover:border-emerald-200 hover:bg-white"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[var(--primary)] shadow-sm"><Icon size={16} /></span><span className="min-w-0 flex-1"><span className="block text-[12px] font-semibold text-slate-800">{item.label}</span><span className="block text-[10.5px] text-slate-500">{item.detail}</span></span><ArrowRight size={13} className="text-slate-300 transition group-hover:text-[var(--primary)]" /></Link>;
            })}
          </div>
        </Panel>
        <Panel title="Próximas reuniões" subtitle="Agenda registada">
          {meetings.length === 0 ? <EmptyState icon={CalendarDays} title="Sem reuniões registadas" description="Crie uma reunião para iniciar o acompanhamento." compact /> : <div className="space-y-2">{meetings.slice(0, 5).map((meeting: any) => <Link key={meeting.id} to="/app/reunioes" className="block rounded-xl border border-slate-100 p-3 hover:bg-slate-50"><p className="truncate text-[12px] font-semibold text-slate-800">{meeting.title}</p><p className="mt-1 text-[10.5px] text-slate-500">{meeting.date ? new Date(meeting.date).toLocaleDateString('pt-AO') : 'Data não definida'}</p></Link>)}</div>}
        </Panel>
      </div>
    </div>
  );
}
