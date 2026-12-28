import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Home as HomeIcon,
  UtensilsCrossed,
  ShowerHead,
  Sofa,
  Paintbrush,
  Wrench,
  Zap,
  Hammer,
  ShieldCheck,
  Clock,
  BadgeIndianRupee,
  Star,
  CalendarCheck,
  UserCheck,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Phone,
  SlidersHorizontal,
  Award,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { dashboardPath } from '../components/ProtectedRoute';
import cleanDustingImg from '../assets/clean-dusting.jpg';
import cleanPaintingImg from '../assets/clean-painting.jpg';
import cleanPolishingImg from '../assets/clean-polishing.jpg';
import './Home.css';

const heroScenes = [
  {
    id: 'dusting',
    image: cleanDustingImg,
    alt: 'Indian woman cleaner in teal uniform and yellow gloves dusting a wooden bookshelf with a microfiber cloth',
    motion: 'dolly',
  },
  {
    id: 'painting',
    image: cleanPaintingImg,
    alt: 'Indian male painter in teal uniform, cap and gloves rolling fresh sage green paint onto a living room wall',
    motion: 'track',
  },
  {
    id: 'polishing',
    image: cleanPolishingImg,
    alt: 'Professional cleaner in teal uniform operating a single-disc floor polishing machine on a marble floor',
    motion: 'glide',
  },
];

const cleaningServices = [
  {
    num: '01',
    tag: 'Popular',
    Icon: HomeIcon,
    title: 'Home Cleaning',
    description: 'Deep room-by-room dusting, mopping, balcony wash, and cobweb removal.',
    duration: '1–6 hrs',
    price: '₹499',
    to: '/home-cleaning',
    cta: 'View Services',
  },
  {
    num: '02',
    tag: 'Custom Quote',
    Icon: UtensilsCrossed,
    title: 'Kitchen Cleaning',
    description: 'Chimney filter degreasing, hob, backsplash tiles, cabinets, and sink scrub.',
    duration: '2–4 hrs',
    price: '₹799',
    to: '/kitchen',
    cta: 'View Services',
  },
  {
    num: '03',
    tag: 'Custom Quote',
    Icon: ShowerHead,
    title: 'Bathroom Cleaning',
    description: 'Hard-water stain removal, tile grout scrub, shower glass, and sanitization.',
    duration: '1–2 hrs',
    price: '₹499',
    to: '/bathroom',
    cta: 'View Services',
  },
  {
    num: '04',
    tag: 'Quick Book',
    Icon: Sofa,
    title: 'Furniture Cleaning',
    description: 'Fabric & leather sofa extraction, mattress vacuuming, carpets, and curtains.',
    duration: '1.5–3 hrs',
    price: '₹599',
    to: '/customer/cleaning?cat=Furniture%20Cleaning&q=Sofa%20Cleaning&book=1',
    cta: 'Book Now',
  },
];

const maintenanceServices = [
  {
    num: '01',
    tag: 'Custom Quote',
    Icon: Paintbrush,
    title: 'Painting & Upgrade',
    description: 'Interior & exterior coats, waterproofing, wood polishing, and tile grout sealing.',
    duration: '1–5 days',
    price: '₹1,499',
    to: '/customer/painting',
    cta: 'Customize & Price',
  },
  {
    num: '02',
    tag: 'Fast Dispatch',
    Icon: Wrench,
    title: 'Plumbing',
    description: 'Leaky taps, concealed pipe fixes, choked drains, bathroom fittings, and motor care.',
    duration: '30–90 mins',
    price: '₹249',
    to: '/customer/maintenance?cat=Plumbing%20Services',
    cta: 'Book Now',
  },
  {
    num: '03',
    tag: 'Certified Tech',
    Icon: Zap,
    title: 'Electrical',
    description: 'Ceiling fans, LED lighting, switchboards, safe rewiring, and inverter checkups.',
    duration: '30–120 mins',
    price: '₹199',
    to: '/customer/maintenance?cat=Electrical%20Services',
    cta: 'Book Now',
  },
  {
    num: '04',
    tag: 'Skilled Craft',
    Icon: Hammer,
    title: 'Carpentry',
    description: 'Door alignment, hinges & locks, modular cabinet repairs, bed and table fixes.',
    duration: '1–3 hrs',
    price: '₹349',
    to: '/customer/maintenance?cat=Carpentry%20Services',
    cta: 'Book Now',
  },
];

