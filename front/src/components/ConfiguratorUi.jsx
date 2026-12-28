import { Calculator, Clock3 } from 'lucide-react';

export const rupee = (value) => `₹${Number(value).toLocaleString('en-IN')}`;

export function Step({ number, title, children }) {
  return (
    <div className="pc-step kc-step">
      <div className="pc-step-head"><span>{number}</span><h3>{title}</h3></div>
      {children}
    </div>
  );
}

export function Choice({ active, onClick, title, sub }) {
  return (
    <button type="button" className={`pc-choice ${active ? 'active' : ''}`} onClick={onClick}>
      <b>{title}</b>{sub && <small>{sub}</small>}
    </button>
  );
}

export function NumberInput({ label, value, min = 0, max, onChange, suffix }) {
  return (
    <label className="pc-num">
      <span>{label}</span>
      <div>
        <input type="number" min={min} max={max} value={value} onChange={(event) => onChange(event.target.value)} />
        {suffix && <em>{suffix}</em>}
      </div>
    </label>
  );
}

export function EstimateSummary({ estimate, loading, error }) {
  return (
    <aside className="pc-summary card">
      <h3><Calculator size={18} /> Price Estimate</h3>
      {loading && <p className="muted">Updating estimate...</p>}
      {error && <div className="alert error">{error}</div>}
      {!loading && estimate && (
        <>
          {estimate.areaSqft && (
            <div className="pc-area"><b>{estimate.areaSqft} sq ft</b><span>Estimated cleaning area</span></div>
          )}
          <div className="kc-service-summary">
            <span><Clock3 size={15} /> {estimate.estimatedTimeHours} hours</span>
            <span>{estimate.teamSize} {estimate.teamSize === 1 ? 'professional' : 'professionals'}</span>
          </div>
          <div className="pc-lines">
            {estimate.lines.map((line) => (
              <div className="pc-line" key={line.id}>
                <div><span>{line.label}</span>{line.detail && <small>{line.detail}</small>}</div>
                <b>{rupee(line.amount)}</b>
              </div>
            ))}
          </div>
          <div className="pc-total-row"><span>Subtotal</span><b>{rupee(estimate.subtotal)}</b></div>
          <div className="pc-total-row"><span>GST ({Math.round(estimate.gstRate * 100)}%)</span><b>{rupee(estimate.gst)}</b></div>
          <div className="pc-total-row grand"><span>Estimated Total</span><span>{rupee(estimate.total)}</span></div>
          <button className="btn btn-primary btn-block" disabled title="Booking is built in a later phase">Book this service</button>
        </>
      )}
      {!loading && !estimate && !error && <p className="muted">Complete the required options to see your price.</p>}
    </aside>
  );
}
