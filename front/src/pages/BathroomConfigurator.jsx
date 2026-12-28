import { useEffect, useState } from 'react';
import {
  Bath, Check, Droplets, ShowerHead, Sparkles, SquareStack,
  Waves
} from 'lucide-react';
import api, { errMsg } from '../services/api';
import { Choice, EstimateSummary, NumberInput, rupee, Step } from '../components/ConfiguratorUi';

const tabs = [
  { id: 'deep', label: 'Bathroom Deep Cleaning', icon: Sparkles },
  { id: 'toilet', label: 'Toilet Cleaning', icon: Bath },
  { id: 'tile', label: 'Tile Cleaning', icon: SquareStack },
  { id: 'shower', label: 'Shower Cleaning', icon: ShowerHead },
  { id: 'basin', label: 'Wash Basin Cleaning', icon: Waves },
  { id: 'sanitization', label: 'Bathroom Sanitization', icon: Droplets },
];

const initialSelection = (service) => ({
  deep: { service: 'deep', quantity: 1, size: null, bathroomType: null, condition: null, inclusions: {}, addons: {} },
  toilet: { service: 'toilet', toiletType: null, quantity: 1, condition: null, descaling: false, addons: {} },
  tile: { service: 'tile', tileType: null, floorAreaSqft: null, wallAreaSqft: null, groutCleaning: false, addons: {} },
  shower: { service: 'shower', showerType: null, quantity: 1, hardWaterRemoval: false, addons: {} },
  basin: { service: 'basin', basinType: null, quantity: 1, tapDrainCleaning: false, addons: {} },
  sanitization: { service: 'sanitization', bathroomCount: 1, method: null, antiBacterialAndFungal: false, deepCleanCombo: false, addons: {} },
}[service]);

function AddonGrid({ config, value, onToggle }) {
  return (
    <div className="kc-addon-grid">
      {config.addons.map((addon) => (
        <button
          type="button"
          key={addon.id}
          className={`kc-addon ${value.addons[addon.id] ? 'active' : ''}`}
          aria-pressed={!!value.addons[addon.id]}
          onClick={() => onToggle(addon)}
        >
          <span className="kc-addon-icon"><Sparkles size={20} /></span>
          <b>{addon.label}</b>
          <small>{rupee(addon.price)}</small>
          <span className="kc-addon-check">{value.addons[addon.id] && <Check size={14} />}</span>
        </button>
      ))}
    </div>
  );
}

function DeepCleaning({ config, value, setValue }) {
  const toggle = (id) => setValue({ inclusions: { ...value.inclusions, [id]: !value.inclusions[id] } });
  return (
    <>
      <Step number={1} title="Number and size of bathrooms">
        <div className="pc-row">
          <NumberInput label="Bathrooms" value={value.quantity} min={1} max={6} onChange={(quantity) => setValue({ quantity })} />
        </div>
        <div className="pc-grid three" style={{ marginTop: 12 }}>
          {config.deep.sizes.map((item) => (
            <Choice key={item.id} active={value.size === item.id} onClick={() => setValue({ size: item.id })} title={item.label} sub={`${item.areaSqft} sq ft · from ${rupee(item.basePrice)}`} />
          ))}
        </div>
      </Step>
      {value.size && (
        <Step number={2} title="Bathroom type">
          <div className="pc-grid two">
            {config.deep.types.map((item) => (
              <Choice key={item.id} active={value.bathroomType === item.id} onClick={() => setValue({ bathroomType: item.id })} title={item.label} />
            ))}
          </div>
        </Step>
      )}
      {value.bathroomType && (
        <Step number={3} title="What should we clean?">
          <div className="kc-check-grid">
            {config.deep.inclusions.map((item) => (
              <button type="button" key={item.id} className={`kc-check-card ${value.inclusions[item.id] ? 'active' : ''}`} aria-pressed={!!value.inclusions[item.id]} onClick={() => toggle(item.id)}>
                <span className="kc-check-icon">{value.inclusions[item.id] && <Check size={14} />}</span>
                <b>{item.label}</b>
                <small>{rupee(item.price)}</small>
              </button>
            ))}
          </div>
        </Step>
      )}
      {value.bathroomType && (
        <Step number={4} title="Stain and fungus condition">
          <div className="pc-grid three">
            {config.deep.conditions.map((item) => (
              <Choice key={item.id} active={value.condition === item.id} onClick={() => setValue({ condition: item.id })} title={item.label} sub={item.multiplier > 1 ? `+${Math.round((item.multiplier - 1) * 100)}%` : 'Standard'} />
            ))}
          </div>
        </Step>
      )}
    </>
  );
}

