import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { User, ShieldCheck, HardHat, ArrowLeft } from 'lucide-react';

const roles = [
  { key: 'customer', icon: User, title: 'Customer', desc: 'Book cleaning and property maintenance services.' },
  { key: 'owner', icon: ShieldCheck, title: 'Owner (Admin)', desc: 'Manage customers, employees, services, bookings, payments and reports.' },
  { key: 'employee', icon: HardHat, title: 'Employee', desc: 'View assigned jobs and update service status.' },
];

export default function RoleSelect() {
  const nav = useNavigate();
  const [searchParams] = useSearchParams();
  const returnTo = searchParams.get('returnTo');
  const loginTo = (role) => `/login/${role}${returnTo ? `?returnTo=${encodeURIComponent(returnTo)}` : ''}`;
  const registerTo = returnTo ? `/register?returnTo=${encodeURIComponent(returnTo)}` : '/register';
  return (
    <div className="auth-page">
      <div className="container">
        <Link to="/" className="back-link"><ArrowLeft size={16} /> Back to home</Link>
        <h1 className="center">Continue as</h1>
        <p className="center muted">Choose your role to login</p>
        <div className="grid-3 role-grid">
          {roles.map(({ key, icon: Icon, title, desc }) => (
            <button key={key} className="card role-card" onClick={() => nav(loginTo(key))}>
              <div className="icon-bubble big"><Icon size={34} /></div>
              <h3>{title}</h3><p>{desc}</p>
            </button>
          ))}
        </div>
        <p className="center muted">
          New customer? <Link to={registerTo}>Create an account</Link>
          <br />
          Employee? <Link to="/employee-signup">Sign up here</Link>
          <br />
          Owner? <Link to="/owner-signup">Sign up with setup code</Link>
        </p>
      </div>
    </div>
  );
}
