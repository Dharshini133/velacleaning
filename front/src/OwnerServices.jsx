import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import api, { errMsg } from './services/api';

const blank = { name: '', type: 'cleaning', subCategory: '', description: '', image: '', startingPrice: '', duration: '', detailsText: '', isActive: true };

export default function OwnerServices() {
  const [list, setList] = useState([]);
  const [filter, setFilter] = useState({ q: '', type: '' });
  const [form, setForm] = useState(null); // null = closed
  const [editId, setEditId] = useState(null);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const load = () => {
    const params = {};
    if (filter.q) params.q = filter.q;
    if (filter.type) params.type = filter.type;
    api.get('/services/admin/all', { params }).then((r) => setList(r.data.services)).catch((e) => setErr(errMsg(e)));
  };
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [filter]);

  const openNew = () => { setEditId(null); setForm(blank); setErr(''); };
  const openEdit = (s) => { setEditId(s._id); setForm({ ...s, image: s.image || '', detailsText: (s.details || []).join('\n') }); setErr(''); };

  const save = async (e) => {
    e.preventDefault(); setErr(''); setMsg('');
    const body = { ...form, details: form.detailsText.split('\n') };
    try {
      if (editId) await api.put(`/services/${editId}`, body); else await api.post('/services', body);
      setMsg(editId ? 'Service updated' : 'Service created');
      setForm(null); load();
    } catch (x) { setErr(errMsg(x)); }
  };

  const remove = async (s) => {
    if (!window.confirm(`Delete "${s.name}"?`)) return;
    try { await api.delete(`/services/${s._id}`); setMsg('Service deleted'); load(); } catch (x) { setErr(errMsg(x)); }
  };

  const toggle = async (s) => {
    try { await api.put(`/services/${s._id}`, { ...s, isActive: !s.isActive }); load(); } catch (x) { setErr(errMsg(x)); }
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  return (
    <>
      <div className="row-between" style={{ marginTop: 0 }}>
        <div><h2>Service Management</h2><p className="muted">{list.length} services</p></div>
        <button className="btn btn-primary" onClick={openNew}><Plus size={16} /> Add Service</button>
      </div>
      {msg && <div className="alert ok">{msg}</div>}
      {err && !form && <div className="alert error">{err}</div>}

      <div className="card filters" style={{ gridTemplateColumns: '2fr 1fr' }}>
        <input placeholder="Search service name..." value={filter.q} onChange={(e) => setFilter({ ...filter, q: e.target.value })} />
        <select value={filter.type} onChange={(e) => setFilter({ ...filter, type: e.target.value })}>
          <option value="">All types</option><option value="cleaning">Cleaning</option><option value="maintenance">Maintenance</option>
        </select>
      </div>

      <div className="card table-wrap">
        <table>
          <thead><tr><th>Name</th><th>Type</th><th>Category</th><th>Price</th><th>Duration</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {list.map((s) => (
              <tr key={s._id}>
                <td>{s.name}</td><td style={{ textTransform: 'capitalize' }}>{s.type}</td><td>{s.subCategory}</td>
                <td>₹{s.startingPrice}</td><td>{s.duration}</td>
                <td><button className={`badge ${s.isActive ? 'on' : 'off'}`} onClick={() => toggle(s)}>{s.isActive ? 'Active' : 'Hidden'}</button></td>
                <td className="actions">
                  <button className="icon-btn" onClick={() => openEdit(s)} title="Edit"><Pencil size={16} /></button>
                  <button className="icon-btn danger" onClick={() => remove(s)} title="Delete"><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
            {list.length === 0 && <tr><td colSpan="7" className="muted">No services yet. Run <code>npm run seed:services</code> in the back folder, or click Add Service.</td></tr>}
          </tbody>
        </table>
      </div>

      {form && (
        <div className="modal-bg" onClick={() => setForm(null)}>
          <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={save}>
            <button type="button" className="modal-x" onClick={() => setForm(null)}><X /></button>
            <h2>{editId ? 'Edit Service' : 'Add Service'}</h2>
            {err && <div className="alert error">{err}</div>}
            <div className="form-grid">
              <div><label>Service Name</label><input required value={form.name} onChange={set('name')} /></div>
              <div><label>Type</label><select value={form.type} onChange={set('type')}><option value="cleaning">Cleaning</option><option value="maintenance">Maintenance</option></select></div>
              <div><label>Category</label><input required placeholder="e.g. Kitchen Cleaning" value={form.subCategory} onChange={set('subCategory')} /></div>
              <div><label>Starting Price (₹)</label><input type="number" min="0" required value={form.startingPrice} onChange={set('startingPrice')} /></div>
              <div><label>Estimated Duration</label><input required placeholder="e.g. 2-3 hrs" value={form.duration} onChange={set('duration')} /></div>
              <div><label>Image URL (optional)</label><input placeholder="https://..." value={form.image} onChange={set('image')} /></div>
              <div className="span2"><label>Description</label><textarea rows="2" required maxLength={500} value={form.description} onChange={set('description')} /></div>
              <div className="span2"><label>Service Details (one per line)</label><textarea rows="3" value={form.detailsText} onChange={set('detailsText')} /></div>
            </div>
            <label className="check" style={{ margin: '12px 0' }}><input type="checkbox" checked={form.isActive} onChange={set('isActive')} /> Visible to customers</label>
            <button className="btn btn-primary">{editId ? 'Save Changes' : 'Create Service'}</button>
          </form>
        </div>
      )}
    </>
  );
}