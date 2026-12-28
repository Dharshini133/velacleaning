import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Star, X } from 'lucide-react';
import api, { errMsg } from '../services/api';

const blank = { label: 'Home', line: '', city: '', pincode: '', isDefault: false };

export default function Addresses() {
  const [list, setList] = useState([]);
  const [form, setForm] = useState(null);
  const [editId, setEditId] = useState(null);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');

  const load = () => api.get('/profile/addresses').then((r) => setList(r.data.addresses)).catch((e) => setErr(errMsg(e)));
  useEffect(() => { load(); }, []);

  const save = async (e) => {
    e.preventDefault(); setErr(''); setMsg('');
    try {
      if (editId) await api.put(`/profile/addresses/${editId}`, form); else await api.post('/profile/addresses', form);
      setMsg(editId ? 'Address updated' : 'Address saved'); setForm(null); load();
    } catch (x) { setErr(errMsg(x)); }
  };
  const remove = async (a) => {
    if (!window.confirm('Delete this address?')) return;
    try { await api.delete(`/profile/addresses/${a._id}`); load(); } catch (x) { setErr(errMsg(x)); }
  };
  const makeDefault = async (a) => {
    try { await api.put(`/profile/addresses/${a._id}`, { ...a, isDefault: true }); load(); } catch (x) { setErr(errMsg(x)); }
  };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  return (
    <>
      <div className="row-between" style={{ marginTop: 0 }}>
        <div><h2>Saved Addresses</h2><p className="muted">{list.length} of 10 saved</p></div>
        <button className="btn btn-primary" onClick={() => { setEditId(null); setForm(blank); setErr(''); }}><Plus size={16} /> Add Address</button>
      </div>
      {msg && <div className="alert ok">{msg}</div>}
      {err && !form && <div className="alert error">{err}</div>}

      <div className="grid-3" style={{ marginTop: 14 }}>
        {list.map((a) => (
          <div className="card" key={a._id}>
            <div className="row-between" style={{ marginTop: 0 }}>
              <span className="tag">{a.label}</span>
              {a.isDefault && <span className="badge on">Default</span>}
            </div>
            <p style={{ margin: '10px 0 2px' }}>{a.line}</p>
            <p className="muted">{a.city} - {a.pincode}</p>
            <div className="actions" style={{ marginTop: 12 }}>
              {!a.isDefault && <button className="icon-btn" title="Make default" onClick={() => makeDefault(a)}><Star size={16} /></button>}
              <button className="icon-btn" title="Edit" onClick={() => { setEditId(a._id); setForm({ label: a.label, line: a.line, city: a.city, pincode: a.pincode, isDefault: a.isDefault }); setErr(''); }}><Pencil size={16} /></button>
              <button className="icon-btn danger" title="Delete" onClick={() => remove(a)}><Trash2 size={16} /></button>
            </div>
          </div>
        ))}
        {list.length === 0 && <div className="card"><p className="muted">No saved addresses yet.</p></div>}
      </div>

      {form && (
        <div className="modal-bg" onClick={() => setForm(null)}>
          <form className="modal" style={{ width: 'min(520px,100%)' }} onClick={(e) => e.stopPropagation()} onSubmit={save}>
            <button type="button" className="modal-x" onClick={() => setForm(null)}><X /></button>
            <h2>{editId ? 'Edit Address' : 'Add Address'}</h2>
            {err && <div className="alert error">{err}</div>}
            <label>Label</label>
            <select value={form.label} onChange={set('label')}><option>Home</option><option>Work</option><option>Other</option></select>
            <label>Address</label><input required value={form.line} onChange={set('line')} placeholder="House no, street, area" />
            <div className="form-grid">
              <div><label>City</label><input required value={form.city} onChange={set('city')} /></div>
              <div><label>Pincode</label><input required maxLength={6} value={form.pincode} onChange={set('pincode')} /></div>
            </div>
            <label className="check" style={{ margin: '12px 0' }}><input type="checkbox" checked={form.isDefault} onChange={set('isDefault')} /> Make this my default address</label>
            <button className="btn btn-primary">{editId ? 'Save Changes' : 'Save Address'}</button>
          </form>
        </div>
      )}
    </>
  );
}