import { useEffect, useState } from 'react';
import {
  Check, ChefHat, Flame, Layers3,
  Refrigerator, Sparkles, SquareStack, WashingMachine, Waves
} from 'lucide-react';
import api, { errMsg } from '../services/api';
import { Choice, EstimateSummary, NumberInput, rupee, Step } from '../components/ConfiguratorUi';

const tabs = [
  { id: 'deep', label: 'Kitchen Deep Cleaning', icon: Sparkles },
  { id: 'chimney', label: 'Chimney Cleaning', icon: Layers3 },
  { id: 'stove', label: 'Stove / Hob Cleaning', icon: Flame },
  { id: 'cabinet', label: 'Cabinet Cleaning', icon: SquareStack },
  { id: 'sink', label: 'Sink Cleaning', icon: Waves },
  { id: 'floor', label: 'Kitchen Floor Cleaning', icon: ChefHat },
];

const initialSelection = (service) => ({
  deep: {
    service: 'deep',
    size: null,
    kitchenType: null,
    areaSqft: null,
    condition: null,
    inclusions: {},
    addons: {},
  },
  chimney: {
    service: 'chimney',
    chimneyType: null,
    quantity: 1,
    condition: null,
    addons: {},
  },
  stove: {
    service: 'stove',
    stoveType: null,
    quantity: 1,
    addons: {},
  },
  cabinet: {
    service: 'cabinet',
    scope: null,
    upperCount: 0,
    lowerCount: 0,
    addons: {},
  },
  sink: {
    service: 'sink',
    sinkCount: null,
    material: null,
    unblock: false,
    addons: {},
  },
  floor: {
    service: 'floor',
    floorType: null,
    areaSqft: null,
    antiSlip: false,
    addons: {},
  },
}[service]);

function DeepCleaning({ config, value, setValue }) {
  const selectedSize = config.deep.sizes.find((item) => item.id === value.size);
  const area = value.areaSqft ?? selectedSize?.areaSqft ?? null;
  const toggleInclusion = (id) => setValue({
    inclusions: { ...value.inclusions, [id]: !value.inclusions[id] },
  });

  return (
    <>
      <Step number={1} title="Choose kitchen size">
        <div className="pc-grid three">
          {config.deep.sizes.map((item) => (
            <Choice
              key={item.id}
              active={value.size === item.id}
              onClick={() => setValue({ size: item.id, areaSqft: null })}
              title={item.label}
              sub={`${item.areaSqft} sq ft · from ${rupee(item.basePrice)}`}
            />
          ))}
        </div>
      </Step>

      {value.size && (
        <Step number={2} title="Kitchen type">
          <div className="pc-grid two">
            {config.deep.types.map((item) => (
              <Choice
                key={item.id}
                active={value.kitchenType === item.id}
                onClick={() => setValue({ kitchenType: item.id })}
                title={item.label}
              />
            ))}
          </div>
        </Step>
      )}

      {value.kitchenType && (
        <Step number={3} title="Kitchen area">
          <div className="kc-area-row">
            <button
              type="button"
              className="pc-chip active"
              onClick={() => setValue({ areaSqft: null })}
            >
              Use selected size ({area} sq ft)
            </button>
            <NumberInput
              label="Custom area"
              value={value.areaSqft ?? ''}
              min={20}
              max={1000}
              suffix="sq ft"
              onChange={(areaSqft) => setValue({ areaSqft: areaSqft === '' ? null : areaSqft })}
            />
          </div>
        </Step>
      )}

      {value.kitchenType && (
        <Step number={4} title="What should we clean?">
          <div className="kc-check-grid">
            {config.deep.inclusions.map((item) => (
              <button
                type="button"
                key={item.id}
                className={`kc-check-card ${value.inclusions[item.id] ? 'active' : ''}`}
                aria-pressed={!!value.inclusions[item.id]}
                onClick={() => toggleInclusion(item.id)}
              >
                <span className="kc-check-icon">{value.inclusions[item.id] && <Check size={14} />}</span>
                <b>{item.label}</b>
                <small>{rupee(item.price)}</small>
              </button>
            ))}
          </div>
        </Step>
      )}

      {value.kitchenType && (
        <Step number={5} title="Grease condition">
          <div className="pc-grid three">
            {config.deep.conditions.map((item) => (
              <Choice
                key={item.id}
                active={value.condition === item.id}
                onClick={() => setValue({ condition: item.id })}
                title={item.label}
                sub={item.multiplier > 1 ? `+${Math.round((item.multiplier - 1) * 100)}%` : 'Standard'}
              />
            ))}
          </div>
        </Step>
      )}
    </>
  );
}

