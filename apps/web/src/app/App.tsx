import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '../features/authentication/AuthProvider';
import { LoginPage } from '../features/authentication/LoginPage';
import { PasswordRecoveryPage } from '../features/authentication/PasswordRecoveryPage';
import { DashboardPage } from '../features/dashboard/DashboardPage';
import { UsersPage } from '../features/users/UsersPage';
import { MembersPage } from '../features/members/MembersPage';
import { OrganizationPage } from '../features/organization/OrganizationPage';
import { CommitteeWorkspacePage } from '../features/committees/CommitteeWorkspacePage';
import { ActivitiesPage } from '../features/activities/ActivitiesPage';
import { SecretariatPage } from '../features/secretariat/SecretariatPage';
import { FinancePage } from '../features/finance/FinancePage';
import { AssetsPage } from '../features/assets/AssetsPage';
import { ReportsPage } from '../features/reports/ReportsPage';
import { StatisticsPage } from '../features/statistics/StatisticsPage';
import { NotificationsPage } from '../features/notifications/NotificationsPage';
import { SettingsPage } from '../features/settings/SettingsPage';
import { AppLayout } from '../layouts/AppLayout';
import { ProtectedRoute } from '../routes/ProtectedRoute';

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/recuperar-palavra-passe" element={<PasswordRecoveryPage />} />
          <Route path="/" element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
            <Route index element={<DashboardPage />} />
            <Route path="membros" element={<MembersPage />} />
            <Route path="organizacao" element={<OrganizationPage />} />
            <Route path="comissoes/:id" element={<CommitteeWorkspacePage />} />
            <Route path="actividades" element={<ActivitiesPage />} />
            <Route path="secretariado" element={<SecretariatPage />} />
            <Route path="tesouraria" element={<FinancePage />} />
            <Route path="patrimonio" element={<AssetsPage />} />
            <Route path="estatistica" element={<StatisticsPage />} />
            <Route path="relatorios" element={<ReportsPage />} />
            <Route path="notificacoes" element={<NotificationsPage />} />
            <Route path="utilizadores" element={<UsersPage />} />
            <Route path="definicoes" element={<SettingsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
