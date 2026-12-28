import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Sparkles, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { dashboardPath } from './ProtectedRoute';

const links = [
  ['Home', 'home'],
  ['Services', 'cleaning'],
  ['Why Vela', 'why'],
  ['How It Works', 'how'],
  ['Reviews', 'testimonials'],
  ['FAQ', 'faq'],
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  const nav = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.pathname !== '/') return;

    const id = location.hash ? location.hash.slice(1) : 'home';
    const frame = requestAnimationFrame(() => {
      if (id === 'home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [location.pathname, location.hash]);

  useEffect(() => setOpen(false), [location.pathname, location.hash]);

  return (
    <header className="navbar">
      <div className="container nav-inner">
        <Link to={{ pathname: '/', hash: '#home' }} className="brand"><Sparkles size={24} /> Vela Cleaning</Link>
        <nav className={`nav-links ${open ? 'open' : ''}`}>
          {links.map(([t, id]) => (
            <Link
              key={t}
              to={{ pathname: '/', hash: `#${id}` }}
              className={
                (location.hash === `#${id}` || (id === 'home' && !location.hash))
                  ? 'active'
                  : ''
              }
              onClick={() => setOpen(false)}
            >
              {t}
            </Link>
          ))}
          <div className="nav-cta">
            {user ? (
              <button className="btn btn-primary" onClick={() => nav(dashboardPath(user.role))}>My Dashboard</button>
            ) : (
              <>
                <Link to="/login" className="btn btn-outline">Login</Link>
                <Link to="/login" className="btn btn-primary">Book Now</Link>
              </>
            )}
          </div>
        </nav>
        <button className="menu-btn" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
      </div>
    </header>
  );
}