function ToiletCleaning({ config, value, setValue }) {
  return (
    <>
      <Step number={1} title="Toilet type">
        <div className="pc-grid two">
          {config.toilet.types.map((item) => (
            <Choice key={item.id} active={value.toiletType === item.id} onClick={() => setValue({ toiletType: item.id })} title={item.label} sub={rupee(item.price)} />
          ))}
        </div>
      </Step>
      {value.toiletType && (
        <Step number={2} title="Quantity and condition">
          <div className="pc-row">
            <NumberInput label="Number of toilets" value={value.quantity} min={1} max={20} onChange={(quantity) => setValue({ quantity })} />
          </div>
          <div className="pc-grid two" style={{ marginTop: 12 }}>
            {config.toilet.conditions.map((item) => (
              <Choice key={item.id} active={value.condition === item.id} onClick={() => setValue({ condition: item.id })} title={item.label} sub={item.multiplier > 1 ? `+${Math.round((item.multiplier - 1) * 100)}%` : 'Standard'} />
            ))}
          </div>
        </Step>
      )}
      {value.condition && (
        <Step number={3} title="Descaling">
          <label className="kc-toggle">
            <input type="checkbox" checked={value.descaling} onChange={(event) => setValue({ descaling: event.target.checked })} />
            <span><b>Add toilet descaling</b><small>{rupee(config.toilet.descalingPrice)} per toilet</small></span>
          </label>
        </Step>
      )}
    </>
  );
}

function TileCleaning({ config, value, setValue }) {
  return (
    <>
      <Step number={1} title="Tile area">
        <div className="pc-row">
          <NumberInput label="Floor area" value={value.floorAreaSqft ?? ''} min={0} max={5000} suffix="sq ft" onChange={(floorAreaSqft) => setValue({ floorAreaSqft: floorAreaSqft === '' ? null : floorAreaSqft })} />
          <NumberInput label="Wall area" value={value.wallAreaSqft ?? ''} min={0} max={5000} suffix="sq ft" onChange={(wallAreaSqft) => setValue({ wallAreaSqft: wallAreaSqft === '' ? null : wallAreaSqft })} />
        </div>
      </Step>
      {Number(value.floorAreaSqft) + Number(value.wallAreaSqft) >= 20 && (
        <Step number={2} title="Tile type">
          <div className="pc-grid two">
            {config.tile.types.map((item) => (
              <Choice key={item.id} active={value.tileType === item.id} onClick={() => setValue({ tileType: item.id })} title={item.label} sub={`${rupee(item.rate)} / sq ft`} />
            ))}
          </div>
        </Step>
      )}
      {value.tileType && (
        <Step number={3} title="Grout line cleaning">
          <label className="kc-toggle">
            <input type="checkbox" checked={value.groutCleaning} onChange={(event) => setValue({ groutCleaning: event.target.checked })} />
            <span><b>Clean grout lines</b><small>{rupee(config.tile.groutPricePerSqft)} per sq ft</small></span>
          </label>
        </Step>
      )}
    </>
  );
}

