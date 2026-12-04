import { FileCheck2, ShieldCheck, AlertTriangle, ArrowRight } from 'lucide-react';
import { ModuleHeader } from '../../components/ui/ModuleHeader';
import { Panel } from '../../components/ui/Panel';
import { StatCard } from '../../components/ui/StatCard';
import { EmptyState } from '../../components/ui/EmptyState';
import { Badge } from '../../components/ui/Badge';

export function PaymentRequestsPage() {
  return (
    <div className="space-y-6">
      <ModuleHeader icon={FileCheck2} eyebrow="Planeamento financeiro" title="Solicitações e autorizações de pagamento" subtitle="Nenhum pagamento deve ser efectuado sem a autorização exigida pelos Estatutos. Autorização e pagamento são operações distintas." />

      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Pendentes" value="—" hint="Aguardam autorização" icon={FileCheck2} tone="amber" />
        <StatCard label="Autorizadas" value="—" hint="Podem ser pagas" icon={ShieldCheck} tone="emerald" />
        <StatCard label="Pagas" value="—" hint="Pagamento efectuado" icon={ShieldCheck} tone="sky" />
        <StatCard label="Rejeitadas / canceladas" value="—" hint="Com motivo registado" icon={AlertTriangle} tone="rose" />
      </div>

      <Panel title="Fluxo de autorização" subtitle="Rastreabilidade obrigatória">
        <div className="grid gap-2.5 sm:grid-cols-5">
          {['Pendente', 'Autorizado', 'Pago', 'Rejeitado', 'Cancelado'].map((step, i) => (
            <div key={step} className="rounded-xl border border-slate-100 bg-slate-50/50 p-3 text-center">
              <div className="mx-auto flex h-7 w-7 items-center justify-center rounded-full bg-white text-[11px] font-bold text-slate-600 shadow-sm">{i + 1}</div>
              <p className="mt-2 text-[11px] font-semibold text-slate-800">{step}</p>
            </div>
          ))}
        </div>
        <div className="mt-4">
          <EmptyState icon={FileCheck2} title="Módulo de solicitações por activar" description="Requer backend: solicitação, motivo, valor, beneficiário, justificativos, encaminhamento, decisão de autorização, registo de pagamento, comprovativo final e histórico." />
        </div>
      </Panel>

      <div className="flex items-start gap-2.5 rounded-xl border border-red-100 bg-red-50/60 px-4 py-3 text-[11.5px] leading-relaxed text-red-700">
        <AlertTriangle size={14} className="mt-0.5 shrink-0" />
        A Tesoureira não deve registar pagamento como autorizado sem registo da autorização competente. Esta regra será aplicada pelo workflow quando o módulo for activado.
      </div>
    </div>
  );
}
