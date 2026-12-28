import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, X, Clock, CheckCircle2 } from 'lucide-react';
import api, { errMsg } from './services/api';
import ServiceCard, { ServiceBanner } from './components/ServiceCard';
import ServiceBookingForm from './components/ServiceBookingForm';

const titles = { cleaning: 'Cleaning Services', maintenance: 'Property Maintenance', all: 'Browse Services' };

export default function Services({ type = 'all' }) {
  const [services, setServices] = useState([]);
  const [subs, setSubs] = useState([]);
  const [sp] = useSearchParams();
  const [f, setF] = useState({ q: sp.get('q') || '', subCategory: sp.get('cat') || '', minPrice: '', maxPrice: '', sort: sp.get('sort') || 'name' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);
  const [bookingService, setBookingService] = useState(null);
  const autoOpened = useRef(false);

  // reset filters when page type or URL search (?q= / ?cat=) changes
  useEffect(() => {
    if (sp.get('book') !== '1') autoOpened.current = false;
    setF({ q: sp.get('q') || '', subCategory: sp.get('cat') || '', minPrice: '', maxPrice: '', sort: sp.get('sort') || 'name' });
    api.get('/services/subcategories', { params: type !== 'all' ? { type } : {} }).then((r) => setSubs(r.data.subCategories)).catch(() => {});
  }, [type, sp]);

  useEffect(() => {
    const t = setTimeout(() => {
      setLoading(true); setError('');
      const params = { ...f };
      Object.keys(params).forEach((k) => !params[k] && delete params[k]);
      if (type !== 'all') params.type = type;
      api.get('/services', { params })
        .then((r) => {
          setServices(r.data.services);
          if (sp.get('book') === '1' && !autoOpened.current && r.data.services.length > 0) {
            autoOpened.current = true;
            setBookingService(r.data.services[0]);
          }
        })
        .catch((e) => setError(errMsg(e)))
        .finally(() => setLoading(false));
    }, 300); // debounce typing
    return () => clearTimeout(t);
  }, [f, type]);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  return (
    <>
      <h2>{titles[type]}</h2>
      <p className="muted">{services.length} service{services.length !== 1 ? 's' : ''} found</p>

      <div className="card filters">
        <div className="search-box"><Search size={18} /><input placeholder="Search by service name..." value={f.q} onChange={set('q')} /></div>
        <select value={f.subCategory} onChange={set('subCategory')}>
          <option value="">All categories</option>
          {subs.map((s) => <option key={s}>{s}</option>)}
        </select>
        <input type="number" min="0" placeholder="Min ₹" value={f.minPrice} onChange={set('minPrice')} />
        <input type="number" min="0" placeholder="Max ₹" value={f.maxPrice} onChange={set('maxPrice')} />
        <select value={f.sort} onChange={set('sort')}>
          <option value="name">Sort: Category</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="popular">Most Popular</option>
        </select>
      </div>

      {error && <div className="alert error">{error}</div>}
      {loading ? <p className="muted">Loading services...</p> : services.length === 0 ? (
        <div className="card center"><p className="muted">No services match your search. Owner needs to run <code>npm run seed:services</code> or add services.</p></div>
      ) : (
        <div className="grid-3 svc-grid">{services.map((s) => <ServiceCard key={s._id} service={s} onView={setSelected} />)}</div>
      )}

      {selected && (
        <div className="modal-bg" onClick={() => setSelected(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-x" onClick={() => setSelected(null)}><X /></button>
            <ServiceBanner service={selected} height={170} />
            <span className="tag">{selected.subCategory}</span>
            <h2 style={{ margin: '8px 0' }}>{selected.name}</h2>
            <p>{selected.description}</p>
            <div className="svc-meta" style={{ margin: '10px 0' }}><Clock size={14} /> Estimated duration: {selected.duration}</div>
            {selected.details?.length > 0 && (
              <ul className="detail-list">{selected.details.map((d) => <li key={d}><CheckCircle2 size={16} /> {d}</li>)}</ul>
            )}
            <div className="price-row" style={{ marginTop: 16 }}>
              <span style={{ fontSize: 20 }}>From ₹{selected.startingPrice.toLocaleString('en-IN')}</span>
              <button className="btn btn-primary" onClick={() => { setBookingService(selected); setSelected(null); }}>Book Now</button>
            </div>
          </div>
        </div>
      )}
      {bookingService && <ServiceBookingForm service={bookingService} onClose={() => setBookingService(null)} />}
    </>
  );
}