function ShowerCleaning({ config, value, setValue }) {
  return (
    <>
      <Step number={1} title="Shower area type">
        <div className="pc-grid two">
          {config.shower.types.map((item) => (
            <Choice key={item.id} active={value.showerType === item.id} onClick={() => setValue({ showerType: item.id })} title={item.label} sub={rupee(item.price)} />
          ))}
        </div>
      </Step>
      {value.showerType && (
        <Step number={2} title="Quantity">
          <NumberInput label="Number of shower areas" value={value.quantity} min={1} max={20} onChange={(quantity) => setValue({ quantity })} />
        </Step>
      )}
      {value.showerType && (
        <Step number={3} title="Hard-water stain removal">
          <label className="kc-toggle">
            <input type="checkbox" checked={value.hardWaterRemoval} onChange={(event) => setValue({ hardWaterRemoval: event.target.checked })} />
            <span><b>Remove hard-water stains</b><small>{rupee(config.shower.hardWaterPrice)} per area</small></span>
          </label>
        </Step>
      )}
    </>
  );
}

function BasinCleaning({ config, value, setValue }) {
  return (
    <>
      <Step number={1} title="Wash basin type">
        <div className="pc-grid two">
          {config.basin.types.map((item) => (
            <Choice key={item.id} active={value.basinType === item.id} onClick={() => setValue({ basinType: item.id })} title={item.label} sub={rupee(item.price)} />
          ))}
        </div>
      </Step>
      {value.basinType && (
        <Step number={2} title="Quantity">
          <NumberInput label="Number of wash basins" value={value.quantity} min={1} max={20} onChange={(quantity) => setValue({ quantity })} />
        </Step>
      )}
      {value.basinType && (
        <Step number={3} title="Tap and drain cleaning">
          <label className="kc-toggle">
            <input type="checkbox" checked={value.tapDrainCleaning} onChange={(event) => setValue({ tapDrainCleaning: event.target.checked })} />
            <span><b>Clean taps and drain</b><small>{rupee(config.basin.tapDrainPrice)} per basin</small></span>
          </label>
        </Step>
      )}
    </>
  );
}

function Sanitization({ config, value, setValue }) {
  return (
    <>
      <Step number={1} title="Number of bathrooms">
        <NumberInput label="Bathrooms" value={value.bathroomCount} min={1} max={6} onChange={(bathroomCount) => setValue({ bathroomCount })} />
      </Step>
      {value.bathroomCount >= 1 && (
        <Step number={2} title="Sanitization method">
          <div className="pc-grid two">
            {config.sanitization.methods.map((item) => (
              <Choice key={item.id} active={value.method === item.id} onClick={() => setValue({ method: item.id })} title={item.label} sub={rupee(item.price)} />
            ))}
          </div>
        </Step>
      )}
      {value.method && (
        <Step number={3} title="Protection and combo">
          <div className="kc-option-toggles">
            <label className="kc-toggle">
              <input type="checkbox" checked={value.antiBacterialAndFungal} onChange={(event) => setValue({ antiBacterialAndFungal: event.target.checked })} />
              <span><b>Anti-bacterial and anti-fungal</b><small>{rupee(config.sanitization.antiPrice)} per bathroom</small></span>
            </label>
            <label className="kc-toggle">
              <input type="checkbox" checked={value.deepCleanCombo} onChange={(event) => setValue({ deepCleanCombo: event.target.checked })} />
              <span><b>Deep-clean combo discount</b><small>{config.sanitization.deepComboDiscountPercent}% off the service</small></span>
            </label>
          </div>
        </Step>
      )}
    </>
  );
}

