import { Megaphone, Send, ClipboardCheck, Clock3, Info } from 'lucide-react';
import { ModuleHeader } from '../../components/ui/ModuleHeader';
import { Panel } from '../../components/ui/Panel';
import { EmptyState } from '../../components/ui/EmptyState';
import { Badge } from '../../components/ui/Badge';

export function RecommendationsPage() {
  return (
    <div className="space-y-6">
      <ModuleHeader
        icon={Megaphone}
        eyebrow="Supervisão"
        title="Recomendações e observações"
        subtitle="Orientações de acompanhamento dirigidas às secretarias e classes, com registo do estado de seguimento."
      />

      <div className="grid gap-3.5 sm:grid-cols-3">
        <div className="rounded-2xl border border-[var(--border)] bg-white p-5 shadow-[var(--shadow-sm)]">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Registadas</p>
          <p className="mt-2 text-2xl font-bold text-slate-800">0</p>
          <p className="mt-1 text-[10.5px] text-slate-400">Total de recomendações</p>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-white p-5 shadow-[var(--shadow-sm)]">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Por acompanhar</p>
          <p className="mt-2 text-2xl font-bold text-amber-700">0</p>
          <p className="mt-1 text-[10.5px] text-slate-400">Aguardam resposta</p>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-white p-5 shadow-[var(--shadow-sm)]">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Acompanhadas</p>
          <p className="mt-2 text-2xl font-bold text-emerald-700">0</p>
          <p className="mt-1 text-[10.5px] text-slate-400">Com seguimento registado</p>
        </div>
      </div>

      <Panel title="Registo de recomendações" subtitle="Acompanhamento dirigido às secretarias e classes">
        <EmptyState
          icon={ClipboardCheck}
          title="Sem recomendações registadas"
          description="As observações e recomendações de supervisão aparecerão aqui. Esta funcionalidade requer a extensão do backend de recomendações (entidade, destinatário, estado e histórico)."
        />
      </Panel>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-[var(--border)] bg-white p-5 shadow-[var(--shadow-sm)]">
          <div className="flex items-center gap-2 text-slate-800"><Send size={15} className="text-emerald-600" /><h3 className="text-[13px] font-semibold">Fluxo previsto</h3></div>
          <ol className="mt-3 space-y-2 text-[11.5px] leading-relaxed text-slate-500">
            <li>1. Vice-Director regista observação ou recomendação para uma secretaria/classe.</li>
            <li>2. O responsável recebe notificação e pode responder com acção tomada.</li>
            <li>3. O Vice-Director acompanha o estado até encerramento.</li>
            <li>4. O histórico fica disponível para o Director e auditoria.</li>
          </ol>
        </div>
        <div className="flex items-start gap-2.5 rounded-2xl border border-sky-100 bg-sky-50/60 p-5 text-[11.5px] leading-relaxed text-sky-900/80">
          <Info size={15} className="mt-0.5 shrink-0 text-sky-600" />
          <span>
            Enquanto o módulo de recomendações não é persistido no backend, utilize <strong>Comunicação institucional</strong> e <strong>Relatórios</strong> para formalizar orientações. Nenhuma recomendação fictícia é criada pelo sistema.
          </span>
        </div>
      </div>
    </div>
  );
}
