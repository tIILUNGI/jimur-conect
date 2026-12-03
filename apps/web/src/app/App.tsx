export function App() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-col gap-1 px-4 py-6 sm:px-6">
          <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
            JIMUR — Juventude Metodista Unida de Redentor
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">JIMUR CONECT</h1>
          <p className="max-w-2xl text-sm text-slate-600">
            Plataforma privada de gestão organizacional. Fundação técnica em preparação — a autenticação e os módulos
            internos serão implementados por fases verificadas antes de qualquer utilização com dados reais.
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">Estado da fundação</h2>
          <ul className="mt-4 space-y-2 text-sm text-slate-700">
            <li className="flex gap-2">
              <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-amber-500" aria-hidden="true" />
              <span>Monorepo, API e Web: em configuração na Fase 1.</span>
            </li>
            <li className="flex gap-2">
              <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-slate-300" aria-hidden="true" />
              <span>Autenticação, RBAC e auditoria: pendentes (Tarefa 1.2+).</span>
            </li>
            <li className="flex gap-2">
              <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-slate-300" aria-hidden="true" />
              <span>Módulos de negócio: não implementados.</span>
            </li>
          </ul>
          <p className="mt-6 text-xs text-slate-500">
            Ambiente de desenvolvimento. Não utilizar dados reais de membros.
          </p>
        </section>
      </main>
    </div>
  );
}
