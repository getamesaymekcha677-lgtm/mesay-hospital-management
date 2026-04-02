import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { appointmentsAPI, patientsAPI, usersAPI, recordsAPI } from '../api';

const roleColors = { admin: '#6366f1', doctor: '#10b981', nurse: '#06b6d4', receptionist: '#f59e0b', patient: '#ec4899' };
const roleGreeting = { admin: 'System Overview', doctor: "Today's Schedule", nurse: 'Patient Care', receptionist: 'Front Desk', patient: 'My Health' };

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({});
  const [recentAppts, setRecentAppts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const s = {};
        if (['admin', 'receptionist', 'nurse', 'doctor'].includes(user.role)) {
          const [appts, patients] = await Promise.all([appointmentsAPI.getAll(), patientsAPI.getAll()]);
          s.appointments = appts.data.length;
          s.patients = patients.data.length;
          s.pending = appts.data.filter(a => a.status === 'pending').length;
          s.today = appts.data.filter(a => new Date(a.date).toDateString() === new Date().toDateString()).length;
          setRecentAppts(appts.data.slice(0, 5));
        }
        if (user.role === 'admin') {
          const users = await usersAPI.getAll();
          s.users = users.data.length;
        }
        if (user.role === 'patient') {
          const [appts, records] = await Promise.all([appointmentsAPI.getAll(), recordsAPI.getAll()]);
          s.appointments = appts.data.length;
          s.records = records.data.length;
          s.upcoming = appts.data.filter(a => a.status === 'confirmed').length;
          setRecentAppts(appts.data.slice(0, 5));
        }
        setStats(s);
      } finally { setLoading(false); }
    };
    load();
  }, [user.role]);

  const statCards = {
    admin: [
      { label: 'Total Users', value: stats.users, icon: '👥', cls: 'stat-icon-purple' },
      { label: 'Total Patients', value: stats.patients, icon: '🧑‍⚕️', cls: 'stat-icon-cyan' },
      { label: 'Appointments', value: stats.appointments, icon: '📅', cls: 'stat-icon-green' },
      { label: "Today's Appts", value: stats.today, icon: '🗓️', cls: 'stat-icon-amber' },
    ],
    doctor: [
      { label: 'My Patients', value: stats.patients, icon: '🧑‍⚕️', cls: 'stat-icon-purple' },
      { label: 'Total Appts', value: stats.appointments, icon: '📅', cls: 'stat-icon-cyan' },
      { label: "Today's Schedule", value: stats.today, icon: '🗓️', cls: 'stat-icon-green' },
      { label: 'Pending', value: stats.pending, icon: '⏳', cls: 'stat-icon-amber' },
    ],
    nurse: [
      { label: 'Total Patients', value: stats.patients, icon: '🧑‍⚕️', cls: 'stat-icon-purple' },
      { label: 'Appointments', value: stats.appointments, icon: '📅', cls: 'stat-icon-cyan' },
      { label: "Today's Appts", value: stats.today, icon: '🗓️', cls: 'stat-icon-green' },
    ],
    receptionist: [
      { label: 'Total Patients', value: stats.patients, icon: '🧑‍⚕️', cls: 'stat-icon-purple' },
      { label: 'Appointments', value: stats.appointments, icon: '📅', cls: 'stat-icon-cyan' },
      { label: 'Pending', value: stats.pending, icon: '⏳', cls: 'stat-icon-green' },
      { label: "Today's Appts", value: stats.today, icon: '🗓️', cls: 'stat-icon-amber' },
    ],
    patient: [
      { label: 'My Appointments', value: stats.appointments, icon: '📅', cls: 'stat-icon-purple' },
      { label: 'Upcoming', value: stats.upcoming, icon: '✅', cls: 'stat-icon-green' },
      { label: 'Medical Records', value: stats.records, icon: '📋', cls: 'stat-icon-cyan' },
    ],
  };

  if (loading) return <div className="loading"><div className="spinner"></div> Loading dashboard...</div>;

  const color = roleColors[user.role];

  return (
    <div>
      {/* Welcome Banner */}
      <div style={{ background: `linear-gradient(135deg, ${color}15, ${color}08)`, border: `1px solid ${color}25`, borderRadius: 16, padding: '24px 28px', marginBottom: 28, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>
            Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 17 ? 'Afternoon' : 'Evening'}, {user.name.split(' ')[0]} 👋
          </h2>
          <p style={{ color: '#64748b', fontSize: 14 }}>{roleGreeting[user.role]} — {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
        <span className={`badge badge-${user.role}`} style={{ fontSize: 13, padding: '6px 14px' }}>{user.role}</span>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        {(statCards[user.role] || []).map((s, i) => (
          <div className="stat-card" key={i}>
            <div className={`stat-icon ${s.cls}`}>{s.icon}</div>
            <div className="stat-value">{s.value ?? '—'}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Recent Appointments */}
      {recentAppts.length > 0 && (
        <div className="card">
          <div className="card-title">📅 Recent Appointments</div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Patient</th><th>Doctor</th><th>Date</th><th>Time</th><th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentAppts.map(a => (
                  <tr key={a._id}>
                    <td>
                      <div className="user-cell">
                        <div className="avatar">{a.patient?.name?.[0]}</div>
                        <span style={{ fontWeight: 500 }}>{a.patient?.name}</span>
                      </div>
                    </td>
                    <td>{a.doctor?.name}</td>
                    <td>{new Date(a.date).toLocaleDateString()}</td>
                    <td>{a.timeSlot}</td>
                    <td><span className={`badge badge-${a.status}`}>{a.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
