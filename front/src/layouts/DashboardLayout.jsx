import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Sparkles, LogOut, Menu } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

// menu = [{ to, label, icon: <Icon/> }]
export default function DashboardLayout({ title, menu }) {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  return (
    <div className="dash">
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="brand light"><Sparkles size={22} /> Vela Cleaning</div>
        <div className="side-title">{title}</div>
        <nav>
          {menu.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end onClick={() => setOpen(false)} className={({ isActive }) => (isActive ? 'active' : '')}>
              <Icon size={18} /> {label}
            </NavLink>
          ))}
        </nav>
        <button className="side-logout" onClick={() => { logout(); nav('/'); }}><LogOut size={18} /> Logout</button>
      </aside>
      <main className="dash-main">
        <div className="topbar">
          <button className="menu-btn show-mobile" onClick={() => setOpen(!open)}><Menu /></button>
          <h3>{title}</h3>
          <div className="avatar">{user?.fullName?.[0]}</div>
        </div>
        <div className="dash-content"><Outlet /></div>
      </main>
    </div>
  );
}
