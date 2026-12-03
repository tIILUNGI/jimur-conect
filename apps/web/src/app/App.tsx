import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '../features/authentication/AuthProvider';
import { LoginPage } from '../features/authentication/LoginPage';
import { PasswordRecoveryPage } from '../features/authentication/PasswordRecoveryPage';
import { DashboardPage } from '../features/dashboard/DashboardPage';
import { UsersPage } from '../features/users/UsersPage';
import { AppLayout } from '../layouts/AppLayout';
import { ProtectedRoute } from '../routes/ProtectedRoute';
import { PlaceholderPage } from '../components/ui/PlaceholderPage';

const P = ({ title, description }: { title: string; description: string }) => (
  <PlaceholderPage title={title} description={description} />
);

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/recuperar-palavra-passe" element={<PasswordRecoveryPage />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<DashboardPage />} />
            <Route path="membros" element={<P title="Membros" description="Gestão de fichas, histórico, entradas, saídas e transferências." />} />
            <Route path="organizacao" element={<P title="Organização" description="Direcção, comissões, classes, cargos, mandatos e histórico institucional." />} />
            <Route path="actividades" element={<P title="Actividades" description="Plano de actividades, execução, justificações, evidências e relatórios por comissão." />} />
            <Route path="secretariado" element={<P title="Secretariado Executivo" description="Reuniões, actas, correspondência, arquivo e convocatórias." />} />
            <Route path="tesouraria" element={<P title="Tesouraria" description="Orçamento, receitas, despesas, comprovativos e relatórios financeiros." />} />
            <Route path="patrimonio" element={<P title="Património" description="Inventário, movimentações, manutenção e baixas de bens." />} />
            <Route path="estatistica" element={<P title="Estatística M.E.O." description="Indicadores e mapas estatísticos conforme validação institucional." />} />
            <Route path="relatorios" element={<P title="Relatórios" description="Relatórios de comissões, secretariado, tesouraria e exportações." />} />
            <Route path="notificacoes" element={<P title="Notificações" description="Alertas operacionais e institucionais para o utilizador autenticado." />} />
            <Route path="utilizadores" element={<UsersPage />} />
            <Route path="definicoes" element={<P title="Definições" description="Configurações gerais, perfis, permissões e parâmetros do sistema." />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
