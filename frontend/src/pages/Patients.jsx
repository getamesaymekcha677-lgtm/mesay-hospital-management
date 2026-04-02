import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { patientsAPI } from '../api';

export default function Patients() {
  const { user } = useAuth();
  const [patients, setPatients] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({ name: '', email: '', phone: '', gender: '', dateOfBirth: '', bloodGroup: '', address: '' });
  const [error, setError] = useState('');

  const load = async () => { const { data } = await patientsAPI.getAll(); setPatients(data); };
  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault(); setError('');
    try {
      await patientsAPI.register(form);
      setShowModal(false);
      setForm({ name: '', email: '', phone: '', gender: '', dateOfBirth: '', bloodGroup: '', address: '' });
      load();
    } catch (err) { setError(err.response?.data?.message || 'Error registering patient'); }
  };

  const filtered = patients.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.email.toLowerCase().includes(search.toLowerCase())
  );

  const bloodColors = { 'A+': '#fee2e2', 'A-': '#fecaca', 'B+': '#dbeafe', 'B-': '#bfdbfe', 'AB+': '#d1fae5', 'AB-': '#a7f3d0', 'O+': '#fef3c7', 'O-': '#fde68a' };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>🧑‍⚕️ Patients</h2>
          <div className="page-subtitle">{patients.length} registered patients</div>
        </div>
        {['admin','receptionist'].includes(user.role) && (
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Register Patient</button>
        )}
      </div>

      <div className="card">
        <div style={{ marginBottom: 16 }}>
          <input
            placeholder="🔍  Search patients by name or email..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ width: '100%', padding: '10px 14px', border: '1.5px solid #e2e8f0', borderRadius: 8, fontSize: 14, outline: 'none' }}
          />
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Patient</th><th>Phone</th><th>Blood Group</th><th>Gender</th><th>Registered</th></tr>
            </thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p._id}>
                  <td>
                    <div className="user-cell">
                      <div className="avatar" style={{ background: 'linear-gradient(135deg,#ec4899,#be185d)' }}>
                        {p.name.split(' ').map(n => n[0]).join('').slice(0,2)}
                      </div>
                      <div className="user-cell-info">
                        <div className="user-cell-name">{p.name}</div>
                        <div className="user-cell-email">{p.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>{p.phone || <span style={{ color: '#94a3b8' }}>—</span>}</td>
                  <td>
                    {p.bloodGroup
                      ? <span style={{ background: bloodColors[p.bloodGroup] || '#f1f5f9', padding: '2px 10px', borderRadius: 12, fontSize: 12, fontWeight: 700 }}>{p.bloodGroup}</span>
                      : <span style={{ color: '#94a3b8' }}>—</span>}
                  </td>
                  <td style={{ textTransform: 'capitalize' }}>{p.gender || <span style={{ color: '#94a3b8' }}>—</span>}</td>
                  <td>{new Date(p.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="empty-state">
              <div className="empty-state-icon">🧑‍⚕️</div>
              <p>No patients found</p>
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>🧑‍⚕️ Register New Patient</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            {error && <div className="alert alert-error">⚠️ {error}</div>}
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group"><label>Full Name</label><input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required placeholder="John Doe" /></div>
                <div className="form-group"><label>Email</label><input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required placeholder="john@email.com" /></div>
              </div>
              <div className="form-row">
                <div className="form-group"><label>Phone</label><input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+1 234 567 8900" /></div>
                <div className="form-group"><label>Date of Birth</label><input type="date" value={form.dateOfBirth} onChange={e => setForm({ ...form, dateOfBirth: e.target.value })} /></div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Gender</label>
                  <select value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value })}>
                    <option value="">Select gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Blood Group</label>
                  <select value={form.bloodGroup} onChange={e => setForm({ ...form, bloodGroup: e.target.value })}>
                    <option value="">Select blood group</option>
                    {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(b => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group"><label>Address</label><textarea value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} rows={2} placeholder="123 Main St, City, State" /></div>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Register Patient</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
