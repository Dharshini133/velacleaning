import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { errMsg } from '../services/api';
import PasswordInput from '../components/PasswordInput';

export default function ResetPassword() {
  const { token } = useParams();
  const nav = useNavigate();
  const [f, setF] = useState({ password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const submit = async (e) => {
    e.preventDefault(); setError('');
    try {
      const { data } = await api.post(`/auth/reset-password/${token}`, f);
      setMsg(data.message); setTimeout(() => nav('/login'), 1500);
    } catch (err) { setError(errMsg(err)); }
  };
  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <h2>Reset password</h2>
        {msg && <div className="alert ok">{msg}</div>}
        {error && <div className="alert error">{error}</div>}
        <label>New password</label>
        <PasswordInput required value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
        <label>Confirm password</label>
        <PasswordInput required value={f.confirmPassword} onChange={(e) => setF({ ...f, confirmPassword: e.target.value })} />
        <button className="btn btn-primary btn-block">Reset password</button>
        <p className="center"><Link to="/login">Back to login</Link></p>
      </form>
    </div>
  );
}
