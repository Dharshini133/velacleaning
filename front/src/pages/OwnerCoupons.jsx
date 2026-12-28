import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import api, { errMsg } from '../services/api';

const blank = { code: '', description: '', discountType: 'percent', value: '', minAmount: 0, maxDiscount: 0, expiresAt: '', isActive: true };

export default function OwnerCoupons() {
  const [list, setList] = useState([]);
  const [form, setForm] = useState(null);
  const [editId, setEditId] = useState(null);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');

  const load = () => api.get('/coupons/admin/all').then((r) => setList(r.data.coupons)).catch((e) => setErr(errMsg(e)));
  useEffect(() => { load(); }, []);

  const save = async (e) => {
    e.preventDefault(); setErr(''); setMsg('');
    try {
      if (editId) await api.put(`/coupons/${editId}`, form); else await api.post('/coupons', form);
      setMsg(editId ? 'Coupon updated' : 'Coupon created'); setForm(null); load();
    } catch (x) { setErr(errMsg(x)); }
  };
  const remove = async (c) => {
    if (!window.confirm(`Delete coupon ${c.code}?`)) return;
    try { await api.delete(`/coupons/${c._id}`); load(); } catch (x) { setErr(errMsg(x)); }
  };
  const openEdit = (c) => { setEditId(c._id); setForm({ ...c, expiresAt: c.expiresAt ? c.expiresAt.slice(0, 10) : '' }); setErr(''); };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  return (
    <>
      <div className="row-between" style={{ marginTop: 0 }}>
        <div><h2>Discount Management</h2><p className="muted">{list.length} coupons</p></div>
        <button className="btn btn-primary" onClick={() => { setEditId(null); setForm(blank); setErr(''); }}><Plus size={16} /> Add Coupon</button>
      </div>
      {msg && <div className="alert ok">{msg}</div>}
      {err && !form && <div className="alert error">{err}</div>}

      <div className="card table-wrap" style={{ marginTop: 14 }}>
        <table>
          <thead><tr><th>Code</th><th>Discount</th><th>Min Amount</th><th>Expires</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {list.map((c) => (
              <tr key={c._id}>
                <td><b>{c.code}</b><br /><span className="muted" style={{ fontSize: 12 }}>{c.description}</span></td>
                <td>{c.discountType === 'percent' ? `${c.value}%${c.maxDiscount ? ` (max ₹${c.maxDiscount})` : ''}` : `₹${c.value}`}</td>
                <td>₹{c.minAmount}</td>
                <td>{c.expiresAt ? new Date(c.expiresAt).toLocaleDateString('en-IN') : 'No expiry'}</td>
                <td><span className={`badge ${c.isActive ? 'on' : 'off'}`}>{c.isActive ? 'Active' : 'Disabled'}</span></td>
                <td className="actions">
                  <button className="icon-btn" onClick={() => openEdit(c)}><Pencil size={16} /></button>
                  <button className="icon-btn danger" onClick={() => remove(c)}><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
            {list.length === 0 && <tr><td colSpan="6" className="muted">No coupons yet. Click Add Coupon.</td></tr>}
          </tbody>
        </table>
      </div>

      {form && (
        <div className="modal-bg" onClick={() => setForm(null)}>
          <form className="modal" style={{ width: 'min(560px,100%)' }} onClick={(e) => e.stopPropagation()} onSubmit={save}>
            <button type="button" className="modal-x" onClick={() => setForm(null)}><X /></button>
            <h2>{editId ? 'Edit Coupon' : 'Add Coupon'}</h2>
            {err && <div className="alert error">{err}</div>}
            <div className="form-grid">
              <div><label>Code</label><input required maxLength={20} value={form.code} onChange={set('code')} placeholder="WELCOME10" style={{ textTransform: 'uppercase' }} /></div>
              <div><label>Type</label><select value={form.discountType} onChange={set('discountType')}><option value="percent">Percent (%)</option><option value="flat">Flat (₹)</option></select></div>
              <div><label>Value</label><input type="number" min="1" required value={form.value} onChange={set('value')} /></div>
              <div><label>Min Booking Amount (₹)</label><input type="number" min="0" value={form.minAmount} onChange={set('minAmount')} /></div>
              {form.discountType === 'percent' && <div><label>Max Discount (₹, 0 = no limit)</label><input type="number" min="0" value={form.maxDiscount} onChange={set('maxDiscount')} /></div>}
              <div><label>Expiry Date (optional)</label><input type="date" value={form.expiresAt} onChange={set('expiresAt')} /></div>
              <div className="span2"><label>Description</label><input required maxLength={200} value={form.description} onChange={set('description')} /></div>
            </div>
            <label className="check" style={{ margin: '12px 0' }}><input type="checkbox" checked={form.isActive} onChange={set('isActive')} /> Active</label>
            <button className="btn btn-primary">{editId ? 'Save Changes' : 'Create Coupon'}</button>
          </form>
        </div>
      )}
    </>
  );
}