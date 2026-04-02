import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { recordsAPI, patientsAPI } from '../api';

export default function Records() {
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [patients, setPatients] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editRecord, setEditRecord] = useState(null);
  const [expanded, setExpanded] = useState(null);
  const [form, setForm] = useState({
    patient: '', diagnosis: '', symptoms: '',
    prescriptions: [{ medication: '', dosage: '', frequency: '', duration: '' }],
    vitalSigns: { bloodPressure: '', heartRate: '', temperature: '', weight: '', oxygenSaturation: '' },
    nursingNotes: '', followUpDate: ''
  });

  const load = async () => {
    const { data } = await recordsAPI.getAll();
    setRecords(data);
    if (['doctor','nurse','admin'].includes(user.role)) {
      const p = await patientsAPI.getAll(); setPatients(p.data);
    }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setEditRecord(null);
    setForm({ patient: '', diagnosis: '', symptoms: '', prescriptions: [{ medication: '', dosage: '', frequency: '', duration: '' }], vitalSigns: { bloodPressure: '', heartRate: '', temperature: '', weight: '', oxygenSaturation: '' }, nursingNotes: '', followUpDate: '' });
    setShowModal(true);
  };

  const openEdit = (r) => {
    setEditRecord(r);
    setForm({ patient: r.patient?._id || '', diagnosis: r.diagnosis, symptoms: r.symptoms?.join(', ') || '', prescriptions: r.prescriptions?.length ? r.prescriptions : [{ medication: '', dosage: '', frequency: '', duration: '' }], vitalSigns: r.vitalSigns || { bloodPressure: '', heartRate: '', temperature: '', weight: '', oxygenSaturation: '' }, nursingNotes: r.nursingNotes || '', followUpDate: r.followUpDate ? r.followUpDate.split('T')[0] : '' });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...form, symptoms: form.symptoms.split(',').map(s => s.trim()).filter(Boolean) };
    editRecord ? await recordsAPI.update(editRecord._id, payload) : await recordsAPI.create(payload);
    setShowModal(false); load();
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>📋 {user.role === 'patient' ? 'My Medical History' : user.role === 'nurse' ? 'Nursing Notes' : 'Medical Records'}</h2>
          <div className="page-subtitle">{records.length} records found</div>
        </div>
        {user.role === 'doctor' && <button className="btn btn-primary" onClick={openCreate}>+ New Record</button>}
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Patient</th><th>Doctor</th><th>Diagnosis</th><th>Vitals</th><th>Date</th><th>Follow-up</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {records.map(r => (
                <>
                  <tr key={r._id} style={{ cursor: 'pointer' }} onClick={() => setExpanded(expanded === r._id ? null : r._id)}>
                    <td>
                      <div className="user-cell">
                        <div className="avatar" style={{ background: 'linear-gradient(135deg,#ec4899,#be185d)' }}>{r.patient?.name?.[0]}</div>
                        <span style={{ fontWeight: 500 }}>{r.patient?.name}</span>
                      </div>
                    </td>
                    <td>{r.doctor?.name}</td>
                    <td style={{ fontWeight: 500 }}>{r.diagnosis}</td>
                    <td>
                      {r.vitalSigns?.heartRate
                        ? <span style={{ fontSize: 12, background: '#fef3c7', padding: '2px 8px', borderRadius: 10, color: '#92400e' }}>❤️ {r.vitalSigns.heartRate}</span>
                        : <span style={{ color: '#94a3b8' }}>—</span>}
                    </td>
                    <td>{new Date(r.createdAt).toLocaleDateString()}</td>
                    <td>{r.followUpDate ? <span style={{ color: '#6366f1', fontWeight: 500 }}>{new Date(r.followUpDate).toLocaleDateString()}</span> : <span style={{ color: '#94a3b8' }}>—</span>}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-sm btn-ghost" onClick={e => { e.stopPropagation(); setExpanded(expanded === r._id ? null : r._id); }}>
                          {expanded === r._id ? '▲ Hide' : '▼ View'}
                        </button>
                        {['doctor','nurse'].includes(user.role) && (
                          <button className="btn btn-sm btn-warning" onClick={e => { e.stopPropagation(); openEdit(r); }}>Edit</button>
                        )}
                      </div>
                    </td>
                  </tr>
                  {expanded === r._id && (
                    <tr key={r._id + '-exp'}>
                      <td colSpan={7} style={{ background: '#f8faff', padding: '16px 20px' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
                          {r.symptoms?.length > 0 && (
                            <div>
                              <div style={{ fontSize: 11, fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: 6 }}>Symptoms</div>
                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                                {r.symptoms.map(s => <span key={s} style={{ background: '#ede9fe', color: '#5b21b6', padding: '2px 8px', borderRadius: 10, fontSize: 12 }}>{s}</span>)}
                              </div>
                            </div>
                          )}
                          {r.vitalSigns && Object.values(r.vitalSigns).some(Boolean) && (
                            <div>
                              <div style={{ fontSize: 11, fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: 6 }}>Vital Signs</div>
                              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4 }}>
                                {[['BP', r.vitalSigns.bloodPressure],['HR', r.vitalSigns.heartRate],['Temp', r.vitalSigns.temperature],['Weight', r.vitalSigns.weight],['O2', r.vitalSigns.oxygenSaturation]].filter(([,v]) => v).map(([k,v]) => (
                                  <div key={k} style={{ fontSize: 12 }}><span style={{ color: '#64748b' }}>{k}:</span> <strong>{v}</strong></div>
                                ))}
                              </div>
                            </div>
                          )}
                          {r.prescriptions?.length > 0 && r.prescriptions[0].medication && (
                            <div>
                              <div style={{ fontSize: 11, fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: 6 }}>Prescriptions</div>
                              {r.prescriptions.filter(p => p.medication).map((p, i) => (
                                <div key={i} style={{ fontSize: 12, marginBottom: 4, background: '#d1fae5', padding: '4px 8px', borderRadius: 6 }}>
                                  💊 <strong>{p.medication}</strong> — {p.dosage} {p.frequency && `(${p.frequency})`}
                                </div>
                              ))}
                            </div>
                          )}
                          {r.nursingNotes && (
                            <div>
                              <div style={{ fontSize: 11, fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: 6 }}>Nursing Notes</div>
                              <p style={{ fontSize: 13, color: '#475569' }}>{r.nursingNotes}</p>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>
          {records.length === 0 && (
            <div className="empty-state">
              <div className="empty-state-icon">📋</div>
              <p>No medical records found</p>
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>{editRecord ? '✏️ Update Record' : '📋 New Medical Record'}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              {!editRecord && (
                <div className="form-group">
                  <label>Patient</label>
                  <select value={form.patient} onChange={e => setForm({ ...form, patient: e.target.value })} required>
                    <option value="">Select patient</option>
                    {patients.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
                  </select>
                </div>
              )}
              <div className="form-group"><label>Diagnosis</label><input value={form.diagnosis} onChange={e => setForm({ ...form, diagnosis: e.target.value })} required={user.role === 'doctor'} placeholder="Primary diagnosis" /></div>
              <div className="form-group"><label>Symptoms (comma separated)</label><input value={form.symptoms} onChange={e => setForm({ ...form, symptoms: e.target.value })} placeholder="fever, headache, fatigue" /></div>

              <div className="section-divider">Vital Signs</div>
              <div className="form-row">
                {[['bloodPressure','Blood Pressure','120/80'],['heartRate','Heart Rate','72 bpm'],['temperature','Temperature','98.6°F'],['weight','Weight','70 kg'],['oxygenSaturation','O2 Saturation','98%']].map(([k, label, ph]) => (
                  <div className="form-group" key={k}>
                    <label>{label}</label>
                    <input value={form.vitalSigns[k]} onChange={e => setForm({ ...form, vitalSigns: { ...form.vitalSigns, [k]: e.target.value } })} placeholder={ph} />
                  </div>
                ))}
              </div>

              {user.role === 'doctor' && (
                <>
                  <div className="section-divider">Prescriptions</div>
                  {form.prescriptions.map((p, i) => (
                    <div className="form-row" key={i} style={{ background: '#f8fafc', padding: '10px', borderRadius: 8, marginBottom: 8 }}>
                      <div className="form-group"><label>Medication</label><input value={p.medication} onChange={e => { const pr = [...form.prescriptions]; pr[i].medication = e.target.value; setForm({ ...form, prescriptions: pr }); }} placeholder="Drug name" /></div>
                      <div className="form-group"><label>Dosage</label><input value={p.dosage} onChange={e => { const pr = [...form.prescriptions]; pr[i].dosage = e.target.value; setForm({ ...form, prescriptions: pr }); }} placeholder="500mg" /></div>
                      <div className="form-group"><label>Frequency</label><input value={p.frequency} onChange={e => { const pr = [...form.prescriptions]; pr[i].frequency = e.target.value; setForm({ ...form, prescriptions: pr }); }} placeholder="Twice daily" /></div>
                      <div className="form-group"><label>Duration</label><input value={p.duration} onChange={e => { const pr = [...form.prescriptions]; pr[i].duration = e.target.value; setForm({ ...form, prescriptions: pr }); }} placeholder="7 days" /></div>
                    </div>
                  ))}
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setForm({ ...form, prescriptions: [...form.prescriptions, { medication: '', dosage: '', frequency: '', duration: '' }] })}>
                    + Add Prescription
                  </button>
                </>
              )}

              <div className="section-divider">Notes</div>
              <div className="form-group"><label>Nursing Notes</label><textarea value={form.nursingNotes} onChange={e => setForm({ ...form, nursingNotes: e.target.value })} rows={2} placeholder="Additional nursing observations..." /></div>
              <div className="form-group"><label>Follow-up Date</label><input type="date" value={form.followUpDate} onChange={e => setForm({ ...form, followUpDate: e.target.value })} /></div>

              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Record</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
