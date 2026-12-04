import { useEffect, useMemo, useState } from 'react';
import { GraduationCap, Users, ClipboardList, AlertTriangle, Search } from 'lucide-react';
import { api } from '../../lib/api';
import { ModuleHeader } from '../../components/ui/ModuleHeader';
import { Panel } from '../../components/ui/Panel';
import { StatCard } from '../../components/ui/StatCard';
import { EmptyState } from '../../components/ui/EmptyState';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { percent } from '../../lib/format';

export function ClassesOverviewPage() {
  const [classes, setClasses] = useState<any[]>([]);
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    let live = true;
    Promise.allSettled([api.get('/classes'), api.get('/activities')]).then(([c, a]) => {
      if (!live) return;
      if (c.status === 'fulfilled') setClasses(Array.isArray(c.value.data) ? c.value.data : []);
      if (a.status === 'fulfilled') setActivities(Array.isArray(a.value.data) ? a.value.data : []);
      if (c.status === 'rejected') setError('Erro ao carregar classes.');
      setLoading(false);
    });
    return () => { live = false; };
  }, []);

  const rows = useMemo(() => classes.map((cls) => {
    // Activities are linked to committees; class-level activities may not be directly linked in schema.
    // We show class membership and note that activity linkage is by committee/responsible.
    return {
      ...cls,
      members: cls._count?.members ?? 0,
    };
  }).filter((cls) => `${cls.name} ${cls.description || ''}`.toLowerCase().includes(query.trim().toLowerCase())), [classes, query]);

  const totalMembers = classes.reduce((sum, c) => sum + (c._count?.members || 0), 0);

  return (
    <div className="space-y-6">
      <ModuleHeader
        icon={GraduationCap}
        eyebrow="Acompanhamento"
        title="Classes locais"
        subtitle="Acompanhamento das classes, membros e actividades associadas. A ligação directa classe-actividade depende do registo operacional nas secretarias."
        meta={<><span className="inline-flex items-center gap-1.5"><GraduationCap size={12} /> {classes.length} classes</span><span className="inline-flex items-center gap-1.5"><Users size={12} /> {totalMembers} membros</span></>}
      />

      {error && <div className="rounded-xl border border-red-200/80 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="grid gap-3.5 sm:grid-cols-3">
        <StatCard label="Classes registadas" value={classes.length} hint="Estrutura local" icon={GraduationCap} tone="emerald" loading={loading} />
        <StatCard label="Membros nas classes" value={totalMembers} hint="Distribuição actual" icon={Users} tone="sky" loading={loading} />
        <StatCard label="Actividades totais" value={activities.length} hint="Referência global" icon={ClipboardList} tone="violet" loading={loading} />
      </div>

      <Panel title="Classes" subtitle={`${rows.length} classes`} action={
        <div className="relative w-52">
          <Search size={13} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input className="!py-1.5 !pl-8 !text-[11px]" placeholder="Filtrar classe..." value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
      } bodyClassName="p-0">
        {loading ? (
          <div className="space-y-2 p-4">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-12 animate-pulse rounded-xl bg-slate-50" />)}</div>
        ) : rows.length === 0 ? (
          <div className="p-5"><EmptyState icon={GraduationCap} title="Sem classes" description="As classes locais registadas aparecerão aqui." /></div>
        ) : (
          <div className="divide-y divide-slate-100">
            {rows.map((cls) => (
              <div key={cls.id} className="flex items-center gap-3 px-5 py-3.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700"><GraduationCap size={15} /></span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12.5px] font-semibold text-slate-800">{cls.name}</p>
                  <p className="truncate text-[10.5px] text-slate-400">{cls.description || 'Sem descrição registada.'}</p>
                </div>
                <Badge tone="blue">{cls.members} membros</Badge>
              </div>
            ))}
          </div>
        )}
      </Panel>

      <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-[11.5px] leading-relaxed text-amber-800">
        <AlertTriangle size={14} className="mt-0.5 shrink-0" />
        A associação directa de actividades a classes locais requer campo de ligação no modelo de actividades. Actualmente o acompanhamento por classe é feito pela composição de membros e pela supervisão das secretarias responsáveis.
      </div>
    </div>
  );
}