const steps = [
  {
    Icon: SlidersHorizontal,
    title: 'Pick or Customize',
    description: 'Choose a standard package or configure rooms, paint quality, and add-ons for an instant quote.',
  },
  {
    Icon: UserCheck,
    title: 'Verified Crew Assigned',
    description: 'Our team assigns an owner-vetted specialist near you with all required tools and supplies.',
  },
  {
    Icon: CalendarCheck,
    title: 'Inspect & Pay Smoothly',
    description: 'Review the completed work at your doorstep and pay via UPI, card, net banking, or cash.',
  },
];

const promises = [
  {
    Icon: ShieldCheck,
    title: 'Owner-Verified Staff',
    detail: 'Every technician and cleaner is onboarded and approved directly—no unvetted freelancers.',
  },
  {
    Icon: Clock,
    title: 'Punctual Time Slots',
    detail: 'Live slot availability shows real open windows so you never wait around all day.',
  },
  {
    Icon: BadgeIndianRupee,
    title: 'Itemised INR Pricing',
    detail: 'Clear base rates, GST breakdown, and coupon support before you hit confirm.',
  },
  {
    Icon: Award,
    title: 'Workmanship Care',
    detail: 'Spotless finish and clean-up standards backed by responsive local support.',
  },
];

const reviews = [
  {
    name: 'Priya S.',
    service: 'Kitchen Deep Clean',
    city: 'Erode',
    quote: 'The chimney and greasy cabinet doors looked brand new in three hours. Zero mess left behind.',
  },
  {
    name: 'Karthik R.',
    service: 'Plumbing & Electrical',
    city: 'Perundurai Rd',
    quote: 'Booked an evening slot for a leaking tap and switchboard fix. Exact estimate, arrived right on time.',
  },
  {
    name: 'Meena L.',
    service: 'Sofa & Full Home',
    city: 'Thindal',
    quote: 'Loved seeing the full price breakdown upfront. Our fabric sofa dried fresh without harsh chemical smell.',
  },
];

const faqs = [
  {
    question: 'How do I book a cleaning or repair service?',
    answer: 'Sign in or create a customer account, pick a service or customize your space in our estimator, choose an available date and time slot, and confirm.',
  },
  {
    question: 'Do I get a price estimate before booking?',
    answer: 'Yes. Standard services show clear starting rates, and Kitchen, Bathroom, and Painting have interactive configurators that calculate an itemised total with GST.',
  },
  {
    question: 'Can I reschedule or cancel my booking?',
    answer: 'Yes, you can manage or cancel upcoming bookings directly from the My Bookings page before work begins.',
  },
  {
    question: 'What payment methods are accepted?',
    answer: 'You can pay using UPI, debit/credit cards, net banking, or cash after service completion. Promo coupons can also be applied at checkout.',
  },
];

function ServiceGrid({ items, variant }) {
  return (
    <div className="vela-service-grid">
      {items.map(({ num, tag, Icon, title, description, duration, price, to, cta }) => (
        <article className={`vela-service-card ${variant}`} key={title}>
          <div className="vela-card-top">
            <div className="vela-service-icon">
              <Icon size={23} strokeWidth={1.9} />
            </div>
            <span className="vela-card-tag">{tag}</span>
          </div>
          <div className="vela-card-body">
            <small className="vela-card-num">{num}</small>
            <h3>{title}</h3>
            <p>{description}</p>
          </div>
          <div className="vela-card-meta">
            <span><Clock size={13} /> {duration}</span>
            <span>From <strong>{price}</strong></span>
          </div>
          <Link to={to} className="vela-card-cta">
            <span>{cta}</span>
            <ArrowRight size={16} />
          </Link>
        </article>
      ))}
    </div>
  );
}

