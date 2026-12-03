import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';
import { Card } from '../../components/ui/Card';
import { PageHeader } from '../../components/ui/PageHeader';

export function SettingsPage() {
  const modules = [
    { name: 'Auth/RBAC', status: 'Activo' },
    { name: 'Membros', status: 'Activo' },
    { name: 'Actividades', status: 'Activo' },
    { name: 'Secretariado', status: 'Activo' },
    { name: 'Tesouraria', status: 'Activo' },
    { name: 'M.E.O. Oficial', status: 'Pendente validação' },
  ];
  const chartData = [
    { name: 'Activos', value: modules.filter(m => m.status === 'Activo').length, fill: '#1f5c4d' },
    { name: 'Pendentes', value: modules.filter(m => m.status !== 'Activo').length, fill: '#d97706' },
  ];

  return <div className="space-y-6">
    <PageHeader title="Definições" subtitle="Configurações do sistema e parâmetros institucionais." />

    <div className="grid gap-4 sm:grid-cols-3">
      <Card className="p-5"><div className="text-sm text-slate-500">Módulos activos</div><div className="mt-2 text-3xl font-semibold text-emerald-700">{chartData[0].value}</div></Card>
      <Card className="p-5"><div className="text-sm text-slate-500">Pendentes validação</div><div className="mt-2 text-3xl font-semibold text-amber-700">{chartData[1].value}</div></Card>
      <Card className="p-5"><div className="text-sm text-slate-500">Perfil de segurança</div><div className="mt-2 text-3xl font-semibold">RBAC</div></Card>
    </div>

    <Card className="p-5">
      <h2 className="text-base font-semibold text-slate-900 mb-1">Estado dos módulos</h2>
      <p className="text-sm text-slate-500 mb-4">Visão geral da maturidade funcional</p>
      <div className="h-48"><ResponsiveContainer width="100%" height="100%"><BarChart data={chartData}><CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" /><XAxis dataKey="name" tick={{fontSize:12}} /><YAxis allowDecimals={false} tick={{fontSize:12}} /><Tooltip /><Bar dataKey="value" name="Módulos" radius={[6,6,0,0]}>{chartData.map((d,i)=><Cell key={i} fill={d.fill} />)}</Bar></BarChart></ResponsiveContainer></div>
    </Card>

    <div className="grid gap-4 lg:grid-cols-2">
      <Card className="p-5"><h2 className="font-semibold text-slate-900">Perfis e permissões</h2><p className="mt-2 text-sm text-slate-600">RBAC activo no backend. Director e Secretário Executivo são Administradores Gerais (Adenda v1.2). Gestão avançada de perfis/permissões pode ser expandida nesta área.</p></Card>
      <Card className="p-5"><h2 className="font-semibold text-slate-900">Auditoria</h2><p className="mt-2 text-sm text-slate-600">Eventos auth/admin registados na base de dados. Endpoint `/api/v1/audit` disponível para utilizadores com `audit.view`.</p></Card>
      <Card className="p-5"><h2 className="font-semibold text-slate-900">Backups e operação</h2><p className="mt-2 text-sm text-slate-600">Docker/Postgres configurado localmente. Backup/restauro e infraestrutura cloud permanecem pendentes de decisão institucional (secção 17).</p></Card>
      <Card className="p-5"><h2 className="font-semibold text-slate-900">Decisões pendentes</h2><p className="mt-2 text-sm text-slate-600">M.E.O. (Manual DDJL 2022), categorias de membro, validação institucional de actividades, autorização financeira, modelos finais de relatórios, privacidade/conservação, infraestrutura.</p></Card>
    </div>
  </div>;
}
