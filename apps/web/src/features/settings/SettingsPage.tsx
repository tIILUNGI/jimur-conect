import { Card } from '../../components/ui/Card';
import { PageHeader } from '../../components/ui/PageHeader';

export function SettingsPage() {
  return <div>
    <PageHeader title="Definições" subtitle="Configurações do sistema e parâmetros institucionais." />
    <div className="grid gap-4 lg:grid-cols-2">
      <Card className="p-5"><h2 className="font-semibold text-slate-900">Perfis e permissões</h2><p className="mt-2 text-sm text-slate-600">RBAC activo no backend. Director e Secretário Executivo são Administradores Gerais (Adenda v1.2). Gestão avançada de perfis/permissões pode ser expandida nesta área.</p></Card>
      <Card className="p-5"><h2 className="font-semibold text-slate-900">Auditoria</h2><p className="mt-2 text-sm text-slate-600">Eventos auth/admin registados na base de dados. Endpoint `/api/v1/audit` disponível para utilizadores com `audit.view`.</p></Card>
      <Card className="p-5"><h2 className="font-semibold text-slate-900">Backups e operação</h2><p className="mt-2 text-sm text-slate-600">Docker/Postgres configurado localmente. Backup/restauro e infraestrutura cloud permanecem pendentes de decisão institucional (secção 17).</p></Card>
      <Card className="p-5"><h2 className="font-semibold text-slate-900">Decisões pendentes</h2><p className="mt-2 text-sm text-slate-600">M.E.O. (Manual DDJL 2022), categorias de membro, validação institucional de actividades, autorização financeira, modelos finais de relatórios, privacidade/conservação, infraestrutura.</p></Card>
    </div>
  </div>;
}
