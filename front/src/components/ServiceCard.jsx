import { Home, UtensilsCrossed, ShowerHead, Sofa, Sparkles, Paintbrush, Wrench, Zap, Hammer, Settings, Clock } from 'lucide-react';

export const iconFor = (sub = '') => {
  const s = sub.toLowerCase();
  if (s.includes('home')) return Home;
  if (s.includes('kitchen')) return UtensilsCrossed;
  if (s.includes('bathroom')) return ShowerHead;
  if (s.includes('furniture')) return Sofa;
  if (s.includes('painting')) return Paintbrush;
  if (s.includes('plumbing')) return Wrench;
  if (s.includes('electrical')) return Zap;
  if (s.includes('carpentry')) return Hammer;
  if (s.includes('additional')) return Settings;
  return Sparkles;
};

export function ServiceBanner({ service, height = 130 }) {
  const Icon = iconFor(service.subCategory);
  if (service.image) return <img className="svc-img" style={{ height }} src={service.image} alt={service.name} onError={(e) => { e.currentTarget.style.display = 'none'; }} />;
  return (
    <div className={`svc-banner ${service.type}`} style={{ height }}>
      <Icon size={44} />
    </div>
  );
}

export default function ServiceCard({ service, onView }) {
  return (
    <div className="card svc-card">
      <ServiceBanner service={service} />
      <div className="svc-body">
        <span className="tag">{service.subCategory}</span>
        <h3>{service.name}</h3>
        <p>{service.description}</p>
        <div className="svc-meta"><Clock size={14} /> {service.duration}</div>
        <div className="price-row">
          <span>From ₹{service.startingPrice.toLocaleString('en-IN')}</span>
          <button className="btn btn-sm btn-primary" onClick={() => onView(service)}>View & Book</button>
        </div>
      </div>
    </div>
  );
}