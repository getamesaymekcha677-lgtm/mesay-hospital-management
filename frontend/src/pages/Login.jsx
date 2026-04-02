import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const demoAccounts = [
  { role: 'Admin', email: 'admin@mesayhospital.com', password: 'Admin@123', color: '#6366f1', icon: '🛡️' },
  { role: 'Doctor', email: 'doctor@mesayhospital.com', password: 'Doctor@123', color: '#10b981', icon: '👨‍⚕️' },
  { role: 'Nurse', email: 'nurse@mesayhospital.com', password: 'Nurse@123', color: '#06b6d4', icon: '👩‍⚕️' },
  { role: 'Receptionist', email: 'receptionist@mesayhospital.com', password: 'Reception@123', color: '#f59e0b', icon: '💼' },
  { role: 'Patient', email: 'patient@mesayhospital.com', password: 'Patient@123', color: '#ec4899', icon: '🧑' },
];

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await login(form.email, form.password);
      navigate('/dashboard');
    } catch {
      setError('Invalid email or password. Please try again.');
    } finally { setLoading(false); }
  };

  return (
    <div style={styles.page}>
      <div style={styles.blob1} />
      <div style={styles.blob2} />
      <div style={styles.blob3} />

      <div style={styles.container}>
        {/* LEFT PANEL */}
        <div style={styles.left}>
          <div style={styles.logo}>
            <div style={styles.logoIcon}>🏥</div>
            <div>
              <div style={styles.logoName}>Mesay Hospital</div>
              <div style={styles.logoTag}>Hospital Management System</div>
            </div>
          </div>

          <div style={styles.heroSection}>
            <h1 style={styles.heroTitle}>
              Welcome to<br />
              <span style={styles.heroAccent}>Mesay Hospital</span>
            </h1>
            <p style={styles.heroDesc}>
              Your health is our priority. Providing compassionate, world-class medical care to every patient, every day.
            </p>
          </div>

          {/* Decorative medical illustration */}
          <div style={styles.illustrationWrap}>
            <div style={styles.illustrationCard}>
              <div style={styles.illRow}>
                <div style={styles.illDot('#10b981')} />
                <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.7)', fontWeight: 500 }}>Patient Care</div>
                <div style={{ marginLeft: 'auto', fontSize: 13, color: '#6ee7b7', fontWeight: 700 }}>Active</div>
              </div>
              <div style={styles.illRow}>
                <div style={styles.illDot('#6366f1')} />
                <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.7)', fontWeight: 500 }}>Appointments</div>
                <div style={{ marginLeft: 'auto', fontSize: 13, color: '#a5b4fc', fontWeight: 700 }}>Scheduled</div>
              </div>
              <div style={styles.illRow}>
                <div style={styles.illDot('#f59e0b')} />
                <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.7)', fontWeight: 500 }}>Medical Records</div>
                <div style={{ marginLeft: 'auto', fontSize: 13, color: '#fcd34d', fontWeight: 700 }}>Secured</div>
              </div>
              <div style={styles.illRow}>
                <div style={styles.illDot('#ec4899')} />
                <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.7)', fontWeight: 500 }}>Emergency</div>
                <div style={{ marginLeft: 'auto', fontSize: 13, color: '#f9a8d4', fontWeight: 700 }}>Ready</div>
              </div>
            </div>

            <div style={styles.roleCards}>
              {[['👨‍⚕️','Doctors'],['👩‍⚕️','Nurses'],['💼','Reception'],['🧑','Patients']].map(([icon, label]) => (
                <div key={label} style={styles.roleCard}>
                  <span style={{ fontSize: 22 }}>{icon}</span>
                  <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.6)', marginTop: 4 }}>{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div style={styles.right}>
          <div style={styles.card}>
            <div style={styles.cardHeader}>
              <div style={styles.cardIconWrap}>
                <span style={{ fontSize: 28 }}>🏥</span>
              </div>
              <h2 style={styles.cardTitle}>Sign In</h2>
              <p style={styles.cardSub}>Access your Mesay Hospital portal</p>
            </div>

            {error && (
              <div style={styles.errorBox}>
                <span>⚠️</span> {error}
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ marginBottom: 20 }}>
              <div style={styles.fieldWrap}>
                <label style={styles.label}>Email Address</label>
                <div style={styles.inputWrap}>
                  <span style={styles.inputIcon}>✉️</span>
                  <input
                    type="email"
                    value={form.email}
                    onChange={e => setForm({ ...form, email: e.target.value })}
                    required
                    placeholder="you@mesayhospital.com"
                    style={styles.input}
                    onFocus={e => e.target.parentElement.style.borderColor = '#6366f1'}
                    onBlur={e => e.target.parentElement.style.borderColor = '#e2e8f0'}
                  />
                </div>
              </div>

              <div style={styles.fieldWrap}>
                <label style={styles.label}>Password</label>
                <div style={styles.inputWrap}>
                  <span style={styles.inputIcon}>🔑</span>
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={form.password}
                    onChange={e => setForm({ ...form, password: e.target.value })}
                    required
                    placeholder="••••••••"
                    style={{ ...styles.input, paddingRight: 44 }}
                    onFocus={e => e.target.parentElement.style.borderColor = '#6366f1'}
                    onBlur={e => e.target.parentElement.style.borderColor = '#e2e8f0'}
                  />
                  <button type="button" onClick={() => setShowPass(!showPass)} style={styles.eyeBtn}>
                    {showPass ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={loading} style={styles.submitBtn}>
                {loading ? (
                  <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                    <span style={styles.btnSpinner} /> Signing in...
                  </span>
                ) : (
                  <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                    Sign In <span style={{ fontSize: 18 }}>→</span>
                  </span>
                )}
              </button>
            </form>

            {/* Demo accounts */}
            <div style={styles.demoSection}>
              <div style={styles.demoLabel}>
                <div style={styles.demoDivider} />
                <span>Quick Demo Access</span>
                <div style={styles.demoDivider} />
              </div>
              <div style={styles.demoGrid}>
                {demoAccounts.map(acc => (
                  <button
                    key={acc.role}
                    onClick={() => setForm({ email: acc.email, password: acc.password })}
                    style={{ ...styles.demoBtn, borderColor: acc.color + '40', background: acc.color + '08' }}
                    onMouseEnter={e => { e.currentTarget.style.background = acc.color + '18'; e.currentTarget.style.borderColor = acc.color; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = acc.color + '08'; e.currentTarget.style.borderColor = acc.color + '40'; e.currentTarget.style.transform = 'translateY(0)'; }}
                  >
                    <span style={{ fontSize: 18 }}>{acc.icon}</span>
                    <span style={{ fontSize: 11, fontWeight: 600, color: acc.color }}>{acc.role}</span>
                  </button>
                ))}
              </div>
            </div>

            <p style={{ textAlign: 'center', fontSize: 11, color: '#94a3b8', marginTop: 20 }}>
              © 2026 Mesay Hospital. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

const illDot = (color) => ({
  width: 8, height: 8, borderRadius: '50%', background: color, flexShrink: 0,
  boxShadow: `0 0 6px ${color}`,
});

const styles = {
  page: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    position: 'relative', overflow: 'hidden', padding: '20px',
  },
  blob1: {
    position: 'absolute', width: 500, height: 500,
    background: 'radial-gradient(circle, rgba(99,102,241,0.25) 0%, transparent 70%)',
    top: -150, left: -100, borderRadius: '50%', pointerEvents: 'none',
  },
  blob2: {
    position: 'absolute', width: 400, height: 400,
    background: 'radial-gradient(circle, rgba(139,92,246,0.2) 0%, transparent 70%)',
    bottom: -100, right: 200, borderRadius: '50%', pointerEvents: 'none',
  },
  blob3: {
    position: 'absolute', width: 300, height: 300,
    background: 'radial-gradient(circle, rgba(6,182,212,0.15) 0%, transparent 70%)',
    top: '40%', left: '40%', borderRadius: '50%', pointerEvents: 'none',
  },
  container: {
    display: 'flex', width: '100%', maxWidth: 1080,
    gap: 60, alignItems: 'center', position: 'relative', zIndex: 1,
  },
  left: { flex: 1, color: 'white' },
  logo: { display: 'flex', alignItems: 'center', gap: 14, marginBottom: 40 },
  logoIcon: {
    width: 52, height: 52,
    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 26, boxShadow: '0 8px 24px rgba(99,102,241,0.5)',
  },
  logoName: { fontSize: 20, fontWeight: 800, color: 'white', lineHeight: 1.2 },
  logoTag: { fontSize: 11, color: 'rgba(255,255,255,0.45)', letterSpacing: '0.5px' },
  heroSection: { marginBottom: 36 },
  heroTitle: {
    fontSize: 44, fontWeight: 800, lineHeight: 1.2,
    color: 'white', margin: '0 0 16px',
  },
  heroAccent: {
    background: 'linear-gradient(90deg, #818cf8, #c084fc)',
    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
  },
  heroDesc: {
    fontSize: 15, color: 'rgba(255,255,255,0.55)', lineHeight: 1.75, maxWidth: 400,
  },
  illustrationWrap: { display: 'flex', flexDirection: 'column', gap: 16 },
  illustrationCard: {
    background: 'rgba(255,255,255,0.06)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: 16, padding: '18px 20px',
    backdropFilter: 'blur(10px)',
    display: 'flex', flexDirection: 'column', gap: 14,
  },
  illRow: {
    display: 'flex', alignItems: 'center', gap: 10,
  },
  illDot,
  roleCards: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 },
  roleCard: {
    background: 'rgba(255,255,255,0.06)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: 12, padding: '14px 8px',
    display: 'flex', flexDirection: 'column', alignItems: 'center',
    backdropFilter: 'blur(6px)',
  },

  right: { width: 420, flexShrink: 0 },
  card: {
    background: 'rgba(255,255,255,0.97)',
    borderRadius: 28, padding: '40px 36px',
    boxShadow: '0 32px 80px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.1)',
  },
  cardHeader: { textAlign: 'center', marginBottom: 28 },
  cardIconWrap: {
    width: 64, height: 64,
    background: 'linear-gradient(135deg, #ede9fe, #ddd6fe)',
    borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center',
    margin: '0 auto 16px', boxShadow: '0 4px 16px rgba(99,102,241,0.2)',
  },
  cardTitle: { fontSize: 26, fontWeight: 800, color: '#0f172a', margin: '0 0 6px' },
  cardSub: { fontSize: 14, color: '#64748b', margin: 0 },
  errorBox: {
    background: '#fee2e2', border: '1px solid #fecaca', color: '#991b1b',
    borderRadius: 10, padding: '10px 14px', fontSize: 13, fontWeight: 500,
    marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8,
  },
  fieldWrap: { marginBottom: 18 },
  label: {
    display: 'block', fontSize: 12, fontWeight: 700,
    color: '#475569', textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: 7,
  },
  inputWrap: {
    display: 'flex', alignItems: 'center',
    border: '1.5px solid #e2e8f0', borderRadius: 12,
    background: '#f8fafc', transition: 'border-color 0.2s',
    overflow: 'hidden',
  },
  inputIcon: { padding: '0 12px', fontSize: 16, flexShrink: 0 },
  input: {
    flex: 1, padding: '12px 0', border: 'none', background: 'transparent',
    fontSize: 14, color: '#0f172a', outline: 'none', fontFamily: 'inherit',
  },
  eyeBtn: {
    background: 'none', border: 'none', cursor: 'pointer',
    padding: '0 12px', fontSize: 16, flexShrink: 0,
  },
  submitBtn: {
    width: '100%', padding: '14px',
    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    color: 'white', border: 'none', borderRadius: 12,
    fontSize: 15, fontWeight: 700, cursor: 'pointer',
    boxShadow: '0 4px 20px rgba(99,102,241,0.45)',
    transition: 'all 0.2s', fontFamily: 'inherit', marginTop: 4,
  },
  btnSpinner: {
    width: 16, height: 16,
    border: '2px solid rgba(255,255,255,0.3)',
    borderTopColor: 'white', borderRadius: '50%',
    display: 'inline-block',
    animation: 'spin 0.6s linear infinite',
  },
  demoSection: { marginTop: 4 },
  demoLabel: {
    display: 'flex', alignItems: 'center', gap: 10,
    fontSize: 11, fontWeight: 600, color: '#94a3b8',
    textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 14,
  },
  demoDivider: { flex: 1, height: 1, background: '#e2e8f0' },
  demoGrid: { display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 },
  demoBtn: {
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5,
    padding: '10px 6px', border: '1.5px solid', borderRadius: 12,
    cursor: 'pointer', transition: 'all 0.2s', fontFamily: 'inherit',
  },
};
