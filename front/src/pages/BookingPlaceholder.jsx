import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, CalendarCheck, Sparkles } from 'lucide-react';
import './KitchenCleaning.css';

const formatINR = (amount) => `₹${Number(amount || 0).toLocaleString('en-IN')}`;

export default function BookingPlaceholder() {
  const location = useLocation();
  const saved = (() => {
    try {
      return JSON.parse(
        sessionStorage.getItem('vc_last_cart') ||
          sessionStorage.getItem('vc_kitchen_cart') ||
          'null'
      );
    } catch {
      return null;
    }
  })();
  const data = location.state || saved;
  const backTo = data?.backTo || '/kitchen';
  const backLabel = data?.backLabel || 'Back to Services';
  const returnTo = data?.returnTo || '/customer/services';

  return (
    <div className="bk-page">
      <div className="bk-card">
        <Link to={backTo} className="bk-back">
          <ArrowLeft size={16} /> {backLabel}
        </Link>
        <div className="kc-brand" style={{ marginBottom: 12 }}>
          <Sparkles size={20} /> Vela Cleaning
        </div>
        <h1 style={{ fontSize: 26, marginBottom: 6 }}>Booking Checkout (Placeholder)</h1>
        <p style={{ color: '#5b726e', fontSize: 14.5 }}>
          Slot selection, address confirmation, and payment integration will connect here.
        </p>

        {data?.items?.length ? (
          <>
            <div className="bk-list">
              {data.items.map((item) => (
                <div className="bk-row" key={item._id}>
                  <span>
                    <strong>{item.categoryLabel} — {item.name}</strong> × {item.quantity}
                  </span>
                  <strong>{formatINR(item.price * item.quantity)}</strong>
                </div>
              ))}
              {data.membershipApplied && (
                <div className="bk-row" style={{ color: '#0f766e' }}>
                  <span>Vela Membership (10% off)</span>
                  <strong>−{formatINR(data.discount)}</strong>
                </div>
              )}
              <div className="bk-row" style={{ fontSize: 18, borderBottom: 0 }}>
                <strong>Total Payable</strong>
                <strong style={{ color: '#0f766e' }}>{formatINR(data.total)}</strong>
              </div>
            </div>
            <Link to={`/login?returnTo=${encodeURIComponent(returnTo)}`} className="kc-proceed-btn">
              <CalendarCheck size={17} /> Sign in as Customer to Confirm Slot
            </Link>
          </>
        ) : (
          <div style={{ marginTop: 20 }}>
            <p style={{ color: '#5b726e', marginBottom: 14 }}>No services selected yet.</p>
            <Link to={backTo} className="kc-proceed-btn">
              Browse Services
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
