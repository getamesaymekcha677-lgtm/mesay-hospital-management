import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { appointmentsAPI, usersAPI, departmentsAPI } from '../api';

const statusBadge = { pending: 'badge-pending', confirmed: 'badge-confirmed', completed: 'badge-completed', cancelled: 'badge-cancelled' };

export default function Appointments() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState('all');
  const [form, setForm] = useState({ doctor: '', department: '', date: '', timeSlot: '', reason: '' });

  const load = async () => {
    const [a, d, dep] = await Promise.all([appointmentsAPI.getAll(), usersAPI.getDoctors(), departmentsAPI.getAll()]);
    setAppointments(a.data); setDoctors(d.data); setDepartments(dep.data);
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await appointmentsAPI.create(form);
    setShowModal(false);
    setForm({ doctor: '', department: '', date: '', timeSlot: '', reason: '' });
    load();
  };

  const updateStatus = async (id, status) => { await appointmentsAPI.update(id, { status }); load(); };

  const canBook = ['admin', 'receptionist', 'patient'].includes(user.role);
  const filtered = filter === 'all' ? appointments : appointments.filter(a => a.status === filter);

  const counts = appointments.reduce((acc, a) => { acc[a.status] = (acc[a.status] || 0) + 1; return acc; }, {});

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>📅 {user.role === 'doctor' ? 'My Schedule' : 'Appointments'}</h2>
          <div className="page-subtitle">{appointments.length} total appointments</div>
        </div>
        {canBook && <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Book Appointment</button>}
      </div>

      {/* Status filter tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {[['all', 'All', appointments.length], ['pending', 'Pending', counts.pending || 0], ['confirmed', 'Confirmed', counts.confirmed || 0], ['completed', 'Completed', counts.completed || 0], ['cancelled', 'Cancelled', counts.cancelled || 0]].map(([val, label, count]) => (
          <button key={val} onClick={() => setFilter(val)}
            style={{ padding: '7px 16px', borderRadius: 20, border: '1.5px solid', fontSize: 13, fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s',
              background: filter === val ? '#6366f1' : 'white',
              color: filter === val ? 'white' : '#64748b',
              borderColor: filter === val ? '#6366f1' : '#e2e8f0'
            }}>
            {label} <span style={{ opacity: 0.7, fontSize: 11 }}>({count})</span>
          </button>
        ))}
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Patient</th><th>Doctor</th><th>Department</th><th>Date & Time</th><th>Reason</th><th>Status</th>
                {['admin','receptionist','doctor'].includes(user.role) && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.map(a => (
                <tr key={a._id}>
                  <td>
                    <div className="user-cell">
                      <div className="avatar">{a.patient?.name?.[0]}</div>
                      <span style={{ fontWeight: 500 }}>{a.patient?.name}</span>
                    </div>
                  </td>
                  <td>{a.doctor?.name}</td>
                  <td>{a.department?.name || <span style={{ color: '#94a3b8' }}>—</span>}</td>
                  <td>
                    <div style={{ fontWeight: 500 }}>{new Date(a.date).toLocaleDateString()}</div>
                    <div style={{ fontSize: 12, color: '#64748b' }}>{a.timeSlot}</div>
                  </td>
                  <td style={{ maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.reason || '—'}</td>
                  <td><span className={`badge ${statusBadge[a.status]}`}>{a.status}</span></td>
                  {['admin','receptionist','doctor'].includes(user.role) && (
                    <td>
                      <div style={{ display: 'flex', gap: 4 }}>
                        {a.status === 'pending' && <button className="btn btn-sm btn-success" onClick={() => updateStatus(a._id, 'confirmed')}>✓ Confirm</button>}
                        {a.status === 'confirmed' && <button className="btn btn-sm btn-primary" onClick={() => updateStatus(a._id, 'completed')}>✓ Complete</button>}
                        {['pending','confirmed'].includes(a.status) && <button className="btn btn-sm btn-danger" onClick={() => updateStatus(a._id, 'cancelled')}>✕</button>}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="empty-state">
              <div className="empty-state-icon">📅</div>
              <p>No appointments found</p>
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>📅 Book Appointment</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Doctor</label>
                <select value={form.doctor} onChange={e => setForm({ ...form, doctor: e.target.value })} required>
                  <option value="">Select a doctor</option>
                  {doctors.map(d => <option key={d._id} value={d._id}>{d.name} — {d.specialization || 'General'}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Department</label>
                <select value={form.department} onChange={e => setForm({ ...form, department: e.target.value })}>
                  <option value="">Select department (optional)</option>
                  {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
                </select>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Date</label>
                  <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} required min={new Date().toISOString().split('T')[0]} />
                </div>
                <div className="form-group">
                  <label>Time Slot</label>
                  <select value={form.timeSlot} onChange={e => setForm({ ...form, timeSlot: e.target.value })} required>
                    <option value="">Select time</option>
                    {['09:00 AM','09:30 AM','10:00 AM','10:30 AM','11:00 AM','11:30 AM','02:00 PM','02:30 PM','03:00 PM','03:30 PM','04:00 PM','04:30 PM'].map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Reason for Visit</label>
                <textarea value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })} rows={3} placeholder="Describe your symptoms or reason..." />
              </div>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Book Appointment</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
