import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import ProtectedRoute from './routes/ProtectedRoute';
import RoleRoute from './routes/RoleRoute';
import MainLayout from './layouts/MainLayout';

// Auth Pages
import LoginPage from './pages/auth/LoginPage';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import EmployeeManagement from './pages/admin/EmployeeManagement';
import UserManagement from './pages/admin/UserManagement';
import ReportsPage from './pages/admin/ReportsPage';
import ActivityHistoryPage from './pages/admin/ActivityHistoryPage';

// Receptionist Pages
import ReceptionistDashboard from './pages/receptionist/ReceptionistDashboard';
import RegisterVisitorPage from './pages/receptionist/RegisterVisitorPage';
import CheckInPage from './pages/receptionist/CheckInPage';
import CheckOutPage from './pages/receptionist/CheckOutPage';
import VisitorHistoryPage from './pages/receptionist/VisitorHistoryPage';

// Employee Pages
import EmployeeDashboard from './pages/employee/EmployeeDashboard';
import VisitorRequestsPage from './pages/employee/VisitorRequestsPage';

// Default Redirect Helper
const DefaultRedirect = () => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;

  if (user.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
  if (user.role === 'receptionist') return <Navigate to="/receptionist/dashboard" replace />;
  return <Navigate to="/employee/dashboard" replace />;
};

function App() {
  return (
    <Routes>
      {/* Public Auth Route */}
      <Route path="/login" element={<LoginPage />} />

      {/* Protected Routes inside Main Layout */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DefaultRedirect />} />

        {/* Admin Routes */}
        <Route
          path="admin/dashboard"
          element={
            <RoleRoute roles={['admin']}>
              <AdminDashboard />
            </RoleRoute>
          }
        />
        <Route
          path="admin/employees"
          element={
            <RoleRoute roles={['admin']}>
              <EmployeeManagement />
            </RoleRoute>
          }
        />
        <Route
          path="admin/users"
          element={
            <RoleRoute roles={['admin']}>
              <UserManagement />
            </RoleRoute>
          }
        />
        <Route
          path="admin/reports"
          element={
            <RoleRoute roles={['admin']}>
              <ReportsPage />
            </RoleRoute>
          }
        />
        <Route
          path="admin/activity-history"
          element={
            <RoleRoute roles={['admin']}>
              <ActivityHistoryPage />
            </RoleRoute>
          }
        />

        {/* Receptionist Routes */}
        <Route
          path="receptionist/dashboard"
          element={
            <RoleRoute roles={['receptionist', 'admin']}>
              <ReceptionistDashboard />
            </RoleRoute>
          }
        />
        <Route
          path="receptionist/register-visitor"
          element={
            <RoleRoute roles={['receptionist', 'admin']}>
              <RegisterVisitorPage />
            </RoleRoute>
          }
        />
        <Route
          path="receptionist/check-in"
          element={
            <RoleRoute roles={['receptionist', 'admin']}>
              <CheckInPage />
            </RoleRoute>
          }
        />
        <Route
          path="receptionist/check-out"
          element={
            <RoleRoute roles={['receptionist', 'admin']}>
              <CheckOutPage />
            </RoleRoute>
          }
        />
        <Route
          path="receptionist/history"
          element={
            <RoleRoute roles={['receptionist', 'admin']}>
              <VisitorHistoryPage />
            </RoleRoute>
          }
        />

        {/* Employee Routes */}
        <Route
          path="employee/dashboard"
          element={
            <RoleRoute roles={['employee', 'admin']}>
              <EmployeeDashboard />
            </RoleRoute>
          }
        />
        <Route
          path="employee/requests"
          element={
            <RoleRoute roles={['employee', 'admin']}>
              <VisitorRequestsPage />
            </RoleRoute>
          }
        />
      </Route>

      {/* Fallback redirect */}
      <Route path="*" element={<DefaultRedirect />} />
    </Routes>
  );
}

export default App;
