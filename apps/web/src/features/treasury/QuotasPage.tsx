import { HandCoins, Users, AlertTriangle, CheckCircle2, Clock3, FileDown } from 'lucide-react';
import { ModuleHeader } from '../../components/ui/ModuleHeader';
import { Panel } from '../../components/ui/Panel';
import { StatCard } from '../../components/ui/StatCard';
import { EmptyState } from '../../components/ui/EmptyState';

export function QuotasPage() {
  return (
    <div className="space-y-6">
      <ModuleHeader icon={HandCoins} eyebrow="Membros e contribuições" title="Gestão de quotas" subtitle="Controlo de quotas definidas, pagamentos, pendências e histórico individual de contribuições." />

      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Membros sujeitos a quota" value="—" hint="Requer configuração de quotas" icon={Users} tone="emerald" />
        <StatCard label="Quotas recebidas" value="—" hint="Pagamentos registados" icon={CheckCircle2} tone="sky" />
        <StatCard label="Quotas pendentes" value="—" hint="Em dívida" icon={Clock3} tone="amber" />
        <StatCard label="Total arrecadado" value="—" hint="Período seleccionado" icon={HandCoins} tone="violet" />
      </div>

      <Panel title="Mapa de quotas" subtitle="Pagamentos por membro e período">
        <EmptyState icon={HandCoins} title="Módulo de quotas por activar" description="A gestão de quotas requer extensão do backend: definição de quotas, associação a membros, registo de pagamentos parciais/totais, comprovativos e mapa por período. A estrutura da interface está pronta para ligação aos endpoints." />
      </Panel>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-[var(--border)] bg-white p-5 shadow-[var(--shadow-sm)]">
          <h3 className="text-[13px] font-semibold text-slate-900">Capacidades previstas</h3>
          <ul className="mt-3 space-y-1.5 text-[11.5px] text-slate-500">
            {['Definir quotas por período/tipo de membro', 'Registar pagamentos totais ou parciais', 'Identificar atrasos e valores em dívida', 'Emitir comprovativos e recibos', 'Consultar histórico individual (acesso autorizado)', 'Exportar mapa de quotas'].map((item) => (
              <li key={item} className="flex items-start gap-2"><span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-emerald-500" />{item}</li>
            ))}
          </ul>
        </div>
        <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/70 p-5 text-[11.5px] leading-relaxed text-amber-800">
          <AlertTriangle size={15} className="mt-0.5 shrink-0" />
          <span>Os valores de quotas não são inventados. Até à activação do módulo, os pagamentos recebidos podem ser registados como <strong>Receitas</strong> com categoria “Quotas”, mantendo o rasto financeiro.</span>
        </div>
      </div>
    </div>
  );
}
