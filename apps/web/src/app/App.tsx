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
            <Route path="comissoes/:id" element={<CommitteeWorkspacePage />} />
            <Route path="actividades" element={<ActivitiesPage />} />
            <Route path="reunioes" element={<MeetingsPage />} />
            <Route path="comunicacao" element={<CommunicationPage />} />
            <Route path="decisoes" element={<DecisionsPage />} />
            <Route path="secretariado" element={<Navigate to="/app/reunioes" replace />} />
            <Route path="tesouraria" element={<FinancePage />} />
            <Route path="orcamento" element={<BudgetPage />} />
            <Route path="patrimonio" element={<AssetsPage />} />
            <Route path="estatistica" element={<StatisticsPage />} />
            <Route path="relatorios" element={<ReportsPage />} />
            <Route path="documentos" element={<DocumentsPage />} />
            <Route path="notificacoes" element={<NotificationsPage />} />
            <Route path="utilizadores" element={<UsersPage />} />
            <Route path="auditoria" element={<AuditPage />} />
            <Route path="seguranca" element={<SecurityPage />} />
            <Route path="definicoes" element={<SettingsPage />} />
            <Route path="perfil" element={<ProfilePage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
