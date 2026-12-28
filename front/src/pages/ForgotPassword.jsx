import { useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../services/api';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const submit = async (e) => {
    e.preventDefault(); setError(''); setMsg('');
    try { const { data } = await api.post('/auth/forgot-password', { email }); setMsg(data.message); }
    catch (err) { setError(errMsg(err)); }
  };
  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <h2>Forgot password</h2>
        {msg && <div className="alert ok">{msg}</div>}
        {error && <div className="alert error">{error}</div>}
        <label>Registered email</label>
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <button className="btn btn-primary btn-block">Send reset link</button>
        <p className="center"><Link to="/login">Back to login</Link></p>
      </form>
    </div>
  );
}
