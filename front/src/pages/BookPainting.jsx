import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Paintbrush, Pencil, RefreshCw } from 'lucide-react';
import api, { errMsg } from '../services/api';
import Stepper from '../components/booking/Stepper';
import PriceSummary from '../components/booking/PriceSummary';

const WIZARD_STEPS = [
  'Your quote',
  'Date & time',
  'Address',
  'Site details',
  'Review & confirm',
];

const SERVICE_NAME_MAP = {
  walls: 'Wall Painting',
  fullhome: 'Full Home Painting',
  polish: 'Wood Polishing',
  tiles: 'Tile Grout and Sealant',
};

const SERVICE_LABELS = {
  walls: 'Walls & Rooms Painting',
  fullhome: 'Full Home Painting',
  polish: 'Wood & Furniture Polish',
  tiles: 'Tile Grout & Sealant',
};

const LABELS = {
  fewWalls: 'Few walls painting',
  oneRoom: 'One room painting',
  multiRooms: 'Two or more rooms',
  waterproof: 'Waterproof painting',
  interior: 'Interior painting',
  exterior: 'Exterior painting',
  economy: 'Economy',
  premium: 'Premium',
  luxury: 'Luxury',
  none: 'No wall damage',
  cracks: 'Minor cracks / putty',
  seepage: 'Damp / seepage prep',
  severe: 'Severe flaking / ceiling repair',
  terrace: 'Terrace waterproofing',
  wall: 'Exterior wall waterproofing',
};

function readDraft() {
  try {
    const raw = sessionStorage.getItem('vc_quote_draft');
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.service || !parsed?.selection) return null;
    return parsed;
  } catch {
    return null;
  }
}

function buildSelectionRows(serviceKey, selection = {}) {
  const rows = [
    { label: 'Selected category', value: SERVICE_LABELS[serviceKey] || serviceKey },
  ];

  if (serviceKey === 'walls') {
    if (selection.mode) rows.push({ label: 'Scope', value: LABELS[selection.mode] || selection.mode });
    if (selection.mode === 'fewWalls') {
      rows.push({ label: 'Wall count', value: `${selection.count || 1} wall(s)` });
      rows.push({ label: 'Dimensions', value: `${selection.width || 12} × ${selection.height || 10} ft each` });
    } else if (selection.mode === 'oneRoom' && selection.room) {
      rows.push({
        label: 'Room dimensions',
        value: `${selection.room.l} × ${selection.room.w} × ${selection.room.h} ft${selection.room.ceiling ? ' (with ceiling)' : ''}`,
      });
    } else if (selection.mode === 'multiRooms' && Array.isArray(selection.rooms)) {
      rows.push({ label: 'Rooms selected', value: `${selection.rooms.length} room(s)` });
    } else if (selection.mode === 'waterproof') {
      if (selection.wpType) rows.push({ label: 'Waterproofing type', value: LABELS[selection.wpType] || selection.wpType });
      if (selection.wpArea) rows.push({ label: 'Area', value: `${selection.wpArea} sq ft` });
    }
  } else if (serviceKey === 'fullhome') {
    if (selection.type) rows.push({ label: 'Painting type', value: LABELS[selection.type] || selection.type });
    if (selection.area) rows.push({ label: 'Home area', value: `${selection.area} sq ft` });
  } else if (serviceKey === 'polish') {
    const activeItems = Object.entries(selection.items || {}).filter(([, v]) => v?.on);
    if (activeItems.length > 0) {
      rows.push({ label: 'Wood items', value: `${activeItems.length} item type(s) selected` });
    }
    if (selection.shade) rows.push({ label: 'Finish / shade', value: selection.shade });
  } else if (serviceKey === 'tiles') {
    const activeTiles = Object.entries(selection.sel || {}).filter(([, v]) => Number(v) > 0);
    if (activeTiles.length > 0) {
      rows.push({ label: 'Tile / grout areas', value: `${activeTiles.length} area(s) selected` });
    }
  }

  if (selection.paint) rows.push({ label: 'Paint quality', value: LABELS[selection.paint] || selection.paint });
  if (selection.damage) rows.push({ label: 'Surface condition', value: LABELS[selection.damage] || selection.damage });

  const addons = Object.entries(selection.addons || {}).filter(([, qty]) => Number(qty) > 0);
  if (addons.length > 0) {
    rows.push({
      label: 'Add-ons',
      value: addons.map(([id, qty]) => `${id} × ${qty}`).join(', '),
    });
  }

  return rows;
}

