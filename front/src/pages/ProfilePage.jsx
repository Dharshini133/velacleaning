import { useState } from 'react';
import api, { errMsg } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [f, setF] = useState({ fullName: user.fullName || '', mobile: user.mobile || '', address: user.address || '', city: user.city || '', pincode: user.pincode || '' });
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const isCustomer = user.role === 'customer';
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault(); setMsg(''); setErr(''); setBusy(true);
    try {
      const body = isCustomer ? f : { fullName: f.fullName, mobile: f.mobile };
      const { data } = await api.put('/profile', body);
      updateUser(data.user); setMsg(data.message);
    } catch (x) { setErr(errMsg(x)); } finally { setBusy(false); }
  };

  return (
    <form className="card" onSubmit={save} style={{ maxWidth: 720 }}>
      <h2>My Profile</h2>
      <p className="muted" style={{ textTransform: 'capitalize' }}>Role: {user.role}</p>
      {msg && <div className="alert ok">{msg}</div>}
      {err && <div className="alert error">{err}</div>}
      <div className="form-grid">
        <div><label>Full Name</label><input required value={f.fullName} onChange={set('fullName')} /></div>
        <div><label>Email (cannot be changed)</label><input value={user.email} disabled /></div>
        <div><label>Mobile Number</label><input required maxLength={10} value={f.mobile} onChange={set('mobile')} /></div>
        {isCustomer && <div><label>City</label><input value={f.city} onChange={set('city')} /></div>}
        {isCustomer && <div className="span2"><label>Address</label><input value={f.address} onChange={set('address')} /></div>}
        {isCustomer && <div><label>Pincode</label><input maxLength={6} value={f.pincode} onChange={set('pincode')} /></div>}
      </div>
      <button className="btn btn-primary" style={{ marginTop: 14 }} disabled={busy}>{busy ? 'Saving...' : 'Save Changes'}</button>
    </form>
  );
}