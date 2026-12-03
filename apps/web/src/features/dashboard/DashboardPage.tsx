import { useAuth } from '../authentication/AuthContext';

export function DashboardPage() {
  const { user } = useAuth();
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Painel interno</p>
        <h1 className="text-2xl font-semibold text-slate-900">Bem-vindo, {user?.fullName}</h1>
        <p className="text-sm text-slate-600">Fundação Fase 1 em construção. Módulos de negócio serão activados por fases verificadas.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Membros', value: '—', note: 'Módulo não implementado (Fase 2)' },
          { label: 'Actividades', value: '—', note: 'Módulo não implementado (Fase 4)' },
          { label: 'Reuniões', value: '—', note: 'Módulo não implementado (Fase 3)' },
          { label: 'Relatórios', value: '—', note: 'Módulo não implementado (Fase 6/7)' },
        ].map((c) => (
          <div key={c.label} className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
            <div className="text-sm text-slate-500">{c.label}</div>
            <div className="mt-2 text-2xl font-semibold text-slate-900">{c.value}</div>
            <div className="mt-1 text-xs text-slate-500">{c.note}</div>
          </div>
        ))}
      </div>

      {user?.mustChangePassword && (
        <div className="rounded-md border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          A sua conta está marcada para alteração obrigatória de palavra-passe. Utilize a recuperação/confirmação segura ou contacte a administração.
        </div>
      )}
    </div>
  );
}
