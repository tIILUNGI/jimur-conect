import { useEffect, useMemo, useState } from 'react';
import { BarChart3, Users, ClipboardList, AlertTriangle, CheckCircle2, BookOpen, Layers, FileWarning, ArrowRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, CartesianGrid } from 'recharts';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';
import { ModuleHeader } from '../../components/ui/ModuleHeader';
import { Panel } from '../../components/ui/Panel';
import { StatCard } from '../../components/ui/StatCard';
import { EmptyState } from '../../components/ui/EmptyState';
import { Badge } from '../../components/ui/Badge';
import { percent } from '../../lib/format';

const MEMBER_COLORS = ['#1a6b57', '#2e9a7c', '#d97706', '#dc2626', '#64748b', '#7c3aed'];

export function StatisticsPage() {
  const [data, setData] = useState<any>(null);
  const [members, setMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    Promise.allSettled([api.get('/statistics/overview'), api.get('/members')]).then(([statisticsResponse, membersResponse]) => {
      if (!live) return;
      if (statisticsResponse.status === 'fulfilled') setData(statisticsResponse.value.data);
      else setError('Erro ao carregar os indicadores estatísticos.');
      if (membersResponse.status === 'fulfilled') setMembers(Array.isArray(membersResponse.value.data) ? membersResponse.value.data : []);
      setLoading(false);
    });
    return () => { live = false; };
  }, []);

  const activityData = data ? [
    { name: 'Pendentes', value: data.activities?.pending || 0, fill: '#d97706' },
    { name: 'Realizadas', value: data.activities?.realized || 0, fill: '#1a6b57' },
    { name: 'Não realizadas', value: data.activities?.notRealized || 0, fill: '#dc2626' },
  ] : [];

  const memberStatusData = useMemo(() => {
    const map = new Map<string, number>();
    members.forEach((member) => map.set(member.status || 'OUTRO', (map.get(member.status || 'OUTRO') || 0) + 1));
    return Array.from(map.entries()).map(([name, value], index) => ({ name, value, fill: MEMBER_COLORS[index % MEMBER_COLORS.length] }));
  }, [members]);

  const classData = useMemo(() => {
    const map = new Map<string, number>();
    members.forEach((member) => {
      const name = member.classGroup?.name || 'Sem classe atribuída';
      map.set(name, (map.get(name) || 0) + 1);
    });
    return Array.from(map.entries()).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 6);
  }, [members]);

  const total = data?.members?.total ?? members.length;
  const active = data?.members?.active ?? members.filter((member) => member.status === 'ACTIVE').length;
  const execution = data?.activities?.total ? percent(data.activities.realized || 0, data.activities.total) : 0;

  return (
    <div className="space-y-6">
      <ModuleHeader
        icon={BarChart3}
        eyebrow="Estatística institucional"
        title="Mapa estatístico M.E.O."
        subtitle="Indicadores baseados exclusivamente em dados registados. Fórmulas e classificações oficiais do M.E.O. aguardam validação do Manual DDJL 2022."
        meta={<><span className="inline-flex items-center gap-1.5"><Users size={12} /> {total} membros</span><span className="inline-flex items-center gap-1.5"><ClipboardList size={12} /> {data?.activities?.total ?? 0} actividades</span><span className="inline-flex items-center gap-1.5"><BookOpen size={12} /> Manual DDJL 2022</span></>}
      />

      {error && <div className="rounded-xl border border-red-200/80 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Membros totais" value={total} hint={`${active} activos`} icon={Users} tone="emerald" loading={loading} />
        <StatCard label="Actividades realizadas" value={data?.activities?.realized ?? 0} hint={`${execution}% de execução`} icon={CheckCircle2} tone="sky" loading={loading} />
        <StatCard label="Actividades pendentes" value={data?.activities?.pending ?? 0} hint="Por executar" icon={ClipboardList} tone="amber" loading={loading} />
        <StatCard label="Não realizadas" value={data?.activities?.notRealized ?? 0} hint="Com justificação registada" icon={AlertTriangle} tone="rose" loading={loading} />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Panel title="Execução de actividades" subtitle="Distribuição operacional actual" className="xl:col-span-1">
          {(data?.activities?.total ?? 0) === 0 ? (
            <div className="flex h-[210px] flex-col items-center justify-center gap-2 rounded-xl bg-slate-50/60 text-center">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-slate-400 shadow-sm"><ClipboardList size={17} /></span>
              <p className="text-[12px] font-semibold text-slate-700">Sem actividades registadas</p>
              <p className="text-[10.5px] text-slate-400">Os indicadores surgem após a programação.</p>
            </div>
          ) : (
          <div className="h-[210px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activityData} barSize={34}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eef2ef" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 9.5, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} width={22} />
                <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: 12, border: '1px solid #e5ebe7', fontSize: 12 }} />
                <Bar dataKey="value" radius={[7, 7, 0, 0]}>
                  {activityData.map((entry) => <Cell key={entry.name} fill={entry.fill} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          )}
        </Panel>

        <Panel title="Composição de membros" subtitle="Situação eclesiástica registada">
          {memberStatusData.length === 0 ? (
            <EmptyState icon={Users} title="Sem membros" description="O cadastro alimenta este indicador." compact />
          ) : (
            <>
              <div className="h-[150px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={memberStatusData} dataKey="value" nameKey="name" innerRadius={44} outerRadius={68} paddingAngle={3} strokeWidth={0}>
                      {memberStatusData.map((entry) => <Cell key={entry.name} fill={entry.fill} />)}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e5ebe7', fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-1.5">
                {memberStatusData.map((entry) => (
                  <div key={entry.name} className="flex items-center justify-between text-[11px]">
                    <span className="flex items-center gap-1.5 text-slate-600"><span className="h-1.5 w-1.5 rounded-full" style={{ background: entry.fill }} />{entry.name}</span>
                    <span className="font-semibold text-slate-800">{entry.value}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </Panel>

        <Panel title="Membros por classe" subtitle="Distribuição nas classes registadas">
          {classData.length === 0 ? (
            <EmptyState icon={Layers} title="Sem classes" description="As classes organizacionais aparecerão aqui." compact />
          ) : (
            <div className="space-y-3">
              {classData.map((entry) => {
                const max = classData[0].value || 1;
                return (
                  <div key={entry.name}>
                    <div className="flex items-center justify-between gap-2 text-[11.5px]">
                      <span className="truncate font-medium text-slate-700">{entry.name}</span>
                      <span className="shrink-0 font-semibold text-slate-800">{entry.value}</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-gradient-to-r from-[#176b55] to-[#2e9a7c]" style={{ width: `${Math.max(4, Math.round((entry.value / max) * 100))}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Panel>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.3fr_1fr]">
        <Panel title="Estado de conformidade M.E.O." subtitle="O que falta para emissão oficial">
          <div className="space-y-2.5">
            {[
              { label: 'Campos e categorias do Manual DDJL 2022', state: 'Pendente', tone: 'amber' as const },
              { label: 'Fórmulas oficiais de indicadores', state: 'Pendente', tone: 'amber' as const },
              { label: 'Classificação eclesiástica validada', state: 'Pendente', tone: 'amber' as const },
              { label: 'Dados de membros e actividades registados', state: 'Disponível', tone: 'green' as const },
              { label: 'Exportação e arquivo do mapa estatístico', state: 'Em preparação', tone: 'blue' as const },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/40 px-3.5 py-2.5">
                <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${item.tone === 'green' ? 'bg-emerald-100 text-emerald-700' : item.tone === 'blue' ? 'bg-sky-100 text-sky-700' : 'bg-amber-100 text-amber-700'}`}>
                  {item.tone === 'green' ? <CheckCircle2 size={13} /> : <FileWarning size={13} />}
                </span>
                <span className="min-w-0 flex-1 text-[11.5px] font-medium text-slate-700">{item.label}</span>
                <Badge tone={item.tone}>{item.state}</Badge>
              </div>
            ))}
          </div>
        </Panel>

        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
          <div className="flex items-center gap-2 text-amber-900">
            <AlertTriangle size={17} />
            <h2 className="text-[13.5px] font-semibold">Validação institucional pendente</h2>
          </div>
          <p className="mt-2 text-[11.5px] leading-relaxed text-amber-900/80">
            {data?.meo?.message || 'Campos, fórmulas e classificações do M.E.O. devem seguir o Manual de Estatística DDJL 2022. O sistema não inventa fórmulas nem produz números oficiais sem validação.'}
          </p>
          <p className="mt-3 text-[10.5px] leading-relaxed text-amber-900/60">
            Os indicadores apresentados são contagens operacionais dos dados existentes, não o Mapa Estatístico Oficial.
          </p>
          <Link to="/app/relatorios" className="mt-4 inline-flex items-center gap-1 text-[11px] font-semibold text-amber-900 hover:underline">
            Consultar relatórios institucionais <ArrowRight size={12} />
          </Link>
        </div>
      </div>
    </div>
  );
}