export default function Home() {
  const { user } = useAuth();
  const [sceneIndex, setSceneIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setSceneIndex((prev) => (prev + 1) % heroScenes.length);
    }, 8000);
    return () => clearInterval(timer);
  }, []);

  const primaryAction = !user
    ? { to: '/login', label: 'Book a Service' }
    : user.role === 'customer'
      ? { to: '/customer/services', label: 'Browse All Services' }
      : { to: dashboardPath(user.role), label: 'Go to Dashboard' };

  const scrollToCleaning = () => {
    document.getElementById('cleaning')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="home-page">
      <Navbar />

      <main>
        <section className="vela-hero" id="home">
          <div className="vela-hero-mesh" aria-hidden="true" />
          <div className="container vela-hero-inner">
            <div className="vela-hero-copy">
              <span className="vela-kicker">
                <Sparkles size={14} /> ERODE&apos;S CURATED HOME CARE
              </span>
              <h1>
                Spotless spaces.
                <br />
                <em>Zero weekend stress.</em>
              </h1>
              <p>
                From deep kitchen degreasing and bathroom sanitization to wall painting and quick repairs—book vetted local specialists with transparent pricing.
              </p>

              <div className="vela-hero-actions">
                <Link to={primaryAction.to} className="vela-btn vela-btn-primary">
                  {primaryAction.label} <ArrowRight size={17} />
                </Link>
                <Link
                  to={{ pathname: '/', hash: '#cleaning' }}
                  onClick={scrollToCleaning}
                  className="vela-btn vela-btn-ghost"
                >
                  Explore Services
                </Link>
              </div>

              <div className="vela-trust-row">
                <span><ShieldCheck size={16} /> Vetted In-House Crew</span>
                <span><Clock size={16} /> Live Time Slots</span>
                <span><BadgeIndianRupee size={16} /> Upfront Estimates</span>
              </div>
            </div>

            <div className="vela-hero-reel" aria-label="Vela Cleaning showcase">
              <div className="vela-reel-stage">
                {heroScenes.map((scene, idx) => (
                  <img
                    key={scene.id}
                    src={scene.image}
                    alt={scene.alt}
                    className={`vela-reel-img motion-${scene.motion} ${sceneIndex === idx ? 'active' : ''}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="vela-stats" aria-label="Vela service highlights">
          <div className="container vela-stats-inner">
            <div>
              <strong>4.9 ★</strong>
              <span>Average customer rating</span>
            </div>
            <div>
              <strong>8 Categories</strong>
              <span>Cleaning &amp; home repairs</span>
            </div>
            <div>
              <strong>3 Configurators</strong>
              <span>Instant custom quotes</span>
            </div>
            <div>
              <strong>7 Days</strong>
              <span>Flexible booking slots</span>
            </div>
          </div>
        </section>

        <section className="vela-section vela-intro" id="about">
          <div className="container vela-intro-grid">
            <div>
              <span className="vela-section-label">THE VELA STANDARD</span>
              <h2>
                Built for real homes,
                <br />
                <em>not rushed checklists.</em>
              </h2>
            </div>
            <div className="vela-intro-copy">
              <p>
                Whether you need a festival-ready full home clean, a chimney scrub, a fresh coat of paint, or a plumber before guests arrive, Vela keeps every step clear—from instant estimate to final sign-off.
              </p>
              <Link to={primaryAction.to} className="vela-text-link">
                Start your booking <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </section>

        <section className="vela-section vela-services" id="cleaning">
          <div className="container">
            <div className="vela-section-head">
              <div>
                <span className="vela-section-label">CLEANING SERVICES</span>
                <h2>Fresh rooms, effortless feel.</h2>
              </div>
              <p>
                Trained teams bring commercial-grade tools and home-safe cleaners tailored for kitchens, baths, upholstery, and full homes.
              </p>
            </div>
            <ServiceGrid items={cleaningServices} variant="cleaning" />
          </div>
        </section>

        <section className="vela-section vela-maintenance" id="maintenance">
          <div className="container">
            <div className="vela-section-head">
              <div>
                <span className="vela-section-label">PROPERTY MAINTENANCE</span>
                <h2>Repairs &amp; refreshes, done neatly.</h2>
              </div>
              <p>
                No chasing multiple contractors—book painters, plumbers, electricians, and carpenters under one roof.
              </p>
            </div>
            <ServiceGrid items={maintenanceServices} variant="maintenance" />
          </div>
        </section>

        <section className="vela-section vela-how" id="how">
          <div className="container">
            <div className="vela-how-head">
              <span className="vela-section-label">HOW IT WORKS</span>
              <h2>Three steps to a lighter weekend.</h2>
            </div>
            <div className="vela-steps">
              {steps.map(({ Icon, title, description }, index) => (
                <article className="vela-step" key={title}>
                  <span className="vela-step-number">0{index + 1}</span>
                  <div className="vela-step-icon">
                    <Icon size={24} />
                  </div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="vela-section vela-promise" id="why">
          <div className="container vela-promise-grid">
            <div className="vela-promise-copy">
              <span className="vela-section-label">WHY CHOOSE VELA</span>
              <h2>Care you can trust at your doorstep.</h2>
              <p>
                We built Vela around reliability: vetted professionals, real-time schedule slots, and transparent bills with zero surprise add-ons.
              </p>
              <Link to={primaryAction.to} className="vela-text-link">
                Check available slots <ArrowRight size={16} />
              </Link>
            </div>

            <div className="vela-promise-grid-cards">
              {promises.map(({ Icon, title, detail }) => (
                <article className="vela-promise-card" key={title}>
                  <div className="vela-promise-icon">
                    <Icon size={22} />
                  </div>
                  <h3>{title}</h3>
                  <p>{detail}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="vela-section vela-reviews" id="testimonials">
          <div className="container">
            <div className="vela-review-head">
              <div>
                <span className="vela-section-label">NEIGHBOURHOOD STORIES</span>
                <h2>Trusted across local homes.</h2>
              </div>
              <div className="vela-review-score">
                <strong>4.9</strong>
                <span>
                  <b>★★★★★</b>
                  <small>Rated by verified bookings</small>
                </span>
              </div>
            </div>

            <div className="vela-review-grid">
              {reviews.map(({ name, service, city, quote }) => (
                <article className="vela-review-card" key={name}>
                  <div className="vela-review-top">
                    <span className="vela-review-service">{service}</span>
                    <span className="vela-stars">★★★★★</span>
                  </div>
                  <blockquote>“{quote}”</blockquote>
                  <div className="vela-review-person">
                    <span>{name.slice(0, 1)}</span>
                    <div>
                      <strong>{name}</strong>
                      <small>{city}</small>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="vela-section vela-faq" id="faq">
          <div className="container vela-faq-grid">
            <div className="vela-faq-copy">
              <span className="vela-section-label">GOOD TO KNOW</span>
              <h2>Answers before you book.</h2>
              <p>Have a special home requirement or bulk request?</p>
              <a href="mailto:support@velacleaning.com">
                <Phone size={16} /> support@velacleaning.com
              </a>
            </div>
            <div className="vela-faq-list">
              {faqs.map(({ question, answer }) => (
                <details key={question}>
                  <summary>
                    {question}
                    <span>+</span>
                  </summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="vela-final-cta">
          <div className="container vela-final-inner">
            <div>
              <span>READY WHEN YOU ARE</span>
              <h2>Book your next refresh in under two minutes.</h2>
            </div>
            <Link to={primaryAction.to} className="vela-btn vela-btn-light">
              {primaryAction.label} <ArrowRight size={17} />
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
