import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '../features/authentication/AuthProvider';
import { LoginPage } from '../features/authentication/LoginPage';
import { PasswordRecoveryPage } from '../features/authentication/PasswordRecoveryPage';
import { ChangePasswordPage } from '../features/authentication/ChangePasswordPage';
import { DashboardPage } from '../features/dashboard/DashboardPage';
import { UsersPage } from '../features/users/UsersPage';
import { MembersPage } from '../features/members/MembersPage';
import { OrganizationPage } from '../features/organization/OrganizationPage';
import { CommitteeWorkspacePage } from '../features/committees/CommitteeWorkspacePage';
import { ActivitiesPage } from '../features/activities/ActivitiesPage';
import { FinancePage } from '../features/finance/FinancePage';
import { AssetsPage } from '../features/assets/AssetsPage';
import { ReportsPage } from '../features/reports/ReportsPage';
import { StatisticsPage } from '../features/statistics/StatisticsPage';
import { NotificationsPage } from '../features/notifications/NotificationsPage';
import { SettingsPage } from '../features/settings/SettingsPage';
import { AppLayout } from '../layouts/AppLayout';
import { ProtectedRoute } from '../routes/ProtectedRoute';
import { LandingPage } from '../features/landing/LandingPage';
import { GalleryPage } from '../features/landing/GalleryPage';
import { CalendarPage } from '../features/calendar/CalendarPage';
import { SecretariasPage } from '../features/organization/SecretariasPage';
import { MeetingsPage } from '../features/secretariat/MeetingsPage';
import { CommunicationPage } from '../features/secretariat/CommunicationPage';
import { DecisionsPage } from '../features/decisions/DecisionsPage';
import { BudgetPage } from '../features/finance/BudgetPage';
import { DocumentsPage } from '../features/documents/DocumentsPage';
import { AuditPage } from '../features/audit/AuditPage';
import { SecurityPage } from '../features/security/SecurityPage';
import { ProfilePage } from '../features/profile/ProfilePage';
import { SubstitutionPage } from '../features/vice-director/SubstitutionPage';
import { RecommendationsPage } from '../features/vice-director/RecommendationsPage';
import { ClassesOverviewPage } from '../features/vice-director/ClassesOverviewPage';
import { QuotasPage } from '../features/treasury/QuotasPage';
import { ReceiptsPage } from '../features/treasury/ReceiptsPage';
import { AccountabilityPage } from '../features/treasury/AccountabilityPage';
import { FundsPage } from '../features/treasury/FundsPage';
import { CampaignsPage } from '../features/treasury/CampaignsPage';
import { PaymentRequestsPage } from '../features/treasury/PaymentRequestsPage';
import { SecretariatPage } from '../features/secretariat/SecretariatPage';
import { PlaceholderPage } from '../components/ui/PlaceholderPage';

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/recuperar-palavra-passe" element={<PasswordRecoveryPage />} />
          <Route path="/alterar-palavra-passe" element={<ProtectedRoute><ChangePasswordPage /></ProtectedRoute>} />
          <Route path="/" element={<LandingPage />} />
          <Route path="/galeria" element={<GalleryPage />} />
          <Route path="/app" element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
            <Route index element={<DashboardPage />} />
            <Route path="calendario" element={<CalendarPage />} />
            <Route path="membros" element={<MembersPage />} />
            <Route path="organizacao" element={<OrganizationPage />} />
            <Route path="secretarias" element={<SecretariasPage />} />
            <Route path="classes" element={<ClassesOverviewPage />} />
            <Route path="comissoes/:id" element={<CommitteeWorkspacePage />} />
            <Route path="actividades" element={<ActivitiesPage />} />
            <Route path="planos" element={<ActivitiesPage />} />
             <Route path="reunioes" element={<MeetingsPage />} />
             <Route path="secretariado/gestao" element={<SecretariatPage />} />
            <Route path="comunicacao" element={<CommunicationPage />} />
            <Route path="decisoes" element={<DecisionsPage />} />
            <Route path="recomendacoes" element={<RecommendationsPage />} />
            <Route path="substituicao" element={<SubstitutionPage />} />
            <Route path="historico-direccao" element={<SubstitutionPage />} />
            <Route path="secretariado" element={<Navigate to="/app/reunioes" replace />} />
            <Route path="tesouraria" element={<FinancePage />} />
            <Route path="tesouraria/receitas" element={<Navigate to="/app/tesouraria?tipo=INCOME" replace />} />
            <Route path="tesouraria/despesas" element={<Navigate to="/app/tesouraria?tipo=EXPENSE" replace />} />
            <Route path="tesouraria/caixa" element={<Navigate to="/app/tesouraria" replace />} />
            <Route path="tesouraria/fundos" element={<Navigate to="/app/tesouraria" replace />} />
             <Route path="tesouraria/quotas" element={<QuotasPage />} />
             <Route path="tesouraria/fundos" element={<FundsPage />} />
             <Route path="tesouraria/campanhas" element={<CampaignsPage />} />
             <Route path="tesouraria/solicitacoes" element={<PaymentRequestsPage />} />
            <Route path="tesouraria/historico-pagamentos" element={<Navigate to="/app/tesouraria" replace />} />
            <Route path="tesouraria/campanhas" element={<Navigate to="/app/tesouraria" replace />} />
            <Route path="tesouraria/solicitacoes" element={<Navigate to="/app/tesouraria" replace />} />
            <Route path="tesouraria/autorizacoes" element={<Navigate to="/app/tesouraria" replace />} />
            <Route path="tesouraria/recibos" element={<Navigate to="/app/tesouraria/comprovativos" replace />} />
            <Route path="tesouraria/comprovativos" element={<ReceiptsPage />} />
            <Route path="tesouraria/prestacao" element={<AccountabilityPage />} />
            <Route path="tesouraria/prestacao/trimestral" element={<Navigate to="/app/tesouraria/prestacao?periodo=trimestral" replace />} />
            <Route path="tesouraria/prestacao/semestral" element={<Navigate to="/app/tesouraria/prestacao?periodo=semestral" replace />} />
            <Route path="tesouraria/prestacao/anual" element={<Navigate to="/app/tesouraria/prestacao?periodo=anual" replace />} />
            <Route path="orcamento" element={<BudgetPage />} />
            <Route path="orcamento/execucao" element={<Navigate to="/app/orcamento" replace />} />
            <Route path="patrimonio" element={<AssetsPage />} />
            <Route path="estatistica" element={<StatisticsPage />} />
            <Route path="relatorios" element={<ReportsPage />} />
            <Route path="relatorios-classes" element={<ReportsPage />} />
            <Route path="documentos" element={<DocumentsPage />} />
            <Route path="notificacoes" element={<NotificationsPage />} />
            <Route path="utilizadores" element={<UsersPage />} />
            <Route path="auditoria" element={<AuditPage />} />
            <Route path="seguranca" element={<SecurityPage />} />
            <Route path="definicoes" element={<SettingsPage />} />
             <Route path="perfil" element={<ProfilePage />} />
             <Route path="modulos-em-implementacao" element={<PlaceholderPage title="Módulos em implementação" description="Área de acompanhamento dos módulos ainda em integração com a API." />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
