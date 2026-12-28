import { useEffect, useState } from 'react';
import { Tag, Copy } from 'lucide-react';
import api, { errMsg } from '../services/api';

export default function Offers() {
  const [list, setList] = useState([]);
  const [err, setErr] = useState('');
  const [copied, setCopied] = useState('');
  useEffect(() => { api.get('/coupons').then((r) => setList(r.data.coupons)).catch((e) => setErr(errMsg(e))); }, []);

  const copy = (code) => { navigator.clipboard?.writeText(code); setCopied(code); setTimeout(() => setCopied(''), 1500); };

  return (
    <>
      <h2>Offers and Discounts</h2>
      <p className="muted">Use these codes while booking (payment step).</p>
      {err && <div className="alert error">{err}</div>}
      <div className="grid-3" style={{ marginTop: 14 }}>
        {list.map((c) => (
          <div className="card offer-card" key={c._id}>
            <Tag size={26} color="#0f766e" />
            <h3>{c.discountType === 'percent' ? `${c.value}% OFF` : `₹${c.value} OFF`}</h3>
            <p className="muted">{c.description}</p>
            {c.minAmount > 0 && <p className="muted" style={{ fontSize: 13 }}>Min. booking ₹{c.minAmount}</p>}
            {c.discountType === 'percent' && c.maxDiscount > 0 && <p className="muted" style={{ fontSize: 13 }}>Up to ₹{c.maxDiscount}</p>}
            {c.expiresAt && <p className="muted" style={{ fontSize: 13 }}>Valid till {new Date(c.expiresAt).toLocaleDateString('en-IN')}</p>}
            <button className="code-btn" onClick={() => copy(c.code)}>{c.code} <Copy size={14} /> {copied === c.code && 'Copied!'}</button>
          </div>
        ))}
        {list.length === 0 && !err && <div className="card"><p className="muted">No offers available right now.</p></div>}
      </div>
    </>
  );
}