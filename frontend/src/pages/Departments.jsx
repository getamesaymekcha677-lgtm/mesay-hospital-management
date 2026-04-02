import { useState, useEffect } from 'react';
import { departmentsAPI, usersAPI } from '../api';

const deptIcons = ['🫀','🧠','🦷','👁️','🦴','🫁','🩺','💊','🔬','🩻'];

export default function Departments() {
  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', head: '' });

  const load = async () => {
    const [d, doc] = await Promise.all([departmentsAPI.getAll(), usersAPI.getDoctors()]);
    setDepartments(d.data); setDoctors(doc.data);
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await departmentsAPI.create(form);
    setShowModal(false); setForm({ name: '', description: '', head: '' }); load();
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>🏥 Departments</h2>
          <div className="page-subtitle">{departments.length} active departments</div>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Add Department</button>
      </div>

      {/* Card grid view */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20, marginBottom: 24 }}>
        {departments.map((d, i) => (
          <div key={d._id} style={{ background: 'white', borderRadius: 16, padding: 24, border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.06)', transition: 'transform 0.2s, box-shadow 0.2s', cursor: 'default' }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.1)'; }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.06)'; }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
              <div style={{ width: 52, height: 52, background: 'linear-gradient(135deg,#ede9fe,#ddd6fe)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>
                {deptIcons[i % deptIcons.length]}
              </div>
              <button className="btn btn-sm btn-danger" onClick={async () => { if (window.confirm('Deactivate?')) { await departmentsAPI.delete(d._id); load(); } }}>
                Deactivate
              </button>
            </div>
            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 6 }}>{d.name}</h3>
            <p style={{ fontSize: 13, color: '#64748b', marginBottom: 12, minHeight: 36 }}>{d.description || 'No description provided'}</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingTop: 12, borderTop: '1px solid #f1f5f9' }}>
              {d.head ? (
                <>
                  <div className="avatar" style={{ width: 28, height: 28, fontSize: 11 }}>{d.head.name?.[0]}</div>
                  <span style={{ fontSize: 13, color: '#475569', fontWeight: 500 }}>{d.head.name}</span>
                </>
              ) : (
                <span style={{ fontSize: 13, color: '#94a3b8' }}>No head assigned</span>
              )}
            </div>
          </div>
        ))}
      </div>

      {departments.length === 0 && (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon">🏥</div>
            <p>No departments yet. Add your first department.</p>
          </div>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>🏥 Add Department</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group"><label>Department Name</label><input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required placeholder="e.g. Cardiology" /></div>
              <div className="form-group"><label>Description</label><textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={3} placeholder="Brief description of this department..." /></div>
              <div className="form-group">
                <label>Department Head</label>
                <select value={form.head} onChange={e => setForm({ ...form, head: e.target.value })}>
                  <option value="">Select a doctor</option>
                  {doctors.map(d => <option key={d._id} value={d._id}>{d.name} — {d.specialization || 'General'}</option>)}
                </select>
              </div>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create Department</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
