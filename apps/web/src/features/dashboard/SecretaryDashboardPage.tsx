import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users, Building2, ClipboardList, CheckCircle2, Clock3, CalendarDays,
  FileText, BarChart3, Bell, ArrowRight,
} from 'lucide-react';
import { api } from '../../lib/api';
import { useAuth } from '../authentication/AuthContext';
import { ModuleHeader } from '../../components/ui/ModuleHeader';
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
      <ModuleHeader
        icon={FileText}
        eyebrow="Secretariado Executivo"
        title={`${greeting}${firstName ? `, ${firstName}` : ''}`}
        subtitle="Painel administrativo da JIMUR: membros, estrutura, reuniões, actividades, estatística e relatórios."
        meta={<><span className="inline-flex items-center gap-1.5"><Users size={12} /> {members.length} membros</span><span className="inline-flex items-center gap-1.5"><Bell size={12} /> Acompanhamento administrativo</span></>}
      />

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
