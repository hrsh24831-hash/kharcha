import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import PublicLayout from './layouts/PublicLayout.jsx';
import AppLayout from './layouts/AppLayout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import HomePage from './pages/HomePage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import AddExpensePage from './pages/AddExpensePage.jsx';
import ExpenseDetailPage from './pages/ExpenseDetailPage.jsx';
import ApprovalsPage from './pages/ApprovalsPage.jsx';
import ReportsPage from './pages/ReportsPage.jsx';
import AdminPage from './pages/AdminPage.jsx';

function App() {
  var { loading } = useAuth();

  if (loading) {
    return <div className="loading-state">Loading...</div>;
  }

  return (
    <Routes>
      {/* Public routes wrapped with PublicLayout */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      {/* Protected app routes wrapped with ProtectedRoute and AppLayout */}
      <Route path="/app" element={
        <ProtectedRoute>
          <AppLayout />
        </ProtectedRoute>
      }>
        <Route index element={<Navigate to="/app/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="expenses/new" element={<AddExpensePage />} />
        <Route path="expenses/:id" element={<ExpenseDetailPage />} />
        <Route path="approvals" element={
          <ProtectedRoute allowedRoles={['MANAGER', 'ADMIN']}>
            <ApprovalsPage />
          </ProtectedRoute>
        } />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="admin" element={
          <ProtectedRoute allowedRoles={['ADMIN']}>
            <AdminPage />
          </ProtectedRoute>
        } />
      </Route>
    </Routes>
  );
}

export default App;
