import { Repeat2, ShieldAlert, FileText, Clock3, CheckCircle2 } from 'lucide-react';
import { ModuleHeader } from '../../components/ui/ModuleHeader';
import { Panel } from '../../components/ui/Panel';
import { EmptyState } from '../../components/ui/EmptyState';
import { Badge } from '../../components/ui/Badge';
import { useAuth } from '../authentication/AuthContext';

export function SubstitutionPage() {
  const { user } = useAuth();
  const isVD = (user?.roles || []).some((r: any) => r.code === 'VICE_DIRECTOR');

  return (
    <div className="space-y-6">
      <ModuleHeader
        icon={Repeat2}
        eyebrow="Direcção"
        title="Substituição do Director"
        subtitle="Exercício temporário da Direcção em caso de impedimento ou vaga, conforme o Artigo 20.º, n.º 2 e o Artigo 16.º dos Estatutos."
      />

      <div className="grid gap-4 xl:grid-cols-3">
        <Panel title="Estado actual" subtitle="Regime de exercício">
          <div className="flex items-center gap-3 rounded-xl border border-emerald-100 bg-emerald-50/60 px-4 py-3">
            <CheckCircle2 size={18} className="text-emerald-600" />
            <div>
              <p className="text-[12.5px] font-semibold text-emerald-900">Sem substituição activa</p>
              <p className="text-[11px] text-emerald-800/70">O Director exerce normalmente as suas funções.</p>
            </div>
          </div>
          {isVD && (
            <p className="mt-3 text-[11px] leading-relaxed text-slate-500">
              A activação da substituição é um acto institucional documentado. Quando activada, o sistema concede temporariamente as permissões necessárias, mantendo a identificação da sua conta em todas as operações.
            </p>
          )}
        </Panel>

        <Panel title="Regras institucionais" subtitle="Conforme os Estatutos" className="xl:col-span-2">
          <div className="grid gap-2.5 sm:grid-cols-2">
            {[
              { title: 'Fundamento documentado', text: 'Registar motivo, base estatutária e período quando conhecido.' },
              { title: 'Permissões temporárias', text: 'Acesso às funções necessárias ao exercício da Direcção, sem alteração permanente do perfil.' },
              { title: 'Rastreabilidade', text: 'Todas as decisões e operações durante a substituição ficam associadas à conta do Vice-Director.' },
              { title: 'Encerramento formal', text: 'Registar o fim da substituição e restaurar as permissões normais.' },
            ].map((item) => (
              <div key={item.title} className="rounded-xl border border-slate-100 bg-slate-50/50 p-3.5">
                <p className="text-[12px] font-semibold text-slate-800">{item.title}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-500">{item.text}</p>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <Panel title="Histórico de exercício da Direcção" subtitle="Substituições anteriores registadas">
        <EmptyState
          icon={Clock3}
          title="Sem registos de substituição"
          description="Quando houver exercício temporário da Direcção, o início, fundamento, decisões e encerramento serão registados aqui."
        />
      </Panel>

      <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-[11.5px] leading-relaxed text-amber-800">
        <ShieldAlert size={14} className="mt-0.5 shrink-0" />
        O sistema não transforma permanentemente o Vice-Director em Director. A activação/desactivação deste modo requer implementação de workflow institucional e autorização competente — disponível quando o backend de substituição for activado.
      </div>
    </div>
  );
}
