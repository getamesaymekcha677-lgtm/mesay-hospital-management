import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Users from './pages/Users';
import Departments from './pages/Departments';
import Appointments from './pages/Appointments';
import Patients from './pages/Patients';
import Records from './pages/Records';
import Reports from './pages/Reports';

const roleRoutes = {
  admin: ['/users', '/departments', '/appointments', '/patients', '/reports', '/records'],
  doctor: ['/appointments', '/patients', '/records'],
  nurse: ['/patients', '/records'],
  receptionist: ['/patients', '/appointments'],
  patient: ['/appointments', '/records'],
};

function ProtectedRoute({ children, path }) {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ padding: 40 }}>Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  const allowed = roleRoutes[user.role] || [];
  if (path && !allowed.includes(path)) return <Navigate to="/dashboard" />;
  return <Layout>{children}</Layout>;
}

function AppRoutes() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Login />} />
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/users" element={<ProtectedRoute path="/users"><Users /></ProtectedRoute>} />
      <Route path="/departments" element={<ProtectedRoute path="/departments"><Departments /></ProtectedRoute>} />
      <Route path="/appointments" element={<ProtectedRoute path="/appointments"><Appointments /></ProtectedRoute>} />
      <Route path="/patients" element={<ProtectedRoute path="/patients"><Patients /></ProtectedRoute>} />
      <Route path="/records" element={<ProtectedRoute path="/records"><Records /></ProtectedRoute>} />
      <Route path="/reports" element={<ProtectedRoute path="/reports"><Reports /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/dashboard" />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
