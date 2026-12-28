import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Paintbrush, Home, Armchair, LayoutGrid, Calculator, Info, Sparkles, ShieldCheck, Clock, Check } from 'lucide-react';
import api, { errMsg } from '../services/api';

const tabs = [
  { id: 'walls', label: 'Walls & Rooms Painting', icon: Paintbrush },
  { id: 'fullhome', label: 'Full Home Painting', icon: Home },
  { id: 'polish', label: 'Wood & Furniture Polish', icon: Armchair },
  { id: 'tiles', label: 'Tile Grout & Sealant', icon: LayoutGrid },
];
const rupee = (n) => `₹${Number(n).toLocaleString('en-IN')}`;
const photos = {
  paint: {
    economy: 'https://images.openai.com/static-rsc-4/eC3oWoT6OCD6-w1jILaSMPnqx091nzvrpBAqIaP_w3D0LriJuYPgUGXeJBZm0zSkGwJUaUB7AFvxB76nKDHClZN13X8Y7VD6CBxaPAlgyGGWVnyuusDc5hoGHtD4SAGshz_SyQRiQ28LCAm822l1quWfrionbeQM_hefM1RMbURSbM0o9XqKDFVKd124euMi?purpose=fullsize',
    premium: 'https://images.openai.com/static-rsc-4/1yWLwYzfZml8rGHXe0k6gxtsZUa_2-q2GAYY-J7roeJD8bDgpv3JrzzsD-nzShwTwZgtUqcwPMQFapn-pOwrryQhKlEgJI6Ao6A9qSqqDYJvvoMf07f9DJQ4QGQUD83YkhMGYgm_Kfwijy-eUnNJkBGzC3IjZaOMnWA7DySU-0TGPZLr0v9h9aPh_80VatD9?purpose=fullsize',
    luxury: 'https://images.openai.com/static-rsc-4/Da3Zljt9Sp1nIs443N5rJJDg5uM0oR0zolaqcuDIRvxPz9Wo5Orp3FFrwvBvw5f0Wa29i2PJ745uJSP0Yy_8zMZOcYDImzoo-WCwmU1U7HcRhFtgRVNvA-jneYmHzX7rAKStQkCZ_Yw5P7L8AivdXeFoY2priOPKhepvYnVNQU9JdFRGRFvoXAuieY_jw-5O?purpose=fullsize',
  },
  estimate: {
    tiles: 'https://images.unsplash.com/photo-1620626011761-996317b8d101?auto=format&fit=crop&w=900&h=560&q=88',
    furniture: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=900&h=560&q=88',
  },
  damage: {
    none: 'https://images.unsplash.com/photo-1794465372547-b04118ad633d?auto=format&fit=crop&w=720&q=80',
    cracks: 'https://images.unsplash.com/photo-1694415847950-973e7dcca94d?auto=format&fit=crop&w=720&q=80',
    seepage: 'https://images.unsplash.com/photo-1528459010029-4d4cb68b11e3?auto=format&fit=crop&w=720&q=80',
    severe: 'https://images.unsplash.com/photo-1637847522219-ef24dd4445fe?auto=format&fit=crop&w=720&q=80',
  },
  cabinet: 'https://images.openai.com/static-rsc-4/0apX5wW4vMl9SaVla1KscHGXERnVoI1BiFKVvvn9VXnThnozdwfmRtWJwNR6R6BQuJUOhXE_VY3q_syUEgN_HpIs6R2Qe09s-8zVuchj5dB9Aj_NbGTxGT3cho8Z-PIv4KR8wazdxK6ppM5USAABp5T4qlTG4EjprnbyXXxcH94h3JwHFWm29zdBdDtJ9gQ_?purpose=fullsize',
  balcony: 'https://images.openai.com/static-rsc-4/aQpz93fmG1iBHkWaRPpAx-BmeYgLqspG6E4ZuMP3HfVAbpMp_34x7tHc6v6rDCHB0-dO6NoupecivOr3_QCHYGIjGTf6vIid0yT1imdt-irMq02FCz5puv8SLA6iAIvjcX7_YWbvuLJ3THJF7a9V8vcNWNI_4L6bkrRpDgEq_QjtoWMM0O_ghbFF8KPsqxdq?purpose=fullsize',
  door: 'https://images.openai.com/static-rsc-4/ke9DNOX4kXV1cib2W86lO8mMkEjWbOcVh110Y6sGvm7juFFCicaN5ZHiiYT3Zc-bp9V9MtTu1aQ8HlDkQ7eib6SksoLpqT9ksgaY18SRSxc1WkPoXofQF9hd6QCGLIzUa3p6bZKOMqW9GGtz5FRgxT6WXTXLhZQjiW3wcAwMgG-eyCm3vKNjn9iPRuhGwSPd?purpose=fullsize',
  bed: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&h=560&q=88',
  table: 'https://images.openai.com/static-rsc-4/i8PXUrPrnNYPS6hTFolze3O4JYRx5SsHRCbid39nQQtLuZ59NlhBGcA1RWStkUWNbzu2JvJnQrXwd2RWgS8wzkVAeUeQ2xa5jj2tcRbRH5vZ4tGX3Z9YWyrql8YErcJm6M11fUn_vJKQLE4wSQ0qDQpVkLITWMidTid90RWOGGpPLJfBrdbehLia5HL3ZWCm?purpose=fullsize',
  chair: 'https://images.openai.com/static-rsc-4/Y94Yh4PvZTnGaZJMWLqa5-gv_mksGCCPCfOKL5fZSDx1kvFq3u66_e9uNcF-g5kH7MvRfy6I_TIZc4Hm3Dfz0EJhIeFSriShCSiUuI4rnmlfgpgjGo2ydLBUN8Kqk0a0gLuLryOYgghBY5BJP7coWRE0giSTws8-6gQ8PQ6tGA47VTlf1qmIEn0jTA4e-M43?purpose=fullsize',
  sofa: 'https://images.openai.com/static-rsc-4/juwTCDwaafmaa2OdrfmbrdYt4Bg4eM6Y9Nb2Pc912N8BK6R_GSSXgi2nMWg-oJqAGRNVxNkaGAVD3WWy9JRDICjLPeheYxZ_VQCqpiBvR_pq_cNRLY6zdZ9oY4rOiBlw7tGwnkS1sxqmV5D5G86R7w4CBYMpQL8maZQ4QQU6ldRWMROwL79fVfZmL-Tg-9dE?purpose=fullsize',
  shelves: 'https://images.unsplash.com/photo-1594620302200-9a762244a156?auto=format&fit=crop&w=900&h=560&q=88',
};
const photoAlt = {
  paint: {
    economy: 'Paint bucket and brushes for an economical wall-painting option',
    premium: 'Paint roller applying a fresh premium coat to a wall',
    luxury: 'Finished luxury interior with a refined wall finish',
  },
  damage: {
    none: 'Clean, undamaged white wall',
    cracks: 'Visible crack across a white wall',
    seepage: 'Brown water stain on an interior wall',
    severe: 'Severe peeling paint and water damage on a ceiling',
  },
  door: 'Wooden interior doors',
  cabinet: 'Modern wooden kitchen cabinet',
  balcony: 'Sunlit balcony with a railing',
  bed: 'Polished wooden bed',
  table: 'Polished wooden dining or coffee table',
  chair: 'Polished wooden chair',
  sofa: 'Wooden sofa frame',
  shelves: 'Polished shelves and wooden partitions',
};

