import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Sparkles, User, ShieldCheck, HardHat, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../services/api';
import PasswordInput from '../components/PasswordInput';
import { dashboardPath } from '../components/ProtectedRoute';

const ROLES = [
  { key: 'customer', label: 'Customer', icon: User },
  { key: 'owner', label: 'Owner', icon: ShieldCheck },
  { key: 'employee', label: 'Employee', icon: HardHat },
];

const validRole = (value) => (['customer', 'owner', 'employee'].includes(value) ? value : 'customer');

export default function Login() {
  const { role: paramRole } = useParams();
  const { login } = useAuth();
  const nav = useNavigate();
  const [searchParams] = useSearchParams();
  const returnTo = searchParams.get('returnTo');

  const [role, setRole] = useState(() => validRole(paramRole));
  const [form, setForm] = useState({ email: '', password: '', remember: false });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (paramRole) {
      setRole(validRole(paramRole));
      setError('');
    }
  }, [paramRole]);

  const registerTo = returnTo ? `/register?returnTo=${encodeURIComponent(returnTo)}` : '/register';

  const selectRole = (nextRole) => {
    setRole(nextRole);
    setError('');
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const u = await login(form.email, form.password, role, form.remember);
      if (u.role === 'customer' && returnTo?.startsWith('/customer/')) {
        nav(returnTo);
      } else {
        nav(dashboardPath(u.role));
      }
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <Link to="/" className="back-link" style={{ marginBottom: 14 }}>
          <ArrowLeft size={16} /> Back to home
        </Link>
        <div className="brand dark"><Sparkles size={22} /> Vela Cleaning</div>
        <h2>Sign in to your account</h2>
        <p className="muted" style={{ fontSize: 14, marginBottom: 6 }}>Select your role and enter your credentials</p>

        <div className="role-tabs" role="tablist" aria-label="Select login role">
          {ROLES.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={role === key}
              className={`role-tab ${role === key ? 'active' : ''}`}
              onClick={() => selectRole(key)}
            >
              <Icon size={15} />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {error && <div className="alert error">{error}</div>}
        <label htmlFor="login-email">Email</label>
        <input
          id="login-email"
          type="email"
          required
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
        <label htmlFor="login-password">Password</label>
        <PasswordInput
          id="login-password"
          required
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />
        <div className="row-between">
          <label className="check">
            <input
              type="checkbox"
              checked={form.remember}
              onChange={(e) => setForm({ ...form, remember: e.target.checked })}
            />{' '}
            Remember me
          </label>
          <Link to="/forgot-password">Forgot password?</Link>
        </div>
        <button className="btn btn-primary btn-block" disabled={busy}>
          {busy ? 'Signing in...' : `Login as ${ROLES.find((r) => r.key === role)?.label}`}
        </button>
        <p className="muted center" style={{ marginTop: 10 }}>
          {role === 'customer' && <>New customer? <Link to={registerTo}>Create an account</Link></>}
          {role === 'employee' && <>New employee? <Link to="/employee-signup">Sign up here</Link></>}
          {role === 'owner' && <>New owner? <Link to="/owner-signup">Sign up with setup code</Link></>}
        </p>
      </form>
    </div>
  );
}
