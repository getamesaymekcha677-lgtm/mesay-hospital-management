import { useState, useEffect } from 'react';
import { appointmentsAPI, patientsAPI, usersAPI, recordsAPI } from '../api';

export default function Reports() {
  const [data, setData] = useState({ appointments: [], patients: [], users: [], records: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([appointmentsAPI.getAll(), patientsAPI.getAll(), usersAPI.getAll(), recordsAPI.getAll()])
      .then(([a, p, u, r]) => { setData({ appointments: a.data, patients: p.data, users: u.data, records: r.data }); })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading"><div className="spinner"></div> Loading reports...</div>;

  const byStatus = data.appointments.reduce((acc, a) => { acc[a.status] = (acc[a.status] || 0) + 1; return acc; }, {});
  const byRole = data.users.reduce((acc, u) => { acc[u.role] = (acc[u.role] || 0) + 1; return acc; }, {});

  const statusColors = { pending: '#f59e0b', confirmed: '#10b981', completed: '#6366f1', cancelled: '#ef4444' };
  const roleColors = { admin: '#6366f1', doctor: '#10b981', nurse: '#06b6d4', receptionist: '#f59e0b', patient: '#ec4899' };

  const topStats = [
    { label: 'Total Patients', value: data.patients.length, icon: '🧑‍⚕️', color: '#ec4899', bg: '#fce7f3' },
    { label: 'Total Appointments', value: data.appointments.length, icon: '📅', color: '#6366f1', bg: '#ede9fe' },
    { label: 'Medical Records', value: data.records.length, icon: '📋', color: '#10b981', bg: '#d1fae5' },
    { label: 'Total Staff', value: data.users.filter(u => u.role !== 'patient').length, icon: '👥', color: '#06b6d4', bg: '#cffafe' },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>📈 System Reports</h2>
          <div className="page-subtitle">Overview of hospital operations</div>
        </div>
        <span style={{ fontSize: 13, color: '#64748b' }}>Last updated: {new Date().toLocaleTimeString()}</span>
      </div>

      {/* Top stats */}
      <div className="stats-grid">
        {topStats.map((s, i) => (
          <div key={i} className="stat-card" style={{ borderTop: `3px solid ${s.color}` }}>
            <div style={{ width: 44, height: 44, background: s.bg, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, marginBottom: 14 }}>{s.icon}</div>
            <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Appointments by status */}
        <div className="card">
          <div className="card-title">📅 Appointments by Status</div>
          {Object.entries(byStatus).map(([status, count]) => {
            const pct = Math.round((count / data.appointments.length) * 100);
            return (
              <div key={status} style={{ marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                  <span className={`badge badge-${status}`}>{status}</span>
                  <span style={{ fontSize: 13, fontWeight: 600 }}>{count} <span style={{ color: '#94a3b8', fontWeight: 400 }}>({pct}%)</span></span>
                </div>
                <div style={{ height: 8, background: '#f1f5f9', borderRadius: 4, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${pct}%`, background: statusColors[status] || '#6366f1', borderRadius: 4, transition: 'width 0.6s ease' }} />
                </div>
              </div>
            );
          })}
          {Object.keys(byStatus).length === 0 && <p style={{ color: '#94a3b8', fontSize: 13 }}>No appointment data</p>}
        </div>

        {/* Users by role */}
        <div className="card">
          <div className="card-title">👥 Users by Role</div>
          {Object.entries(byRole).map(([role, count]) => {
            const pct = Math.round((count / data.users.length) * 100);
            return (
              <div key={role} style={{ marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                  <span className={`badge badge-${role}`}>{role}</span>
                  <span style={{ fontSize: 13, fontWeight: 600 }}>{count} <span style={{ color: '#94a3b8', fontWeight: 400 }}>({pct}%)</span></span>
                </div>
                <div style={{ height: 8, background: '#f1f5f9', borderRadius: 4, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${pct}%`, background: roleColors[role] || '#6366f1', borderRadius: 4, transition: 'width 0.6s ease' }} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Recent patients */}
        <div className="card">
          <div className="card-title">🧑‍⚕️ Recently Registered Patients</div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Patient</th><th>Registered</th></tr></thead>
              <tbody>
                {data.patients.slice(0, 6).map(p => (
                  <tr key={p._id}>
                    <td>
                      <div className="user-cell">
                        <div className="avatar" style={{ background: 'linear-gradient(135deg,#ec4899,#be185d)' }}>{p.name?.[0]}</div>
                        <div className="user-cell-info">
                          <div className="user-cell-name">{p.name}</div>
                          <div className="user-cell-email">{p.email}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ fontSize: 12, color: '#64748b' }}>{new Date(p.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Summary card */}
        <div className="card">
          <div className="card-title">📊 Quick Summary</div>
          {[
            ['Completion Rate', data.appointments.length ? `${Math.round(((byStatus.completed || 0) / data.appointments.length) * 100)}%` : '0%', '#10b981'],
            ['Cancellation Rate', data.appointments.length ? `${Math.round(((byStatus.cancelled || 0) / data.appointments.length) * 100)}%` : '0%', '#ef4444'],
            ['Pending Appointments', byStatus.pending || 0, '#f59e0b'],
            ['Active Doctors', data.users.filter(u => u.role === 'doctor' && u.isActive).length, '#6366f1'],
            ['Active Nurses', data.users.filter(u => u.role === 'nurse' && u.isActive).length, '#06b6d4'],
          ].map(([label, value, color]) => (
            <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #f1f5f9' }}>
              <span style={{ fontSize: 13, color: '#475569' }}>{label}</span>
              <span style={{ fontSize: 15, fontWeight: 700, color }}>{value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