export default function BathroomConfigurator() {
  const [config, setConfig] = useState(null);
  const [service, setService] = useState(null);
  const [data, setData] = useState({});
  const [estimate, setEstimate] = useState(null);
  const [loadingConfig, setLoadingConfig] = useState(true);
  const [loadingEstimate, setLoadingEstimate] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/bathroom/config')
      .then((response) => setConfig(response.data.config))
      .catch((e) => setError(errMsg(e)))
      .finally(() => setLoadingConfig(false));
  }, []);

  const selectionReady = (selection) => {
    if (!selection) return false;
    if (selection.service === 'deep') return !!(selection.quantity && selection.size && selection.bathroomType && selection.condition);
    if (selection.service === 'toilet') return !!(selection.toiletType && selection.quantity && selection.condition);
    if (selection.service === 'tile') return !!(selection.tileType && Number(selection.floorAreaSqft) + Number(selection.wallAreaSqft) >= 20);
    if (selection.service === 'shower') return !!(selection.showerType && selection.quantity);
    if (selection.service === 'basin') return !!(selection.basinType && selection.quantity);
    if (selection.service === 'sanitization') return !!(selection.bathroomCount && selection.method);
    return false;
  };

  useEffect(() => {
    if (!config || !service || !data[service]) return;
    if (!selectionReady(data[service])) {
      setEstimate(null);
      setError('');
      setLoadingEstimate(false);
      return;
    }
    const timeout = setTimeout(() => {
      setLoadingEstimate(true);
      api.post('/bathroom/estimate', data[service])
        .then((response) => {
          setEstimate(response.data.estimate);
          setError('');
          sessionStorage.setItem('vc_quote_draft', JSON.stringify({
            service: `bathroom-${service}`,
            selection: data[service],
            estimate: response.data.estimate,
          }));
        })
        .catch((e) => {
          setEstimate(null);
          setError(errMsg(e));
        })
        .finally(() => setLoadingEstimate(false));
    }, 350);
    return () => clearTimeout(timeout);
  }, [config, service, data]);

  const selectService = (id) => {
    setService(id);
    setEstimate(null);
    setError('');
    setData((current) => current[id] ? current : { ...current, [id]: initialSelection(id) });
  };

  const setSelection = (patch) => setData((current) => ({
    ...current,
    [service]: { ...current[service], ...patch },
  }));

  const toggleAddon = (addon) => setSelection({
    addons: { ...data[service].addons, [addon.id]: !data[service].addons[addon.id] },
  });

  if (loadingConfig) return <p className="muted">Loading bathroom options...</p>;
  if (!config) return <div className="alert error">{error || 'Bathroom configuration could not be loaded.'}</div>;

  const forms = { deep: DeepCleaning, toilet: ToiletCleaning, tile: TileCleaning, shower: ShowerCleaning, basin: BasinCleaning, sanitization: Sanitization };
  const Form = service ? forms[service] : null;
  const value = service ? data[service] : null;
  const addonsReady = selectionReady(value);

  return (
    <>
      <section className="kc-hero bc-hero">
        <div>
          <span className="kc-eyebrow"><Sparkles size={15} /> BATHROOM CLEANING</span>
          <h1>A fresh, hygienic bathroom.</h1>
          <p>Choose your bathroom service and get an instant itemised estimate.</p>
        </div>
        <div className="kc-hero-icon"><Bath size={72} /></div>
      </section>

      <div className="pc-intro">
        <div><h2>Choose your bathroom service</h2><p className="muted">Each section unlocks after the previous option is selected.</p></div>
        <span className="pc-step-note">01 <i /> Select service</span>
      </div>

      <div className="pc-tabs">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button key={id} type="button" aria-pressed={service === id} className={`pc-tab ${service === id ? 'active' : ''}`} onClick={() => selectService(id)}>
            <span className="pc-tab-icon"><Icon size={18} /></span><span>{label}</span>
          </button>
        ))}
      </div>

      {!service ? (
        <div className="pc-service-placeholder">
          <span className="pc-service-placeholder-icon"><Bath size={26} /></span>
          <h3>Choose a bathroom service to begin</h3>
          <p>The available options and estimate will appear after selection.</p>
        </div>
      ) : (
        <div className="pc-layout">
          <div className="pc-form">
            <Form config={config} value={value} setValue={setSelection} />
            {addonsReady && (
              <Step number={7} title="Optional add-ons">
                <AddonGrid config={config} value={value} onToggle={toggleAddon} />
              </Step>
            )}
          </div>
          <EstimateSummary estimate={estimate} loading={loadingEstimate} error={error} />
        </div>
      )}
    </>
  );
}
