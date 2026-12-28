import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Sparkles, Search, MapPin, Tag, User, KeyRound, LogOut, CalendarDays, Home, Grid2x2, ChevronDown } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function CustomerLayout() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const [q, setQ] = useState('');
  const [menu, setMenu] = useState(false);

  useEffect(() => { setMenu(false); }, [loc.pathname]);

  const search = (e) => {
    e.preventDefault();
    nav(`/customer/services${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`);
  };
  const out = () => { logout(); nav('/'); };

  return (
    <div className="uc">
      <header className="uc-header">
        <div className="uc-head-inner">
          <Link to="/customer" className="brand"><Sparkles size={22} /> Vela Cleaning</Link>

          <button className="uc-loc" onClick={() => nav('/customer/addresses')} title="Manage addresses">
            <MapPin size={16} /> <span>{user.city || 'Add location'}</span> <ChevronDown size={14} />
          </button>

          <form className="uc-search" onSubmit={search}>
            <Search size={18} />
            <input placeholder="Search for 'sofa cleaning', 'tap repair'..." value={q} onChange={(e) => setQ(e.target.value)} />
          </form>

          <nav className="uc-nav">
            <NavLink to="/customer" end>Home</NavLink>
            <NavLink to="/customer/cleaning">Cleaning</NavLink>
            <NavLink to="/customer/maintenance">Repairs</NavLink>
            <NavLink to="/customer/bookings">Bookings</NavLink>
          </nav>

          <div className="uc-account">
            <button className="uc-avatar-btn" onClick={() => setMenu(!menu)}>
              <span className="avatar">{user.fullName?.[0]}</span>
            </button>
            {menu && (
              <>
                <div className="uc-overlay" onClick={() => setMenu(false)} />
                <div className="uc-dropdown">
                  <div className="uc-drop-head"><b>{user.fullName}</b><span>{user.email}</span></div>
                  <Link to="/customer/profile"><User size={16} /> My Profile</Link>
                  <Link to="/customer/bookings"><CalendarDays size={16} /> My Bookings</Link>
                  <Link to="/customer/addresses"><MapPin size={16} /> Saved Addresses</Link>
                  <Link to="/customer/offers"><Tag size={16} /> Offers and Discounts</Link>
                  <Link to="/customer/password"><KeyRound size={16} /> Change Password</Link>
                  <button onClick={out}><LogOut size={16} /> Logout</button>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="uc-main"><Outlet /></main>

      <nav className="uc-bottom">
        <NavLink to="/customer" end><Home size={20} /><span>Home</span></NavLink>
        <NavLink to="/customer/services"><Grid2x2 size={20} /><span>Services</span></NavLink>
        <NavLink to="/customer/bookings"><CalendarDays size={20} /><span>Bookings</span></NavLink>
        <NavLink to="/customer/profile"><User size={20} /><span>Account</span></NavLink>
      </nav>
    </div>
  );
}