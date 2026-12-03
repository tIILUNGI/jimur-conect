import { Users, ClipboardList, CalendarDays, AlertCircle } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { PageHeader } from '../../components/ui/PageHeader';
import { useAuth } from '../authentication/AuthContext';

export function DashboardPage() {
  const { user } = useAuth();
  const cards = [
    { label: 'Membros activos', value: '—', note: 'Aguardando implementação do módulo de membros', icon: Users },
    { label: 'Actividades pendentes', value: '—', note: 'Aguardando implementação do módulo de actividades', icon: ClipboardList },
    { label: 'Reuniões agendadas', value: '—', note: 'Aguardando implementação do secretariado', icon: CalendarDays },
    { label: 'Alertas', value: '—', note: 'Aguardando implementação de notificações', icon: AlertCircle },
  ];

  return (
    <div>
      <PageHeader
        title={`Bem-vindo, ${user?.fullName?.split(' ')[0] || ''}`}
        subtitle="Resumo operacional da JIMUR. Os indicadores serão ligados aos dados reais à medida que os módulos forem implementados."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Card key={c.label} className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">{c.label}</p>
                  <p className="mt-2 text-3xl font-semibold text-slate-900">{c.value}</p>
                </div>
                <div className="rounded-lg bg-slate-100 p-2 text-slate-600"><Icon size={18} /></div>
              </div>
              <p className="mt-3 text-xs text-slate-500">{c.note}</p>
            </Card>
          );
        })}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="text-base font-semibold text-slate-900">Próximos módulos</h2>
          <ul className="mt-4 space-y-3 text-sm text-slate-600">
            {['Membros e organização', 'Actividades e relatórios de comissão', 'Secretariado e actas', 'Tesouraria e património', 'M.E.O. e relatórios semestrais'].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--primary)]" />
                {item}
              </li>
            ))}
          </ul>
        </Card>
        <Card className="p-5">
          <h2 className="text-base font-semibold text-slate-900">Estado da conta</h2>
          <div className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between border-b border-slate-100 py-2"><span className="text-slate-500">Nome</span><span className="font-medium text-slate-900">{user?.fullName}</span></div>
            <div className="flex justify-between border-b border-slate-100 py-2"><span className="text-slate-500">Email</span><span className="font-medium text-slate-900">{user?.email}</span></div>
            <div className="flex justify-between border-b border-slate-100 py-2"><span className="text-slate-500">Perfis</span><span className="font-medium text-slate-900">{user?.roles.map((r) => r.name).join(', ')}</span></div>
            <div className="flex justify-between py-2"><span className="text-slate-500">Alteração de senha obrigatória</span><span className="font-medium text-slate-900">{user?.mustChangePassword ? 'Sim' : 'Não'}</span></div>
          </div>
        </Card>
      </div>
    </div>
  );
}
