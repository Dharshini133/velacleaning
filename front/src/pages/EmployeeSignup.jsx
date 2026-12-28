import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import api, { errMsg } from '../services/api';
import PasswordInput from '../components/PasswordInput';

const initialForm = { fullName: '', email: '', mobile: '', password: '', confirmPassword: '' };

export default function EmployeeSignup() {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (key) => (event) => setForm({ ...form, [key]: event.target.value });

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    setBusy(true);
    try {
      const { data } = await api.post('/auth/employee-signup', form);
      setMessage(data.message);
      setForm(initialForm);
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <div className="brand dark"><Sparkles size={22} /> Vela Cleaning</div>
        <h2>Employee sign up</h2>
        <p className="muted">Create an account. The owner must approve it before you can log in.</p>
        {error && <div className="alert error">{error}</div>}
        {message && <div className="alert ok">{message}</div>}
        <label htmlFor="employee-name">Full name</label>
        <input id="employee-name" required minLength={3} maxLength={80} value={form.fullName} onChange={set('fullName')} />
        <label htmlFor="employee-email">Email</label>
        <input id="employee-email" type="email" required value={form.email} onChange={set('email')} />
        <label htmlFor="employee-mobile">Mobile number</label>
        <input id="employee-mobile" inputMode="numeric" pattern="[6-9][0-9]{9}" maxLength={10} required value={form.mobile} onChange={set('mobile')} placeholder="10-digit number" />
        <label htmlFor="employee-password">Password</label>
        <PasswordInput id="employee-password" required value={form.password} onChange={set('password')} />
        <label htmlFor="employee-confirm-password">Confirm password</label>
        <PasswordInput id="employee-confirm-password" required value={form.confirmPassword} onChange={set('confirmPassword')} />
        <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Creating account...' : 'Create employee account'}</button>
        <p className="muted center">Already have an account? <Link to="/login/employee">Employee login</Link></p>
      </form>
    </div>
  );
}