function ItemImage({ item, tone }) {
  const [failed, setFailed] = useState(false);
  const src = item === 'paint' || item === 'damage' ? photos[item][tone] : photos[item];
  const alt = item === 'paint' || item === 'damage' ? photoAlt[item][tone] : photoAlt[item];
  if (!src || failed) return <ItemArtwork item={item} tone={tone} />;
  return <img src={src} alt={alt} loading="lazy" decoding="async" onError={() => setFailed(true)} />;
}

function ItemArtwork({ item, tone }) {
  if (item === 'paint') {
    const paintColors = { economy: '#94a3b8', premium: '#0f9f8f', luxury: '#c0842d' };
    const color = paintColors[tone] || '#0f766e';
    return (
      <svg viewBox="0 0 180 130" role="img" aria-label={`${tone} paint and roller illustration`}>
        <rect width="180" height="130" rx="14" fill="#eef5f2" />
        <path d="M0 103h180v27H0z" fill="#dce8e2" />
        <rect x="17" y="16" width="93" height="76" rx="5" fill="#fff" />
        <path d="M27 27h73v54H27z" fill={color} opacity=".2" />
        <path d="M27 81h73" stroke={color} strokeWidth="4" strokeLinecap="round" />
        <path d="M119 31h37v35h-37z" fill={color} />
        <path d="M116 31h43v-7h-43z" fill="#e2e8f0" />
        <path d="M137 66v19h-20" fill="none" stroke="#64748b" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M117 84v12" stroke="#a16207" strokeWidth="7" strokeLinecap="round" />
        <path d="M34 99h37" stroke={color} strokeWidth="5" strokeLinecap="round" />
      </svg>
    );
  }

  if (item === 'balcony' || item === 'grill') {
    return (
      <svg viewBox="0 0 180 130" role="img" aria-label="Illustration of a balcony with a painted safety grill">
        <rect width="180" height="130" rx="14" fill="#dff2f0" />
        <path d="M0 0h180v17H0z" fill="#c6ddd9" />
        <rect x="18" y="18" width="73" height="74" rx="4" fill="#f7faf8" />
        <path d="M25 25h59v67H25z" fill="#b9d8d5" />
        <path d="M54 25v67M25 58h59" stroke="#edf8f6" strokeWidth="4" />
        <path d="M0 100h180v30H0z" fill="#d1c1a8" />
        <path d="M15 97h150" stroke="#a66c43" strokeWidth="5" strokeLinecap="round" />
        <path d="M22 97V58m22 39V58m22 39V58m22 39V58m22 39V58m22 39V58m22 39V58" stroke="#718b83" strokeWidth="3" />
        <path d="M15 69h150" stroke="#718b83" strokeWidth="3" />
        <path d="M138 93c-2-18 2-31 13-38 9 10 11 22 7 38" fill="#7baa72" />
        <path d="M143 93c2-13-1-24-7-31m14 31c0-13 4-23 11-29" stroke="#f0f7ed" strokeWidth="2" fill="none" />
        <path d="M134 94h30v10h-30z" fill="#b86f4d" />
      </svg>
    );
  }

  if (item === 'damage') {
    return (
      <svg viewBox="0 0 180 130" role="img" aria-label={`${tone} wall condition illustration`}>
        <rect width="180" height="130" rx="14" fill="#eee9df" />
        <path d="M0 0h180v130H0z" fill="#f7f5f0" />
        {tone === 'none' && <path d="M22 18h136v94H22z" fill="#fff" stroke="#e2ded6" strokeWidth="2" />}
        {tone === 'cracks' && <path d="m93 12-10 22 13 12-18 17 10 14-13 25 15 16" fill="none" stroke="#77766f" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />}
        {tone === 'seepage' && <path d="M54 32c15-17 42-11 53 4 22 2 32 22 20 39 5 18-12 30-28 25-16 12-39 4-42-12-19-9-20-41-3-56z" fill="#aa8d67" opacity=".62" />}
        {tone === 'severe' && (
          <>
            <path d="M26 16h130v30c-19 4-25 16-43 14-18-2-26 13-45 8-16-5-26 8-42 5z" fill="#b9a98e" />
            <path d="m75 24-9 19 14 9-16 17m53-42-9 18 12 9-11 18" fill="none" stroke="#746c61" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M34 93c16-8 26-4 40 4m28-3c13-8 23-5 43 2" fill="none" stroke="#a57e59" strokeWidth="5" strokeLinecap="round" opacity=".65" />
          </>
        )}
      </svg>
    );
  }

  if (item === 'door') {
    return (
      <svg viewBox="0 0 180 130" role="img" aria-label="Illustration of a polished wooden door">
        <rect width="180" height="130" rx="14" fill="#f3eadc" />
        <path d="M0 105h180v25H0z" fill="#dfc9aa" />
        <path d="M39 13h102v96H39z" fill="#c38a53" />
        <path d="M48 20h84v89H48z" fill="#9b6039" />
        <path d="M57 29h66v30H57zM57 66h66v34H57z" fill="#b87948" stroke="#d7a16b" strokeWidth="3" />
        <circle cx="113" cy="65" r="3.5" fill="#f6d58a" />
        <path d="M25 109h130" stroke="#b48b62" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }

  if (item === 'cabinet') {
    return (
      <svg viewBox="0 0 180 130" role="img" aria-label="Illustration of a refreshed wooden cabinet">
        <rect width="180" height="130" rx="14" fill="#eaf1ed" />
        <path d="M0 107h180v23H0z" fill="#d1dfd7" />
        <path d="M35 32h110v73H35z" fill="#a96f46" />
        <path d="M42 39h47v59H42zM91 39h47v59H91z" fill="#c58a5d" stroke="#875635" strokeWidth="2" />
        <path d="M48 46h35v20H48zM97 46h35v20H97z" fill="#d9aa7b" opacity=".8" />
        <path d="M48 72h35v20H48zM97 72h35v20H97z" fill="#d9aa7b" opacity=".8" />
        <circle cx="79" cy="70" r="2.5" fill="#f7e0b0" />
        <circle cx="101" cy="70" r="2.5" fill="#f7e0b0" />
        <path d="M44 105v8m92-8v8" stroke="#765039" strokeWidth="5" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 180 130" role="img" aria-label={`${item} polishing illustration`}>
      <rect width="180" height="130" rx="14" fill="#f0eeea" />
      <path d="M0 106h180v24H0z" fill="#ddd7cc" />
      <Armchair x="54" y="27" size={72} strokeWidth={1.4} color="#a96f46" />
      <path d="M36 106h108" stroke="#b7a58d" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/* ---------- small UI helpers ---------- */
const Step = ({ n, title, children }) => (
  <div className="pc-step"><div className="pc-step-head"><span>{n}</span><h3>{title}</h3></div>{children}</div>
);
const Choice = ({ active, onClick, title, sub }) => (
  <button type="button" className={`pc-choice ${active ? 'active' : ''}`} onClick={onClick}>
    <b>{title}</b>{sub && <small>{sub}</small>}
  </button>
);
const Num = ({ label, value, onChange, min = 0, max, suffix }) => (
  <label className="pc-num"><span>{label}</span>
    <div><input type="number" min={min} max={max} value={value} onChange={(e) => onChange(e.target.value)} />{suffix && <em>{suffix}</em>}</div>
  </label>
);

function EstimateArtwork({ service, color, label, image }) {
  const [imageFailed, setImageFailed] = useState(false);
  const isPolish = service === 'polish';
  const isTiles = service === 'tiles';
  const iconTitle = isPolish ? 'Wood and furniture polish preview' : isTiles ? 'Tile grout and sealing preview' : 'Painting finish preview';

  return (
    <div className={`pc-estimate-art ${isPolish ? 'polish' : ''} ${isTiles ? 'tiles' : ''}`} style={{ '--preview-color': color }}>
      {image && !imageFailed ? (
        <img
          className="pc-estimate-photo"
          src={image}
          alt={iconTitle}
          loading="lazy"
          decoding="async"
          onError={() => setImageFailed(true)}
        />
      ) : (
      <svg viewBox="0 0 300 170" role="img" aria-label={`${iconTitle}: ${label}`}>
        <defs>
          <linearGradient id="estimateWall" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={color} stopOpacity=".92" />
            <stop offset="1" stopColor="#ffffff" stopOpacity=".72" />
          </linearGradient>
          <linearGradient id="estimateFloor" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#d9c8a8" />
            <stop offset="1" stopColor="#ad9774" />
          </linearGradient>
          <filter id="estimateShadow" x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="8" stdDeviation="7" floodColor="#153f38" floodOpacity=".16" />
          </filter>
        </defs>
        <rect width="300" height="170" rx="18" fill="#f4f8f6" />
        {isTiles ? (
          <>
            <rect x="18" y="20" width="264" height="130" rx="12" fill="#edf4f2" />
            {[0, 1, 2, 3, 4].map((x) => <line key={`tx${x}`} x1={18 + x * 66} y1="20" x2={18 + x * 66} y2="150" stroke="#aebfbb" strokeWidth="2" />)}
            {[0, 1, 2].map((y) => <line key={`ty${y}`} x1="18" y1={20 + y * 43} x2="282" y2={20 + y * 43} stroke="#aebfbb" strokeWidth="2" />)}
            <path d="M52 150C92 112 126 138 157 104S226 91 254 55" fill="none" stroke={color} strokeWidth="8" strokeLinecap="round" opacity=".9" />
            <circle cx="254" cy="55" r="7" fill="#fff" stroke={color} strokeWidth="4" />
          </>
        ) : isPolish ? (
          <>
            <rect x="18" y="18" width="264" height="132" rx="12" fill="#eee6da" />
            <path d="M18 132h264v18H18z" fill="#d9c9b0" />
            <g filter="url(#estimateShadow)">
              <rect x="58" y="48" width="184" height="95" rx="7" fill={color} />
              <rect x="72" y="62" width="72" height="34" rx="4" fill="#e6c79e" opacity=".72" />
              <rect x="156" y="62" width="72" height="34" rx="4" fill="#d8b184" opacity=".55" />
              <rect x="72" y="102" width="156" height="27" rx="4" fill="#9a603c" />
              <path d="M72 102h156" stroke="#f1d5ad" strokeWidth="3" opacity=".7" />
              <circle cx="128" cy="116" r="3" fill="#f8e7bd" />
              <circle cx="172" cy="116" r="3" fill="#f8e7bd" />
            </g>
            <path d="M42 143h216" stroke="#a38a69" strokeWidth="5" strokeLinecap="round" />
          </>
        ) : (
          <>
            <rect x="18" y="18" width="264" height="104" rx="12" fill="url(#estimateWall)" />
            <path d="M18 122h264v30H18z" fill="url(#estimateFloor)" />
            <g filter="url(#estimateShadow)">
              <rect x="38" y="36" width="54" height="68" rx="5" fill="#f8faf8" />
              <rect x="45" y="43" width="40" height="54" rx="3" fill="#a8c3bd" />
              <path d="M65 43v54M45 70h40" stroke="#f2f7f5" strokeWidth="3" />
              <path d="M118 116V78h112v38" fill="#fffdf7" stroke="#ded6c7" strokeWidth="3" />
              <rect x="128" y="86" width="92" height="30" rx="6" fill={color} opacity=".82" />
              <circle cx="142" cy="101" r="7" fill="#f6f1df" />
              <circle cx="206" cy="101" r="7" fill="#f6f1df" />
            </g>
            <path d="M253 120V70" stroke="#526a64" strokeWidth="4" />
            <path d="M239 70h28l-5-18h-18z" fill="#e3b96c" />
          </>
        )}
      </svg>
      )}
      <div className="pc-estimate-art-copy">
        <span><Sparkles size={12} /> Vela finish preview</span>
        <b>{label}</b>
      </div>
    </div>
  );
}

/* ---------- shared: paint quality + damage + add-ons ---------- */
function PaintBlock({ cfg, d, set, startNo }) {
  return (
    <>
      <Step n={startNo} title="Choose paint quality">
        <div className="pc-paint-grid">{cfg.paints.map((p) => (
          <button key={p.id} type="button" aria-pressed={d.paint === p.id} className={`pc-paint-choice ${d.paint === p.id ? 'active' : ''}`} onClick={() => set({ paint: p.id })}>
            <span className="pc-paint-art"><ItemImage item="paint" tone={p.id} /></span>
            <span className="pc-paint-copy"><b>{p.label}</b><strong>₹{p.rate}<small>/sq ft</small></strong></span>
            <small className="pc-paint-note">{p.note}</small>
          </button>
        ))}</div>
      </Step>
      {d.paint && (
        <Step n={startNo + 1} title="Any damage or seepage issue?">
          <div className="pc-damage-grid">{cfg.damage.map((x) => (
            <button key={x.id} type="button" aria-pressed={d.damage === x.id} className={`pc-damage-choice ${d.damage === x.id ? 'active' : ''}`} onClick={() => set({ damage: x.id })}>
              <span className="pc-damage-art"><ItemImage item="damage" tone={x.id} /></span>
              <span className="pc-damage-copy"><b>{x.label}</b><small>{x.perSqft ? `+₹${x.perSqft}/sq ft · ${x.note}` : 'No extra repair needed'}</small></span>
            </button>
          ))}</div>
        </Step>
      )}
      {d.paint && d.damage && (
        <Step n={startNo + 2} title="Add-ons (optional)">
          <div className="pc-addon-grid">{cfg.addons.map((a) => (
            <div key={a.id} className="pc-addon-card">
              <div className="pc-addon-art"><ItemImage item={a.id === 'grill' ? 'balcony' : a.id} /></div>
              <div className="pc-addon-copy"><b>{a.label}</b><span>₹{a.price} <small>{a.unit}</small></span></div>
              <Num label="Quantity" value={d.addons[a.id]} min={0} max={50} suffix="qty"
                onChange={(v) => set({ addons: { ...d.addons, [a.id]: v } })} />
            </div>
          ))}</div>
        </Step>
      )}
    </>
  );
}

/* ---------- 1. Walls & rooms ---------- */
function Walls({ cfg, d, set }) {
  const modes = [
    ['fewWalls', 'Few walls painting', '1 wall or 2 or more walls'],
    ['oneRoom', 'One room painting', 'Bedroom, living, kitchen...'],
    ['multiRooms', 'Two or more rooms', 'Select multiple rooms'],
    ['waterproof', 'Waterproof', 'Wall or terrace'],
  ];
  const setRoom = (id, patch) => set({ rooms: d.rooms.map((r) => (r.id === id ? { ...r, ...patch } : r)) });
  const pickOne = (r) => set({ room: { id: r.id, l: r.l, w: r.w, h: r.h, ceiling: d.room.ceiling } });
  return (
    <>
      <Step n={1} title="Select a service">
        <div className="pc-grid">{modes.map(([id, t, s]) => <Choice key={id} active={d.mode === id} onClick={() => set({ mode: id })} title={t} sub={s} />)}</div>
      </Step>

      {d.mode === 'fewWalls' && (
        <Step n={2} title="How many walls?">
          <div className="pc-grid two">
            <Choice active={d.count === 1} onClick={() => set({ count: 1 })} title="1 wall" />
            <Choice active={d.count > 1} onClick={() => set({ count: d.count > 1 ? d.count : 2 })} title="2 or more walls" />
          </div>
          {d.count && (
            <div className="pc-row">
              {d.count > 1 && <Num label="Number of walls" value={d.count} min={2} max={20} onChange={(v) => set({ count: Math.max(2, Number(v) || 2) })} />}
              <Num label="Wall width" value={d.width} min={1} max={100} suffix="ft" onChange={(v) => set({ width: v })} />
              <Num label="Wall height" value={d.height} min={6} max={20} suffix="ft" onChange={(v) => set({ height: v })} />
            </div>
          )}
        </Step>
      )}

      {d.mode === 'oneRoom' && (
        <Step n={2} title="Which room?">
          <div className="pc-grid three">{cfg.rooms.map((r) => <Choice key={r.id} active={d.room.id === r.id} onClick={() => pickOne(r)} title={r.label} sub={`${r.l}×${r.w}×${r.h} ft`} />)}</div>
          <div className="pc-row">
            <Num label="Length" value={d.room.l} suffix="ft" onChange={(v) => set({ room: { ...d.room, l: v } })} />
            <Num label="Width" value={d.room.w} suffix="ft" onChange={(v) => set({ room: { ...d.room, w: v } })} />
            <Num label="Height" value={d.room.h} suffix="ft" onChange={(v) => set({ room: { ...d.room, h: v } })} />
          </div>
          <label className="check"><input type="checkbox" checked={d.room.ceiling} onChange={(e) => set({ room: { ...d.room, ceiling: e.target.checked } })} /> Include ceiling</label>
        </Step>
      )}

      {d.mode === 'multiRooms' && (
        <Step n={2} title="Select rooms (2 or more)">
          <div className="pc-rooms">{d.rooms.map((r) => (
            <div key={r.id} className={`pc-room ${r.on ? 'on' : ''}`}>
              <label className="check"><input type="checkbox" checked={r.on} onChange={(e) => setRoom(r.id, { on: e.target.checked })} /> <b>{cfg.rooms.find((x) => x.id === r.id).label}</b></label>
              {r.on && (
                <div className="pc-row small">
                  <Num label="L" value={r.l} suffix="ft" onChange={(v) => setRoom(r.id, { l: v })} />
                  <Num label="W" value={r.w} suffix="ft" onChange={(v) => setRoom(r.id, { w: v })} />
                  <Num label="H" value={r.h} suffix="ft" onChange={(v) => setRoom(r.id, { h: v })} />
                  <label className="check"><input type="checkbox" checked={r.ceiling} onChange={(e) => setRoom(r.id, { ceiling: e.target.checked })} /> Ceiling</label>
                </div>
              )}
            </div>
          ))}</div>
        </Step>
      )}

      {d.mode === 'waterproof' ? (
        <Step n={2} title="Waterproofing details">
          <div className="pc-grid two">{cfg.waterproof.map((w) => <Choice key={w.id} active={d.wpType === w.id} onClick={() => set({ wpType: w.id })} title={w.label} sub={`₹${w.rate}/sq ft`} />)}</div>
          {d.wpType && <div className="pc-row"><Num label="Area to waterproof" value={d.wpArea} min={10} suffix="sq ft" onChange={(v) => set({ wpArea: v })} /></div>}
        </Step>
      ) : d.mode === 'fewWalls'
        ? (d.count && d.width && d.height ? <PaintBlock cfg={cfg} d={d} set={set} startNo={3} /> : null)
        : d.mode === 'oneRoom'
          ? (d.room.id && d.room.l && d.room.w && d.room.h ? <PaintBlock cfg={cfg} d={d} set={set} startNo={3} /> : null)
          : d.mode === 'multiRooms'
            ? (d.rooms.filter((r) => r.on).length >= 2 ? <PaintBlock cfg={cfg} d={d} set={set} startNo={3} /> : null)
            : null}
    </>
  );
}

/* ---------- 2. Full home ---------- */
function FullHome({ cfg, d, set }) {
  const ext = d.type === 'exterior';
  return (
    <>
      <Step n={1} title="Select a service">
        <div className="pc-grid">{cfg.fullHome.types.map((t) => <Choice key={t.id} active={d.type === t.id} onClick={() => set({ type: t.id })} title={t.label} sub={t.note} />)}</div>
      </Step>
      {d.type && (
        <Step n={2} title={ext ? 'Built-up area of your house' : 'Carpet area of your home'}>
          <div className="pc-chips">{cfg.fullHome.presets.map((p) => (
            <button type="button" key={p.label} className={`pc-chip ${Number(d.area) === p.area ? 'active' : ''}`} onClick={() => set({ area: p.area })}>{p.label} · {p.area} sq ft</button>
          ))}</div>
          <div className="pc-row"><Num label={ext ? 'Built-up area' : 'Carpet area'} value={d.area} min={200} suffix="sq ft" onChange={(v) => set({ area: v })} /></div>
        </Step>
      )}
      {d.type && d.area >= 200 && <PaintBlock cfg={cfg} d={d} set={set} startNo={3} />}
    </>
  );
}

/* ---------- 3. Wood & furniture polish ---------- */
function Polish({ cfg, d, set }) {
  const setItem = (id, patch) => set({ items: { ...d.items, [id]: { ...d.items[id], ...patch } } });
  const selectedReady = cfg.polish.items.some((it) => {
    const s = d.items[it.id];
    if (!s.on) return false;
    return it.areaBased ? Number(s.area) >= 1 : Number(s.qty) >= 1;
  });
  return (
    <>
      <Step n={1} title="Choose furniture or woodwork">
        <div className="pc-item-grid">{cfg.polish.items.map((it) => {
          const s = d.items[it.id];
          return (
            <div key={it.id} className={`pc-item-card ${s.on ? 'on' : ''}`}>
              <button type="button" className="pc-item-select" aria-pressed={s.on} onClick={() => setItem(it.id, { on: !s.on })}>
                <span className="pc-item-art"><ItemImage item={it.id} /></span>
                <span className="pc-item-copy"><b>{it.label}</b><small>{it.areaBased ? `₹${it.rate} ${it.unit}` : `₹${it.price} ${it.unit}`}</small></span>
                <span className="pc-item-check" aria-hidden="true">{s.on && <Check size={15} />}</span>
              </button>
              {s.on && (it.areaBased
                ? <div className="pc-item-controls"><Num label="Total area" value={s.area} min={1} suffix="sq ft" onChange={(v) => setItem(it.id, { area: v })} /></div>
                : <div className="pc-item-controls"><Num label={it.id === 'door' ? 'Number of doors' : 'Quantity'} value={s.qty} min={1} max={50} onChange={(v) => setItem(it.id, { qty: v })} /></div>)}
            </div>
          );
        })}</div>
      </Step>
      {selectedReady && (
        <Step n={2} title="Shade / colour change preference">
          <div className="pc-grid">{cfg.polish.shade.map((x) => <Choice key={x.id} active={d.shade === x.id} onClick={() => set({ shade: x.id })} title={x.label} sub={x.multiplier > 1 ? `+${Math.round((x.multiplier - 1) * 100)}%` : 'No extra charge'} />)}</div>
        </Step>
      )}
      {selectedReady && d.shade && (
        <Step n={3} title="Any damage?">
          <div className="pc-grid two">{cfg.polish.damage.map((x) => <Choice key={x.id} active={d.damage === x.id} onClick={() => set({ damage: x.id })} title={x.label} sub={x.multiplier > 1 ? `+${Math.round((x.multiplier - 1) * 100)}%` : 'No extra charge'} />)}</div>
        </Step>
      )}
    </>
  );
}

/* ---------- 4. Tile grout & sealant ---------- */
function Tiles({ cfg, d, set }) {
  const toggle = (id) => set({ sel: { ...d.sel, [id]: !d.sel[id] } });
  const hasSelection = (items) => items.some((it) => !!d.sel[it.id]);
  return (
    <>
      {cfg.tiles.groups.map((g, i) => {
        const enabled = i === 0 || hasSelection(cfg.tiles.groups[i - 1].items);
        if (!enabled) return null;
        return (
          <Step key={g.id} n={i + 1} title={g.label}>
            <div className="pc-grid">{g.items.map((it) => <Choice key={it.id} active={!!d.sel[it.id]} onClick={() => toggle(it.id)} title={it.label} sub={rupee(it.price)} />)}</div>
          </Step>
        );
      })}
      {hasSelection(cfg.tiles.groups[cfg.tiles.groups.length - 1].items) && (
        <Step n={4} title="Leak and gap sealing">
          <div className="pc-grid two"><Choice active={!!d.sel.leak} onClick={() => toggle('leak')} title={cfg.tiles.leak.label} sub={`₹${cfg.tiles.leak.rate} ${cfg.tiles.leak.unit}`} /></div>
          {d.sel.leak && <div className="pc-row"><Num label="Length to seal" value={d.leakFeet} min={1} suffix="running ft" onChange={(v) => set({ leakFeet: v })} /></div>}
        </Step>
      )}
    </>
  );
}

/* ---------- defaults + payload ---------- */
const initial = (cfg) => {
  const addons = Object.fromEntries(cfg.addons.map((a) => [a.id, 0]));
  return {
    walls: {
      mode: null, count: null, width: 12, height: 10, paint: null, damage: null, addons: { ...addons },
      room: { id: null, l: 12, w: 12, h: 10, ceiling: false },
      rooms: cfg.rooms.map((r) => ({ id: r.id, on: false, l: r.l, w: r.w, h: r.h, ceiling: false })),
      wpType: null, wpArea: 200,
    },
    fullhome: { type: null, area: null, paint: null, damage: null, addons: { ...addons } },
    polish: { items: Object.fromEntries(cfg.polish.items.map((i) => [i.id, { on: false, qty: 1, area: 20 }])), shade: null, damage: null },
    tiles: { sel: {}, leakFeet: 20 },
  };
};
const payload = (service, d) => {
  if (service === 'walls') {
    if (d.mode === 'waterproof') return { service, mode: d.mode, wpType: d.wpType, wpArea: d.wpArea };
    const base = { service, mode: d.mode, paint: d.paint, damage: d.damage, addons: d.addons };
    if (d.mode === 'fewWalls') return { ...base, count: d.count, width: d.width, height: d.height };
    if (d.mode === 'oneRoom') return { ...base, room: d.room };
    return { ...base, rooms: d.rooms.filter((r) => r.on) };
  }
  return { service, ...d };
};

/* ---------- page ---------- */
export default function PaintingConfigurator() {
  const navigate = useNavigate();
  const [cfg, setCfg] = useState(null);
  const [service, setService] = useState(null);
  const [data, setData] = useState(null);
  const [quote, setQuote] = useState(null);
  const [hint, setHint] = useState('');
  const [loadErr, setLoadErr] = useState('');

  useEffect(() => {
    api.get('/quote/config').then((r) => { setCfg(r.data.config); setData(initial(r.data.config)); }).catch((e) => setLoadErr(errMsg(e)));
  }, []);

  useEffect(() => {
    if (!cfg || !data || !service) {
      setQuote(null);
      setHint('');
      return;
    }
    const timeout = setTimeout(() => {
      api.post('/quote', payload(service, data[service]))
        .then((r) => {
          setQuote(r.data.quote);
          setHint('');
          sessionStorage.setItem('vc_quote_draft', JSON.stringify({
            service,
            selection: payload(service, data[service]),
            quote: r.data.quote,
          }));
        })
        .catch((e) => {
          setQuote(null);
          setHint(errMsg(e));
        });
    }, 300);
    return () => clearTimeout(timeout);
  }, [cfg, service, data]);

  const continueToBooking = () => {
    if (!service || !data?.[service] || !quote) return;
    sessionStorage.setItem('vc_quote_draft', JSON.stringify({
      service,
      selection: payload(service, data[service]),
      quote,
    }));
    navigate('/customer/book/painting');
  };

  if (loadErr) return <div className="alert error">{loadErr}. Backend run aagudha nu paarunga.</div>;
  if (!cfg || !data) return <p className="muted">Loading...</p>;

  const set = (patch) => setData({ ...data, [service]: { ...data[service], ...patch } });
  const d = service ? data[service] : null;
  const Form = service ? { walls: Walls, fullhome: FullHome, polish: Polish, tiles: Tiles }[service] : null;

  return (
    <>
      <section className="pc-hero">
        <div className="pc-hero-copy">
          <span className="pc-eyebrow"><Sparkles size={15} /> PAINTING & POLISHING</span>
          <h1>A fresh finish for every corner.</h1>
          <p>From a new coat of paint to beautifully polished doors and cabinets, plan your home refresh.</p>
          <div className="pc-hero-points">
            <span><ShieldCheck size={16} /> Trusted professionals</span>
            <span><Clock size={16} /> Clear, upfront estimates</span>
          </div>
        </div>
        <div className="pc-hero-art">
          <div className="pc-hero-product door">
            <ItemImage item="door" />
            <span>Door polish</span>
          </div>
          <div className="pc-hero-product cabinet">
            <ItemImage item="cabinet" />
            <span>Cabinet refresh</span>
          </div>
          <div className="pc-hero-stamp"><Sparkles size={17} /> Made for your home</div>
        </div>
      </section>
      <div className="pc-intro">
        <div><h2>What would you like to refresh?</h2><p className="muted">Choose a service to get started.</p></div>
        <span className="pc-step-note">01 <i /> Choose a service</span>
      </div>

      <div className="pc-tabs">{tabs.map(({ id, label, icon: Icon }) => (
        <button key={id} aria-pressed={service === id} className={`pc-tab ${service === id ? 'active' : ''}`} onClick={() => { setService(id); setQuote(null); setHint(''); }}><span className="pc-tab-icon"><Icon size={18} /></span><span>{label}</span></button>
      ))}</div>

      {!service ? (
        <div className="pc-service-placeholder">
          <span className="pc-service-placeholder-icon"><Paintbrush size={26} /></span>
          <h3>Choose a service to begin</h3>
          <p>Select one of the four options above. Its customization choices will appear here.</p>
        </div>
      ) : (
        <div className="pc-layout">
          <div className="pc-form"><Form cfg={cfg} d={d} set={set} /></div>
          <aside className="pc-summary card">
            <h3><Calculator size={18} /> Price Estimate</h3>
            {quote ? (
              <>
                {quote.areaSqft && (
                  <div className="pc-area">
                    <b>{quote.areaSqft} sq ft</b>
                    <span>{quote.areaNote}</span>
                  </div>
                )}
                <div className="pc-lines">
                  {quote.lines.map((line, index) => (
                    <div className="pc-line" key={index}>
                      <div><span>{line.label}</span>{line.detail && <small>{line.detail}</small>}</div>
                      <b>{rupee(line.amount)}</b>
                    </div>
                  ))}
                </div>
                <div className="pc-total-row"><span>Subtotal</span><b>{rupee(quote.subtotal)}</b></div>
                <div className="pc-total-row"><span>GST ({Math.round(quote.gstRate * 100)}%)</span><b>{rupee(quote.gst)}</b></div>
                <div className="pc-total-row grand"><span>Estimated Total</span><span>{rupee(quote.total)}</span></div>
                <p className="muted" style={{ fontSize: 12 }}><Info size={12} /> Final price is confirmed after the expert's site visit.</p>
                <button type="button" className="btn btn-primary btn-block" onClick={continueToBooking}>Continue to booking</button>
              </>
            ) : (
              <p className="muted">{hint || 'Select options to see your price.'}</p>
            )}
          </aside>
        </div>
      )}
    </>
  );
}