export default function BookPainting() {
  const navigate = useNavigate();
  const [draft] = useState(() => readDraft());

  const [step, setStep] = useState(1);
  const [matchedService, setMatchedService] = useState(null);
  const [usedFallback, setUsedFallback] = useState(false);
  const [estimate, setEstimate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!draft) {
      navigate('/customer/painting', { replace: true });
    }
  }, [draft, navigate]);

  const loadQuoteFromServer = useCallback(async () => {
    if (!draft) return;
    setLoading(true);
    setError('');
    try {
      const { data: svcRes } = await api.get('/services', { params: { type: 'maintenance' } });
      const services = svcRes.services || [];
      const expectedName = SERVICE_NAME_MAP[draft.service];

      let resolved = services.find((item) => item.name === expectedName);
      let fallbackUsed = false;

      if (!resolved) {
        resolved = services.find((item) => item.subCategory === 'Painting and Upgrade');
        fallbackUsed = Boolean(resolved);
      }

      if (!resolved) {
        throw new Error('No Painting & Upgrade service is available right now.');
      }

      setMatchedService(resolved);
      setUsedFallback(fallbackUsed);

      const { data: estRes } = await api.post('/bookings/estimate', {
        serviceId: resolved._id,
        property: {},
        selection: draft.selection,
      });
      setEstimate(estRes.estimate);
    } catch (e) {
      if (e?.response?.status === 401) {
        navigate('/login?returnTo=%2Fcustomer%2Fbook%2Fpainting', { replace: true });
        return;
      }
      setError(errMsg(e));
    } finally {
      setLoading(false);
    }
  }, [draft, navigate]);

  useEffect(() => {
    loadQuoteFromServer();
  }, [loadQuoteFromServer]);

  const selectionRows = useMemo(
    () => (draft ? buildSelectionRows(draft.service, draft.selection) : []),
    [draft]
  );

  if (!draft) return null;

  return (
    <div className="bw-page">
      <div className="bw-header">
        <div>
          <Link to="/customer/painting" className="back-link" style={{ marginBottom: 8 }}>
            <ArrowLeft size={16} /> Back to Painting Configurator
          </Link>
          <h1>Book Painting &amp; Upgrade</h1>
          <p className="muted">Complete the 5 steps below to schedule your site visit and service.</p>
        </div>
      </div>

      <Stepper
        steps={WIZARD_STEPS}
        currentStep={step}
        completedUpTo={step > 1 ? step - 1 : 0}
        onStepClick={(target) => setStep(target)}
      />

      <div className="bw-grid">
        <div className="bw-main">
          {step === 1 && (
            <section className="card bw-card" aria-labelledby="bw-step1-title">
              <div className="bw-card-head">
                <div>
                  <span className="tag"><Paintbrush size={13} /> Step 1 of 5</span>
                  <h2 id="bw-step1-title">Your quote</h2>
                </div>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => navigate('/customer/painting')}
                >
                  <Pencil size={14} /> Edit options
                </button>
              </div>

              {usedFallback && matchedService && (
                <div className="alert ok">
                  Using &ldquo;{matchedService.name}&rdquo; for your Painting &amp; Upgrade quote.
                </div>
              )}

              {error && (
                <div className="bw-error-box">
                  <div className="alert error">{error}</div>
                  <button type="button" className="btn btn-outline btn-sm" onClick={loadQuoteFromServer}>
                    <RefreshCw size={14} /> Retry
                  </button>
                </div>
              )}

              {loading ? (
                <div className="bw-skeleton-group" aria-busy="true">
                  <div className="bw-skeleton bw-skel-line" />
                  <div className="bw-skeleton bw-skel-line" />
                  <div className="bw-skeleton bw-skel-line short" />
                </div>
              ) : (
                <>
                  <dl className="bw-summary-list">
                    {selectionRows.map((row) => (
                      <div className="bw-summary-row" key={row.label}>
                        <dt>{row.label}</dt>
                        <dd>{row.value}</dd>
                      </div>
                    ))}
                  </dl>

                  {estimate?.areaSqft && (
                    <p className="muted" style={{ marginTop: 10 }}>
                      Estimated coverage: <b>{estimate.areaSqft} sq ft</b>
                    </p>
                  )}
                </>
              )}

              <div className="bw-actions">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => navigate('/customer/painting')}
                >
                  Edit options
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={loading || !!error || !estimate}
                  onClick={() => setStep(2)}
                >
                  Continue to date &amp; time <ArrowRight size={16} />
                </button>
              </div>
            </section>
          )}

          {step > 1 && (
            <section className="card bw-card">
              <h2>Step {step}: {WIZARD_STEPS[step - 1]}</h2>
              <p className="muted" style={{ margin: '10px 0 18px' }}>
                This step will be implemented next (Steps 2 &amp; 3).
              </p>
              <button type="button" className="btn btn-outline" onClick={() => setStep(1)}>
                <ArrowLeft size={16} /> Back to quote
              </button>
            </section>
          )}
        </div>

        <PriceSummary
          estimate={estimate}
          loading={loading}
          error={error}
          onRetry={loadQuoteFromServer}
          serviceName={matchedService?.name}
        />
      </div>
    </div>
  );
}
