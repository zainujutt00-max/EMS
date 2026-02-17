import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Role } from './types';
import Login from './pages/Login';
import Register from './pages/Register';
import PasswordResetRequest from './pages/PasswordResetRequest';
import MainLayout from './components/Layout/MainLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import EmployeeManagement from './pages/admin/EmployeeManagement';
import EmployeeProfile from './pages/admin/EmployeeProfile';
import DepartmentManagement from './pages/admin/DepartmentManagement';
import LeaveManagement from './pages/admin/LeaveManagement';
import SalaryManagement from './pages/admin/SalaryManagement';
import Settings from './pages/admin/Settings';
import TaskManagement from './pages/admin/TaskManagement';
import AttendanceManagement from './pages/admin/AttendanceManagement';
import EmployeeDashboard from './pages/employee/EmployeeDashboard';
import MyAttendance from './pages/employee/MyAttendance';
import MyLeaves from './pages/employee/MyLeaves';
import MyTasks from './pages/employee/MyTasks';
import MyEarnings from './pages/employee/MyEarnings';
import ErrorBoundary from './components/ErrorBoundary';

// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) return <div className="flex h-screen items-center justify-center">Loading...</div>;

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles) {
    // Debug logging
    console.log('ProtectedRoute Debug:', {
      userRole: user.role,
      allowedRoles: allowedRoles,
      user: user
    });
    
    // Normalize role comparison to handle both uppercase and lowercase
    const userRole = user.role?.toUpperCase();
    const normalizedAllowedRoles = allowedRoles.map(role => role.toUpperCase());
    
    console.log('After normalization:', {
      userRole,
      normalizedAllowedRoles,
      includes: normalizedAllowedRoles.includes(userRole)
    });
    
    if (!normalizedAllowedRoles.includes(userRole)) {
      return <div className="p-8 text-center text-red-600">
        Access Denied: You do not have permission to view this page.
        <br />
        <small>Your role: {user.role} | Required: {allowedRoles.join(', ')}</small>
      </div>;
    }
  }

  return <>{children}</>;
};

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/password-reset-request" element={<PasswordResetRequest />} />
      {/* Registration removed - only admin can create accounts via admin panel */}
      
      {/* Admin Routes */}
      <Route path="/admin" element={
        <ProtectedRoute allowedRoles={[Role.ADMIN]}>
          <MainLayout />
        </ProtectedRoute>
      }>
        <Route index element={<AdminDashboard />} />
        <Route path="employees" element={<EmployeeManagement />} />
        <Route path="employees/:id" element={<EmployeeProfile />} />
        <Route path="departments" element={<DepartmentManagement />} />
        <Route path="attendance" element={<AttendanceManagement />} />
        <Route path="tasks" element={<TaskManagement />} />
        <Route path="leaves" element={<LeaveManagement />} />
        <Route path="salary" element={<SalaryManagement />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      {/* Employee Routes */}
      <Route path="/employee" element={
        <ProtectedRoute allowedRoles={[Role.EMPLOYEE, Role.MANAGER]}>
          <MainLayout />
        </ProtectedRoute>
      }>
        <Route index element={<EmployeeDashboard />} />
        <Route path="tasks" element={<MyTasks />} />
        <Route path="attendance" element={<MyAttendance />} />
        <Route path="leaves" element={<MyLeaves />} />
        <Route path="earnings" element={<MyEarnings />} />
      </Route>

      <Route path="/" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

const App = () => {
  return (
    <AuthProvider>
      <Router>
        <ErrorBoundary>
          <AppRoutes />
        </ErrorBoundary>
      </Router>
    </AuthProvider>
  );
};

export default App;