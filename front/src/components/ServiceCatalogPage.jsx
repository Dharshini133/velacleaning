import { useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  ShoppingCart,
  Menu,
  X,
  UtensilsCrossed,
  Home,
  Refrigerator,
  Flame,
  Leaf,
  Wind,
  Microwave,
  Fan,
  Droplets,
  LayoutGrid,
  Layers,
  ShowerHead,
  Bath,
  BedDouble,
  Sofa,
  Sun,
  Clock,
  CheckCircle2,
  XCircle,
  Plus,
  Minus,
  Trash2,
  BadgePercent,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { dashboardPath } from '../components/ProtectedRoute';
import '../pages/KitchenCleaning.css';

const ICONS = {
  utensils: UtensilsCrossed,
  home: Home,
  appliance: Refrigerator,
  sparkles: Sparkles,
  flame: Flame,
  leaf: Leaf,
  fridge: Refrigerator,
  wind: Wind,
  microwave: Microwave,
  oven: Flame,
  fan: Fan,
  droplets: Droplets,
  grid: LayoutGrid,
  layers: Layers,
  tiles: LayoutGrid,
  shower: ShowerHead,
  bath: Bath,
  bed: BedDouble,
  sofa: Sofa,
  sun: Sun,
};

const formatINR = (amount) => `₹${Number(amount).toLocaleString('en-IN')}`;

export default function ServiceCatalogPage({
  hideNavbar = false,
  eyebrow,
  title,
  tagline,
  categories,
  services,
  storageKey,
  pagePath,
  customerReturnPath,
  emptyCartNote,
  memberNote,
}) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const cartRef = useRef(null);

  const [menuOpen, setMenuOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState(categories[0].id);
  const [cart, setCart] = useState([]);
  const [membershipApplied, setMembershipApplied] = useState(false);
  const [selectedService, setSelectedService] = useState(null);

  const qtyOf = (id) => cart.find((item) => item._id === id)?.quantity || 0;

  const addItem = (service) => {
    setCart((prev) => {
      const existing = prev.find((item) => item._id === service._id);
      if (existing) {
        return prev.map((item) =>
          item._id === service._id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...service, quantity: 1 }];
    });
  };

  const updateQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item._id === id ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeItem = (id) => {
    setCart((prev) => prev.filter((item) => item._id !== id));
  };

  const totalItems = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  const discount = membershipApplied ? Math.round(subtotal * 0.1) : 0;
  const total = Math.max(0, subtotal - discount);

  const scrollToCategory = (categoryId) => {
    setActiveCategory(categoryId);
    document.getElementById(`kc-sec-${categoryId}`)?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  const scrollToCart = () => {
    cartRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleProceedToBook = () => {
    if (cart.length === 0) return;
    const payload = {
      items: cart,
      subtotal,
      discount,
      total,
      membershipApplied,
      backTo: pagePath,
      backLabel: `Back to ${title}`,
      returnTo: customerReturnPath,
    };
    sessionStorage.setItem(storageKey, JSON.stringify(payload));
    sessionStorage.setItem('vc_last_cart', JSON.stringify(payload));
    navigate('/booking', { state: payload });
  };

  return (
    <div className="kc-page">
      {!hideNavbar && (
        <header className="kc-nav">
          <div className="kc-wrap kc-nav-inner">
            <Link to="/" className="kc-brand">
              <Sparkles size={22} /> Vela Cleaning
            </Link>

            <nav className={`kc-nav-links ${menuOpen ? 'open' : ''}`}>
              <Link to="/" onClick={() => setMenuOpen(false)}>Home</Link>
              <Link to="/#cleaning" onClick={() => setMenuOpen(false)}>Services</Link>
              <Link to="/customer/bookings" onClick={() => setMenuOpen(false)}>My Bookings</Link>
              {user ? (
                <Link to={dashboardPath(user.role)} onClick={() => setMenuOpen(false)}>
                  Dashboard
                </Link>
              ) : (
                <Link to="/login" className="kc-login-btn" onClick={() => setMenuOpen(false)}>
                  Login
                </Link>
              )}
            </nav>

            <div className="kc-nav-actions">
              <button
                type="button"
                className="kc-cart-btn"
                aria-label={`View cart (${totalItems} items)`}
                onClick={scrollToCart}
              >
                <ShoppingCart size={20} />
                {totalItems > 0 && <span className="kc-cart-badge">{totalItems}</span>}
              </button>
              <button
                type="button"
                className="kc-menu-toggle"
                aria-label="Toggle navigation menu"
                onClick={() => setMenuOpen((open) => !open)}
              >
                {menuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </header>
      )}

      <section className="kc-banner">
        <div className="kc-wrap kc-banner-inner">
          <div>
            <span className="kc-banner-tag">
              <Sparkles size={13} /> {eyebrow}
            </span>
            <h1>{title}</h1>
            <p>{tagline}</p>
          </div>
          <div className="kc-banner-pills">
            <span><ShieldCheck size={16} /> Trained &amp; Verified Pros</span>
            <span><Clock size={16} /> Same-Week Time Slots</span>
          </div>
        </div>
      </section>

      <div className="kc-wrap kc-layout">
        <aside className="kc-cat-sidebar" aria-label={`${title} categories`}>
          <div className="kc-sidebar-title">Categories</div>
          <div className="kc-cat-list">
            {categories.map((category) => {
              const Icon = ICONS[category.icon] || Sparkles;
              return (
                <button
                  key={category.id}
                  type="button"
                  className={`kc-cat-tile ${activeCategory === category.id ? 'active' : ''}`}
                  onClick={() => scrollToCategory(category.id)}
                >
                  <span className="kc-cat-icon">
                    <Icon size={18} />
                  </span>
                  <span>
                    <strong>{category.title}</strong>
                    <small>{category.subtitle}</small>
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        <main className="kc-sections">
          {categories.map((category) => {
            const list = services.filter((item) => item.category === category.id);
            return (
              <section
                key={category.id}
                id={`kc-sec-${category.id}`}
                className="kc-section"
              >
                <div className="kc-section-head">
                  <h2>{category.title}</h2>
                  <span>{list.length} services</span>
                </div>

                <div className="kc-cards">
                  {list.map((service) => {
                    const Icon = ICONS[service.icon] || Sparkles;
                    const qty = qtyOf(service._id);
                    return (
                      <article className="kc-service-card" key={service._id}>
                        <div className="kc-card-main">
                          <div className="kc-card-meta-row">
                            <span className="kc-card-tag">{service.tag}</span>
                            <span className="kc-card-duration">
                              <Clock size={14} /> {service.duration}
                            </span>
                          </div>
                          <h3>{service.name}</h3>
                          <div className="kc-card-price">{formatINR(service.price)}</div>

                          <ul className="kc-bullets">
                            {service.included.map((point) => (
                              <li key={point}>
                                <CheckCircle2 size={15} />
                                <span>{point}</span>
                              </li>
                            ))}
                          </ul>

                          <button
                            type="button"
                            className="kc-view-link"
                            onClick={() => setSelectedService(service)}
                          >
                            View details
                          </button>
                        </div>

                        <div className="kc-card-aside">
                          <div className="kc-img-placeholder" aria-hidden="true">
                            <Icon size={32} strokeWidth={1.75} />
                            <span>{service.imageLabel}</span>
                          </div>

                          {qty === 0 ? (
                            <button
                              type="button"
                              className="kc-add-btn"
                              onClick={() => addItem(service)}
                            >
                              <Plus size={16} /> Add
                            </button>
                          ) : (
                            <div className="kc-qty-box">
                              <button
                                type="button"
                                aria-label={`Decrease ${service.name} quantity`}
                                onClick={() => updateQty(service._id, -1)}
                              >
                                <Minus size={15} />
                              </button>
                              <span>{qty}</span>
                              <button
                                type="button"
                                aria-label={`Increase ${service.name} quantity`}
                                onClick={() => updateQty(service._id, 1)}
                              >
                                <Plus size={15} />
                              </button>
                            </div>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </main>

        <aside className="kc-cart-sidebar" ref={cartRef} aria-label="Booking cart">
          <div className="kc-cart-card">
            <div className="kc-cart-head">
              <h3><ShoppingCart size={18} /> Your Cart</h3>
              <span>{totalItems} {totalItems === 1 ? 'item' : 'items'}</span>
            </div>

            {cart.length === 0 ? (
              <div className="kc-cart-empty">{emptyCartNote}</div>
            ) : (
              <>
                <div className="kc-cart-items">
                  {cart.map((item) => (
                    <div className="kc-cart-item" key={item._id}>
                      <div>
                        <strong>{item.categoryLabel} — {item.name}</strong>
                        <small>{formatINR(item.price)} × {item.quantity} = {formatINR(item.price * item.quantity)}</small>
                      </div>
                      <div className="kc-cart-controls">
                        <div className="kc-mini-qty">
                          <button
                            type="button"
                            aria-label={`Decrease ${item.name}`}
                            onClick={() => updateQty(item._id, -1)}
                          >
                            <Minus size={13} />
                          </button>
                          <span>{item.quantity}</span>
                          <button
                            type="button"
                            aria-label={`Increase ${item.name}`}
                            onClick={() => updateQty(item._id, 1)}
                          >
                            <Plus size={13} />
                          </button>
                        </div>
                        <button
                          type="button"
                          className="kc-remove-btn"
                          aria-label={`Remove ${item.name}`}
                          onClick={() => removeItem(item._id)}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="kc-cart-totals">
                  <div className="kc-total-line">
                    <span>Subtotal</span>
                    <span>{formatINR(subtotal)}</span>
                  </div>
                  {membershipApplied && (
                    <div className="kc-total-line discount">
                      <span>Membership Discount (10% off)</span>
                      <span>−{formatINR(discount)}</span>
                    </div>
                  )}
                  <div className="kc-total-line grand">
                    <span>Total</span>
                    <span>{formatINR(total)}</span>
                  </div>
                </div>
              </>
            )}

            <button
              type="button"
              className="kc-proceed-btn"
              disabled={cart.length === 0}
              onClick={handleProceedToBook}
            >
              Proceed to Book <ArrowRight size={17} />
            </button>
          </div>

          <div className="kc-member-card">
            <div className="kc-member-head">
              <div className="kc-member-icon">
                <BadgePercent size={20} />
              </div>
              <div>
                <strong>Vela Membership Offer</strong>
                <small>{memberNote}</small>
              </div>
            </div>
            <button
              type="button"
              className={`kc-member-toggle ${membershipApplied ? 'applied' : ''}`}
              onClick={() => setMembershipApplied((v) => !v)}
            >
              {membershipApplied ? '10% Membership Applied ✓' : 'Apply 10% Membership Off'}
            </button>
          </div>
        </aside>
      </div>

      {totalItems > 0 && (
        <div className="kc-mobile-cart-bar">
          <div>
            <small style={{ color: '#5b726e', fontWeight: 700 }}>
              {totalItems} {totalItems === 1 ? 'service' : 'services'}
            </small>
            <div style={{ fontSize: 18, fontWeight: 800, color: '#0f766e' }}>
              {formatINR(total)}
            </div>
          </div>
          <button type="button" className="kc-proceed-btn" onClick={handleProceedToBook}>
            Proceed to Book <ArrowRight size={16} />
          </button>
        </div>
      )}

      {selectedService && (
        <div className="kc-modal-bg" onClick={() => setSelectedService(null)}>
          <div className="kc-modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="kc-modal-close"
              aria-label="Close service details"
              onClick={() => setSelectedService(null)}
            >
              <X size={18} />
            </button>
            <span className="kc-card-tag">{selectedService.categoryLabel}</span>
            <h2 style={{ margin: '10px 0 4px', fontSize: 24 }}>{selectedService.name}</h2>
            <div className="kc-card-meta-row" style={{ marginBottom: 0 }}>
              <strong style={{ color: '#0f766e', fontSize: 19 }}>
                {formatINR(selectedService.price)}
              </strong>
              <span className="kc-card-duration">
                <Clock size={14} /> {selectedService.duration}
              </span>
            </div>

            <div className="kc-modal-grid">
              <div className="kc-modal-box">
                <h4>Included Work</h4>
                <ul>
                  {selectedService.included.map((item) => (
                    <li key={item}>
                      <CheckCircle2 size={15} color="#0f766e" style={{ flexShrink: 0, marginTop: 2 }} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="kc-modal-box excluded">
                <h4>Excluded Work</h4>
                <ul>
                  {selectedService.excluded.map((item) => (
                    <li key={item}>
                      <XCircle size={15} color="#b91c1c" style={{ flexShrink: 0, marginTop: 2 }} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <button
              type="button"
              className="kc-proceed-btn"
              style={{ marginTop: 0 }}
              onClick={() => {
                addItem(selectedService);
                setSelectedService(null);
              }}
            >
              <Plus size={17} /> Add {selectedService.name} to Cart ({formatINR(selectedService.price)})
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