function ChimneyCleaning({ config, value, setValue }) {
  return (
    <>
      <Step number={1} title="Chimney type">
        <div className="pc-grid two">
          {config.chimney.types.map((item) => (
            <Choice key={item.id} active={value.chimneyType === item.id} onClick={() => setValue({ chimneyType: item.id })} title={item.label} sub={rupee(item.price)} />
          ))}
        </div>
      </Step>
      {value.chimneyType && (
        <Step number={2} title="Number of chimneys">
          <NumberInput label="Quantity" value={value.quantity} min={1} max={10} onChange={(quantity) => setValue({ quantity })} />
        </Step>
      )}
      {value.chimneyType && (
        <Step number={3} title="Oil condition">
          <div className="pc-grid two">
            {config.chimney.conditions.map((item) => (
              <Choice key={item.id} active={value.condition === item.id} onClick={() => setValue({ condition: item.id })} title={item.label} sub={item.multiplier > 1 ? `+${Math.round((item.multiplier - 1) * 100)}%` : 'Standard'} />
            ))}
          </div>
        </Step>
      )}
    </>
  );
}

function StoveCleaning({ config, value, setValue }) {
  return (
    <>
      <Step number={1} title="Stove / hob type">
        <div className="pc-grid two">
          {config.stove.types.map((item) => (
            <Choice key={item.id} active={value.stoveType === item.id} onClick={() => setValue({ stoveType: item.id })} title={item.label} sub={rupee(item.price)} />
          ))}
        </div>
      </Step>
      {value.stoveType && (
        <Step number={2} title="Quantity">
          <NumberInput label="Number of units" value={value.quantity} min={1} max={20} onChange={(quantity) => setValue({ quantity })} />
        </Step>
      )}
    </>
  );
}

function CabinetCleaning({ config, value, setValue }) {
  return (
    <>
      <Step number={1} title="Cleaning scope">
        <div className="pc-grid two">
          {config.cabinet.scopes.map((item) => (
            <Choice key={item.id} active={value.scope === item.id} onClick={() => setValue({ scope: item.id })} title={item.label} sub={item.multiplier > 1 ? `+${Math.round((item.multiplier - 1) * 100)}%` : 'Standard'} />
          ))}
        </div>
      </Step>
      {value.scope && (
        <Step number={2} title="Cabinet count">
          <div className="pc-row">
            <NumberInput label="Upper cabinets" value={value.upperCount} min={0} max={50} onChange={(upperCount) => setValue({ upperCount })} />
            <NumberInput label="Lower cabinets" value={value.lowerCount} min={0} max={50} onChange={(lowerCount) => setValue({ lowerCount })} />
          </div>
        </Step>
      )}
    </>
  );
}

function SinkCleaning({ config, value, setValue }) {
  return (
    <>
      <Step number={1} title="Sink count">
        <div className="pc-grid two">
          {config.sink.counts.map((item) => (
            <Choice key={item.id} active={value.sinkCount === item.id} onClick={() => setValue({ sinkCount: item.id })} title={item.label} sub={rupee(item.price)} />
          ))}
        </div>
      </Step>
      {value.sinkCount && (
        <Step number={2} title="Sink material">
          <div className="pc-grid two">
            {config.sink.materials.map((item) => (
              <Choice key={item.id} active={value.material === item.id} onClick={() => setValue({ material: item.id })} title={item.label} sub={item.multiplier > 1 ? `+${Math.round((item.multiplier - 1) * 100)}%` : 'Standard'} />
            ))}
          </div>
        </Step>
      )}
      {value.material && (
        <Step number={3} title="Drain service">
          <label className="kc-toggle">
            <input type="checkbox" checked={value.unblock} onChange={(e) => setValue({ unblock: e.target.checked })} />
            <span><b>Drain unblock</b><small>Add {rupee(config.sink.unblockPrice)}</small></span>
          </label>
        </Step>
      )}
    </>
  );
}

function FloorCleaning({ config, value, setValue }) {
  return (
    <>
      <Step number={1} title="Floor area">
        <NumberInput label="Kitchen floor area" value={value.areaSqft ?? ''} min={20} max={5000} suffix="sq ft" onChange={(areaSqft) => setValue({ areaSqft: areaSqft === '' ? null : areaSqft })} />
      </Step>
      {value.areaSqft >= 20 && (
        <Step number={2} title="Floor type">
          <div className="pc-grid three">
            {config.floor.types.map((item) => (
              <Choice key={item.id} active={value.floorType === item.id} onClick={() => setValue({ floorType: item.id })} title={item.label} sub={`${rupee(item.rate)} / sq ft`} />
            ))}
          </div>
        </Step>
      )}
      {value.floorType && (
        <Step number={3} title="Anti-slip scrub">
          <label className="kc-toggle">
            <input type="checkbox" checked={value.antiSlip} onChange={(e) => setValue({ antiSlip: e.target.checked })} />
            <span><b>Add anti-slip scrub</b><small>Add {rupee(config.floor.antiSlipPrice)}</small></span>
          </label>
        </Step>
      )}
    </>
  );
}

