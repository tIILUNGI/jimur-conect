import { BadgeDollarSign, Target, Calendar, TrendingUp, Info } from 'lucide-react';
import { ModuleHeader } from '../../components/ui/ModuleHeader';
import { Panel } from '../../components/ui/Panel';
import { StatCard } from '../../components/ui/StatCard';
import { EmptyState } from '../../components/ui/EmptyState';

export function CampaignsPage() {
  return (
    <div className="space-y-6">
      <ModuleHeader icon={BadgeDollarSign} eyebrow="Membros e contribuições" title="Campanhas de arrecadação" subtitle="Criação, acompanhamento e prestação de contas de campanhas financeiras da JIMUR." />

      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Campanhas activas" value="—" hint="Em curso" icon={BadgeDollarSign} tone="emerald" />
        <StatCard label="Objectivo total" value="—" hint="Campanhas activas" icon={Target} tone="sky" />
        <StatCard label="Arrecadado" value="—" hint="Contribuições registadas" icon={TrendingUp} tone="violet" />
        <StatCard label="Campanhas encerradas" value="—" hint="Histórico" icon={Calendar} tone="slate" />
      </div>

      <Panel title="Campanhas" subtitle="Registo e acompanhamento">
        <EmptyState icon={BadgeDollarSign} title="Módulo de campanhas por activar" description="Requer backend: criação de campanha, objectivo, período, finalidade, registo de contribuições, progresso, comprovativos e relatório de campanha." />
      </Panel>

      <div className="flex items-start gap-2.5 rounded-xl border border-sky-100 bg-sky-50/60 px-4 py-3 text-[11.5px] leading-relaxed text-sky-900/80">
        <Info size={14} className="mt-0.5 shrink-0 text-sky-600" />
        Enquanto o módulo não é activado, registe as contribuições em <strong>Receitas</strong> com categoria “Campanha de arrecadação” e indique a finalidade na descrição.
      </div>
    </div>
  );
}
