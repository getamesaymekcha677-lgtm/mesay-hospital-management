import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = {
  admin: [
    { to: '/dashboard', icon: '📊', label: 'Dashboard' },
    { to: '/users',     icon: '👥', label: 'Manage Users' },
    { to: '/departments', icon: '🏥', label: 'Departments' },
    { to: '/appointments', icon: '📅', label: 'Appointments' },
    { to: '/patients',  icon: '🧑‍⚕️', label: 'Patients' },
    { to: '/reports',   icon: '📈', label: 'Reports' },
  ],
  doctor: [
    { to: '/dashboard',    icon: '📊', label: 'Dashboard' },
    { to: '/appointments', icon: '📅', label: 'My Schedule' },
    { to: '/patients',     icon: '🧑‍⚕️', label: 'My Patients' },
    { to: '/records',      icon: '📋', label: 'Medical Records' },
  ],
  nurse: [
    { to: '/dashboard', icon: '📊', label: 'Dashboard' },
    { to: '/patients',  icon: '🧑‍⚕️', label: 'Patients' },
    { to: '/records',   icon: '📋', label: 'Nursing Notes' },
  ],
  receptionist: [
    { to: '/dashboard',    icon: '📊', label: 'Dashboard' },
    { to: '/patients',     icon: '🧑‍⚕️', label: 'Patients' },
    { to: '/appointments', icon: '📅', label: 'Appointments' },
  ],
  patient: [
    { to: '/dashboard',    icon: '📊', label: 'Dashboard' },
    { to: '/appointments', icon: '📅', label: 'My Appointments' },
    { to: '/records',      icon: '📋', label: 'Medical History' },
  ],
};

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const links = navItems[user?.role] || [];
  const initials = user?.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <div className="sidebar-logo-icon">🏥</div>
            <div>
              <div className="sidebar-logo-text">Mesay Hospital</div>
              <div className="sidebar-logo-sub">Management System</div>
            </div>
          </div>
          <div className="sidebar-user">
            <div className="sidebar-avatar">{initials}</div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{user?.name}</div>
              <div className="sidebar-user-role">{user?.role}</div>
            </div>
          </div>
        </div>

        <nav>
          <div className="nav-section-label">Navigation</div>
          {links.map(l => (
            <NavLink key={l.to} to={l.to} className={({ isActive }) => isActive ? 'active' : ''}>
              <span className="nav-icon">{l.icon}</span>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button className="btn-logout" onClick={logout}>
            🚪 Sign Out
          </button>
        </div>
      </aside>
      <main className="main-content">{children}</main>
    </div>
  );
}
