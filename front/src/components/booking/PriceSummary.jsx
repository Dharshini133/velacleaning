import { Calculator, Info, RefreshCw } from 'lucide-react';

export const formatINR = (amount) => `₹${Number(amount || 0).toLocaleString('en-IN')}`;

export default function PriceSummary({ estimate, loading, error, onRetry, serviceName }) {
  return (
    <aside className="card pc-summary bw-summary" aria-label="Price summary">
      <h3><Calculator size={18} /> Price Summary</h3>
      {serviceName && <p className="muted bw-summary-service">{serviceName}</p>}

      {loading && (
        <div className="bw-skeleton-group" aria-busy="true" aria-label="Calculating estimate">
          <div className="bw-skeleton bw-skel-line" />
          <div className="bw-skeleton bw-skel-line short" />
          <div className="bw-skeleton bw-skel-line" />
          <div className="bw-skeleton bw-skel-total" />
        </div>
      )}

      {!loading && error && (
        <div className="bw-summary-error">
          <div className="alert error">{error}</div>
          {onRetry && (
            <button type="button" className="btn btn-outline btn-sm" onClick={onRetry}>
              <RefreshCw size={14} /> Retry estimate
            </button>
          )}
        </div>
      )}

      {!loading && !error && estimate && (
        <>
          <div className="pc-lines">
            {estimate.lines?.length > 0 ? (
              estimate.lines.map((line, index) => (
                <div className="pc-line" key={`${line.label}-${index}`}>
                  <div>
                    <span>{line.label}</span>
                    {line.detail && <small>{line.detail}</small>}
                  </div>
                  <b>{formatINR(line.amount)}</b>
                </div>
              ))
            ) : (
              <div className="pc-line">
                <span>Base estimate</span>
                <b>{formatINR(estimate.base)}</b>
              </div>
            )}
          </div>

          <div className="pc-total-row">
            <span>Subtotal</span>
            <b>{formatINR(estimate.subtotal)}</b>
          </div>

          {estimate.discount > 0 && (
            <div className="pc-total-row bw-discount-row">
              <span>Discount{estimate.couponCode ? ` (${estimate.couponCode})` : ''}</span>
              <b>−{formatINR(estimate.discount)}</b>
            </div>
          )}

          <div className="pc-total-row">
            <span>GST ({Math.round((estimate.gstRate || 0.18) * 100)}%)</span>
            <b>{formatINR(estimate.gst)}</b>
          </div>

          <div className="pc-total-row grand">
            <span>Estimated Total</span>
            <span>{formatINR(estimate.total)}</span>
          </div>

          <p className="bw-estimate-note">
            <Info size={14} />
            <span>Estimate. Final price is confirmed after the site visit.</span>
          </p>
        </>
      )}
    </aside>
  );
}
