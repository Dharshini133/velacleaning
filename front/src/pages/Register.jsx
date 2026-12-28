import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import api, { errMsg } from '../services/api';
import { useAuth } from '../context/AuthContext';
import PasswordInput from '../components/PasswordInput';

const empty = { fullName: '', email: '', mobile: '', password: '', confirmPassword: '', address: '', city: '', pincode: '' };

export default function Register() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState(empty);
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);
  const [timer, setTimer] = useState(0);
  const { saveSession } = useAuth();
  const nav = useNavigate();
  const [searchParams] = useSearchParams();
  const returnTo = searchParams.get('returnTo');

  useEffect(() => {
    if (timer <= 0) return;
    const t = setTimeout(() => setTimer(timer - 1), 1000);
    return () => clearTimeout(t);
  }, [timer]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setInfo('');
    if (form.password !== form.confirmPassword) return setError('Passwords do not match');
    setBusy(true);
    try {
      await api.post('/auth/register', form);
      setStep(2); setTimer(300); setInfo(`We sent a 6-digit OTP to ${form.email}`);
    } catch (err) { setError(errMsg(err)); } finally { setBusy(false); }
  };

  const verify = async (e) => {
    e.preventDefault();
    setError(''); setBusy(true);
    try {
      const { data } = await api.post('/auth/verify-otp', { email: form.email, otp });
      saveSession(data.token, data.user, true);
      nav(returnTo?.startsWith('/customer/') ? returnTo : '/customer');
    } catch (err) { setError(errMsg(err)); } finally { setBusy(false); }
  };

  const resend = async () => {
    setError(''); setInfo('');
    try {
      await api.post('/auth/resend-otp', { email: form.email });
      setInfo('A new OTP has been sent'); setTimer(300);
    } catch (err) { setError(errMsg(err)); }
  };

  const mm = String(Math.floor(timer / 60)).padStart(2, '0');
  const ss = String(timer % 60).padStart(2, '0');

  return (
    <div className="auth-page">
      <div className="auth-card wide">
        <div className="brand dark"><Sparkles size={22} /> Vela Cleaning</div>
        {step === 1 ? (
          <form onSubmit={submit}>
            <h2>Create customer account</h2>
            {error && <div className="alert error">{error}</div>}
            <div className="form-grid">
              <div><label>Full Name</label><input required value={form.fullName} onChange={set('fullName')} /></div>
              <div><label>Email</label><input type="email" required value={form.email} onChange={set('email')} /></div>
              <div><label>Mobile Number</label><input required maxLength={10} value={form.mobile} onChange={set('mobile')} placeholder="10-digit number" /></div>
              <div><label>City</label><input required value={form.city} onChange={set('city')} /></div>
              <div><label>Password</label><PasswordInput required value={form.password} onChange={set('password')} /></div>
              <div><label>Confirm Password</label><PasswordInput required value={form.confirmPassword} onChange={set('confirmPassword')} /></div>
              <div className="span2"><label>Address</label><input required value={form.address} onChange={set('address')} /></div>
              <div><label>Pincode</label><input required maxLength={6} value={form.pincode} onChange={set('pincode')} /></div>
            </div>
            <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Sending OTP...' : 'Register & Send OTP'}</button>
            <p className="muted center">Already registered? <Link to={returnTo ? `/login?returnTo=${encodeURIComponent(returnTo)}` : '/login'}>Login</Link></p>
          </form>
        ) : (
          <form onSubmit={verify}>
            <h2>Verify your email</h2>
            {info && <div className="alert ok">{info}</div>}
            {error && <div className="alert error">{error}</div>}
            <label>Enter 6-digit OTP</label>
            <input className="otp-input" inputMode="numeric" maxLength={6} required value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))} />
            <p className="muted center">{timer > 0 ? `OTP expires in ${mm}:${ss}` : 'OTP expired. Please resend.'}</p>
            <button className="btn btn-primary btn-block" disabled={busy || otp.length !== 6}>{busy ? 'Verifying...' : 'Verify & Continue'}</button>
            <p className="center"><button type="button" className="link-btn" onClick={resend}>Resend OTP</button> · <button type="button" className="link-btn" onClick={() => setStep(1)}>Edit details</button></p>
          </form>
        )}
      </div>
    </div>
  );
}
