import { useState } from 'react';
import api, { errMsg } from '../services/api';
import PasswordInput from '../components/PasswordInput';

export default function ChangePassword() {
  const [f, setF] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const save = async (e) => {
    e.preventDefault(); setMsg(''); setErr('');
    if (f.newPassword !== f.confirm) return setErr('New passwords do not match');
    try {
      const { data } = await api.put('/auth/change-password', { currentPassword: f.currentPassword, newPassword: f.newPassword });
      setMsg(data.message); setF({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (x) { setErr(errMsg(x)); }
  };

  return (
    <form className="card" onSubmit={save} style={{ maxWidth: 460 }}>
      <h2>Change Password</h2>
      {msg && <div className="alert ok">{msg}</div>}
      {err && <div className="alert error">{err}</div>}
      <label>Current password</label>
      <PasswordInput required value={f.currentPassword} onChange={(e) => setF({ ...f, currentPassword: e.target.value })} />
      <label>New password</label>
      <PasswordInput required value={f.newPassword} onChange={(e) => setF({ ...f, newPassword: e.target.value })} />
      <p className="muted" style={{ fontSize: 13 }}>8+ characters with uppercase, lowercase and a number.</p>
      <label>Confirm new password</label>
      <PasswordInput required value={f.confirm} onChange={(e) => setF({ ...f, confirm: e.target.value })} />
      <button className="btn btn-primary" style={{ marginTop: 14 }}>Update Password</button>
    </form>
  );
}