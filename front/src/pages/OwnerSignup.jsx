import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import api, { errMsg } from '../services/api';
import PasswordInput from '../components/PasswordInput';

const initialForm = { fullName: '', email: '', mobile: '', password: '', confirmPassword: '', setupCode: '' };

export default function OwnerSignup() {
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
      const { data } = await api.post('/auth/owner-signup', form);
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
        <h2>Owner sign up</h2>
        <p className="muted">An owner setup code is required to create an administrator account.</p>
        {error && <div className="alert error">{error}</div>}
        {message && <div className="alert ok">{message} <Link to="/login/owner">Owner login</Link></div>}
        <label htmlFor="owner-name">Full name</label>
        <input id="owner-name" required minLength={3} maxLength={80} value={form.fullName} onChange={set('fullName')} />
        <label htmlFor="owner-email">Email</label>
        <input id="owner-email" type="email" required value={form.email} onChange={set('email')} />
        <label htmlFor="owner-mobile">Mobile number</label>
        <input id="owner-mobile" inputMode="numeric" pattern="[6-9][0-9]{9}" maxLength={10} required value={form.mobile} onChange={set('mobile')} placeholder="10-digit number" />
        <label htmlFor="owner-setup-code">Owner setup code</label>
        <PasswordInput id="owner-setup-code" autoComplete="off" required value={form.setupCode} onChange={set('setupCode')} />
        <label htmlFor="owner-password">Password</label>
        <PasswordInput id="owner-password" autoComplete="new-password" required value={form.password} onChange={set('password')} />
        <label htmlFor="owner-confirm-password">Confirm password</label>
        <PasswordInput id="owner-confirm-password" autoComplete="new-password" required value={form.confirmPassword} onChange={set('confirmPassword')} />
        <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Creating account...' : 'Create owner account'}</button>
        <p className="muted center">Already have an account? <Link to="/login/owner">Owner login</Link></p>
      </form>
    </div>
  );
}
