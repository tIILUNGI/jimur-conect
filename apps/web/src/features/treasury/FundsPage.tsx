import { Landmark, Wallet, ArrowUpDown, AlertTriangle } from 'lucide-react';
import { ModuleHeader } from '../../components/ui/ModuleHeader';
import { Panel } from '../../components/ui/Panel';
import { StatCard } from '../../components/ui/StatCard';
import { EmptyState } from '../../components/ui/EmptyState';

export function FundsPage() {
  return (
    <div className="space-y-6">
      <ModuleHeader icon={Landmark} eyebrow="Movimentos financeiros" title="Fundos e depósitos" subtitle="Controlo separado de caixa e depósitos bancários, com comprovativos e reconciliação." />

      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Saldo em caixa" value="—" hint="Requer registo de caixa" icon={Wallet} tone="emerald" />
        <StatCard label="Saldo bancário" value="—" hint="Requer registo de depósitos" icon={Landmark} tone="sky" />
        <StatCard label="Depósitos" value="—" hint="Movimentos registados" icon={ArrowUpDown} tone="violet" />
        <StatCard label="Diferenças" value="—" hint="Reconciliação" icon={AlertTriangle} tone="amber" />
      </div>

      <Panel title="Movimentos de fundos" subtitle="Caixa, depósitos, levantamentos e transferências">
        <EmptyState icon={Landmark} title="Módulo de fundos por activar" description="Requer backend: registo de caixa, depósitos bancários, instituição, data, comprovativo, levantamentos, transferências e reconciliação caixa/banco." />
      </Panel>

      <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-[11.5px] leading-relaxed text-amber-800">
        <AlertTriangle size={14} className="mt-0.5 shrink-0" />
        O saldo actual apresentado no Dashboard financeiro resulta dos movimentos de receitas e despesas. A separação caixa/banco será activada com o módulo de fundos.
      </div>
    </div>
  );
}
