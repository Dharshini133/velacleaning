import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Wrench, ShieldCheck, BadgeIndianRupee, Clock, Tag, ChevronRight } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { iconFor } from '../components/ServiceCard';

const categories = [
  { name: 'Home Cleaning', to: 'cleaning' }, { name: 'Kitchen Cleaning', to: 'cleaning', href: '/customer/kitchen' },
  { name: 'Bathroom Cleaning', to: 'cleaning', href: '/customer/bathroom' }, { name: 'Furniture Cleaning', to: 'cleaning' },
{ name: 'Painting and Upgrade', to: 'maintenance', href: '/customer/painting' },
  { name: 'Electrical Services', to: 'maintenance' }, { name: 'Carpentry Services', to: 'maintenance' },
  { name: 'Other Cleaning', to: 'cleaning' }, { name: 'Additional Maintenance', to: 'maintenance' },
];
const shortName = (n) => n.replace(' Services', '').replace(' Cleaning', '').replace('Painting and Upgrade', 'Painting').replace('Additional Maintenance', 'More repairs').replace('Other', 'Other cleaning');

export default function CustomerHome() {
  const { user } = useAuth();
  const [popular, setPopular] = useState([]);
  const [offers, setOffers] = useState([]);

  useEffect(() => {
    api.get('/services', { params: { sort: 'popular' } }).then((r) => setPopular(r.data.services.slice(0, 10))).catch(() => {});
    api.get('/coupons').then((r) => setOffers(r.data.coupons.slice(0, 3))).catch(() => {});
  }, []);

  return (
    <div className="uc-home">
      <section className="uc-hero">
        <div>
          <h1>Hi {user.fullName.split(' ')[0]}, what do you need today?</h1>
          <p>Trusted cleaning and home repair professionals at your doorstep.</p>
          <div className="uc-trust">
            <span><ShieldCheck size={16} /> Verified experts</span>
            <span><BadgeIndianRupee size={16} /> Transparent pricing</span>
            <span><Clock size={16} /> On-time service</span>
          </div>
        </div>
        <div className="uc-hero-cards">
          <Link to="/customer/cleaning" className="uc-big cleaning"><Sparkles size={30} /><b>Cleaning</b><span>Home, kitchen, bathroom</span></Link>
          <Link to="/customer/maintenance" className="uc-big maintenance"><Wrench size={30} /><b>Repairs</b><span>Plumbing, electrical, painting</span></Link>
        </div>
      </section>

      <section>
        <h2 className="uc-title">Explore categories</h2>
        <div className="uc-cat-grid">
          {categories.map(({ name, to, href }) => {
            const Icon = iconFor(name);
            return (
              <Link key={name} to={href || `/customer/${to}?cat=${encodeURIComponent(name)}`} className="uc-cat">
                <span className={`uc-cat-icon ${to}`}><Icon size={26} /></span>
                <span>{shortName(name)}</span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="uc-banners">
        <Link to="/customer/cleaning?cat=Home%20Cleaning" className="uc-banner b1">
          <div><small>DEEP CLEANING</small><h3>Fresh home, zero effort</h3><span>Full home cleaning from ₹1,999 <ChevronRight size={16} /></span></div>
          <Sparkles size={64} />
        </Link>
        <Link to="/customer/maintenance" className="uc-banner b2">
          <div><small>QUICK REPAIRS</small><h3>Fix it today</h3><span>Starting at just ₹199 <ChevronRight size={16} /></span></div>
          <Wrench size={64} />
        </Link>
      </section>

      {offers.length > 0 && (
        <section>
          <div className="uc-row-head"><h2 className="uc-title">Offers for you</h2><Link to="/customer/offers">See all</Link></div>
          <div className="uc-offers">
            {offers.map((c) => (
              <Link to="/customer/offers" key={c._id} className="uc-offer">
                <Tag size={20} />
                <div><b>{c.discountType === 'percent' ? `${c.value}% off` : `₹${c.value} off`}</b><span>Use code {c.code}</span></div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section>
        <div className="uc-row-head"><h2 className="uc-title">Most booked services</h2><Link to="/customer/services?sort=popular">See all</Link></div>
        <div className="uc-scroll">
          {popular.map((s) => {
            const Icon = iconFor(s.subCategory);
            return (
              <Link key={s._id} to={`/customer/services?q=${encodeURIComponent(s.name)}`} className="uc-svc">
                <div className={`uc-svc-img ${s.type}`}>{s.image ? <img src={s.image} alt={s.name} /> : <Icon size={36} />}</div>
                <b>{s.name}</b>
                <span className="muted">{s.duration}</span>
                <span className="uc-price">From ₹{s.startingPrice.toLocaleString('en-IN')}</span>
              </Link>
            );
          })}
          {popular.length === 0 && <p className="muted">Services will appear here. Owner needs to run <code>npm run seed:services</code>.</p>}
        </div>
      </section>
    </div>
  );
}