export default function KitchenConfigurator() {
  const [config, setConfig] = useState(null);
  const [service, setService] = useState(null);
  const [data, setData] = useState({});
  const [estimate, setEstimate] = useState(null);
  const [loadingConfig, setLoadingConfig] = useState(true);
  const [loadingEstimate, setLoadingEstimate] = useState(false);
  const [error, setError] = useState('');
  const selectionReady = (selection) => {
    if (!selection) return false;
    if (selection.service === 'deep') {
      return !!(selection.size && selection.kitchenType && selection.condition);
    }
    if (selection.service === 'chimney') {
      return !!(selection.chimneyType && selection.quantity && selection.condition);
    }
    if (selection.service === 'stove') return !!(selection.stoveType && selection.quantity);
    if (selection.service === 'cabinet') {
      return !!(selection.scope && (Number(selection.upperCount) + Number(selection.lowerCount) > 0));
    }
    if (selection.service === 'sink') return !!(selection.sinkCount && selection.material);
    if (selection.service === 'floor') return !!(selection.floorType && Number(selection.areaSqft) >= 20);
    return false;
  };

  useEffect(() => {
    api.get('/kitchen/config')
      .then((response) => setConfig(response.data.config))
      .catch((e) => setError(errMsg(e)))
      .finally(() => setLoadingConfig(false));
  }, []);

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
      api.post('/kitchen/estimate', data[service])
        .then((response) => {
          setEstimate(response.data.estimate);
          setError('');
          sessionStorage.setItem('vc_quote_draft', JSON.stringify({
            service: `kitchen-${service}`,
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

  const setSelection = (patch) => {
    setData((current) => ({
      ...current,
      [service]: { ...current[service], ...patch },
    }));
  };

  const toggleAddon = (addon) => {
    setSelection({
      addons: {
        ...data[service].addons,
        [addon.id]: !data[service].addons[addon.id],
      },
    });
  };

  if (loadingConfig) return <p className="muted">Loading kitchen options...</p>;
  if (!config) return <div className="alert error">{error || 'Kitchen configuration could not be loaded.'}</div>;

  const forms = {
    deep: DeepCleaning,
    chimney: ChimneyCleaning,
    stove: StoveCleaning,
    cabinet: CabinetCleaning,
    sink: SinkCleaning,
    floor: FloorCleaning,
  };
  const Form = service ? forms[service] : null;
  const value = service ? data[service] : null;
  const addonsReady = service === 'deep'
    ? !!(value?.size && value?.kitchenType && value?.condition)
    : service === 'chimney'
      ? !!(value?.chimneyType && value?.quantity && value?.condition)
      : service === 'stove'
        ? !!(value?.stoveType && value?.quantity)
        : service === 'cabinet'
          ? !!(value?.scope && (Number(value.upperCount) + Number(value.lowerCount) > 0))
          : service === 'sink'
            ? !!(value?.sinkCount && value?.material)
            : service === 'floor'
              ? !!(value?.floorType && Number(value.areaSqft) >= 20)
              : false;

  return (
    <>
      <section className="kc-hero">
        <div>
          <span className="kc-eyebrow"><Sparkles size={15} /> KITCHEN CLEANING</span>
          <h1>A spotless kitchen, without the effort.</h1>
          <p>Choose the exact service you need and get a live, itemised estimate.</p>
        </div>
        <div className="kc-hero-icon"><WashingMachine size={72} /></div>
      </section>

      <div className="pc-intro">
        <div><h2>Choose your kitchen service</h2><p className="muted">Each section unlocks after the previous option is selected.</p></div>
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
          <span className="pc-service-placeholder-icon"><ChefHat size={26} /></span>
          <h3>Choose a kitchen service to begin</h3>
          <p>The available options and estimate will appear after selection.</p>
        </div>
      ) : (
        <div className="pc-layout">
          <div className="pc-form">
            <Form config={config} value={value} setValue={setSelection} />

            {addonsReady && (
              <Step number={7} title="Optional add-ons">
                <div className="kc-addon-grid">
                  {config.addons.map((addon) => (
                    <button
                      type="button"
                      key={addon.id}
                      className={`kc-addon ${value.addons[addon.id] ? 'active' : ''}`}
                      aria-pressed={!!value.addons[addon.id]}
                      onClick={() => toggleAddon(addon)}
                    >
                      <span className="kc-addon-icon">{addon.id === 'refrigerator' ? <Refrigerator size={20} /> : <Sparkles size={20} />}</span>
                      <b>{addon.label}</b>
                      <small>{rupee(addon.price)}</small>
                      <span className="kc-addon-check">{value.addons[addon.id] && <Check size={14} />}</span>
                    </button>
                  ))}
                </div>
              </Step>
            )}
          </div>

          <EstimateSummary estimate={estimate} loading={loadingEstimate} error={error} />
        </div>
      )}
    </>
  );
}
