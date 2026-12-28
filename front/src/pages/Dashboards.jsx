import { useEffect, useState } from 'react';
import { LayoutDashboard, User, Briefcase, CalendarDays, Users, HardHat, Wrench,Sparkles, ClipboardList, MapPin, Tag, KeyRound  } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import api, { errMsg } from '../services/api';

const Stat = ({ label, value }) => <div className="card stat-card"><span>{label}</span><b>{value}</b></div>;

const Welcome = ({ extra, children }) => {
  const { user } = useAuth();
  return (
    <>
      <h2>Welcome, {user.fullName} 👋</h2>
      <p className="muted">{extra}</p>
      {children}
    </>
  );
};

const Soon = ({ name }) => <div className="card"><h3>{name}</h3><p className="muted">This module will be built in an upcoming phase.</p></div>;

/* ---------- Customer ---------- */
export const customerMenu = [
  { to: '/customer', label: 'Overview', icon: LayoutDashboard },
  
  { to: '/customer/bookings', label: 'My Bookings', icon: CalendarDays },
  { to: '/customer/profile', label: 'My Profile', icon: User },
    { to: '/customer/addresses', label: 'Saved Addresses', icon: MapPin },
  { to: '/customer/offers', label: 'Offers and Discounts', icon: Tag },
  { to: '/customer/profile', label: 'My Profile', icon: User },
  { to: '/customer/password', label: 'Change Password', icon: KeyRound },
    { to: '/customer/services', label: 'Browse Services', icon: ClipboardList },
  { to: '/customer/cleaning', label: 'Cleaning Services', icon: Sparkles },
  { to: '/customer/maintenance', label: 'Property Maintenance', icon: Wrench },
];
export { default as CustomerLayout } from '../layouts/CustomerLayout';
export { default as CustomerHome } from './CustomerHome';

export const CustomerBookings = () => <Soon name="My Bookings (Phase 7)" />;
export { default as Profile } from './ProfilePage';

/* ---------- Owner ---------- */
export const ownerMenu = [
  { to: '/owner', label: 'Overview', icon: LayoutDashboard },
    { to: '/owner/services', label: 'Services', icon: ClipboardList },
  { to: '/owner/employees', label: 'Employees', icon: HardHat },
  { to: '/owner/customers', label: 'Customers', icon: Users },
  { to: '/owner/bookings', label: 'Bookings', icon: Briefcase },
  { to: '/owner/profile', label: 'Admin Profile', icon: User },
    { to: '/owner/coupons', label: 'Discounts', icon: Tag },
  { to: '/owner/profile', label: 'Admin Profile', icon: User },
  { to: '/owner/password', label: 'Change Password', icon: KeyRound },
];
export const OwnerLayout = () => <DashboardLayout title="Owner Dashboard" menu={ownerMenu} />;
export function OwnerHome() {
  const [s, setS] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => { api.get('/admin/stats').then((r) => setS(r.data)).catch((e) => setErr(errMsg(e))); }, []);
  return (
    <Welcome extra="Business overview">
      {err && <div className="alert error">{err}</div>}
      {s && (
        <div className="grid-4">
          <Stat label="Total Customers" value={s.customers} /><Stat label="Total Employees" value={s.employees} />
          <Stat label="Total Services" value={s.services} /><Stat label="Total Bookings" value={s.bookings} />
          <Stat label="Pending" value={s.pending} /><Stat label="Completed" value={s.completed} />
          <Stat label="Total Revenue" value={`₹${s.revenue}`} />
        </div>
      )}
    </Welcome>
  );
}
export function OwnerEmployees() {
  const [list, setList] = useState([]);
  const [f, setF] = useState({ fullName: '', email: '', mobile: '' });
  const [msg, setMsg] = useState(''); const [err, setErr] = useState('');
  const load = () => api.get('/admin/employees').then((r) => setList(r.data.employees)).catch((x) => setErr(errMsg(x)));
  useEffect(() => { load(); }, []);
  const add = async (e) => {
    e.preventDefault(); setErr(''); setMsg('');
    try { const { data } = await api.post('/admin/employees', f); setMsg(data.message); setF({ fullName: '', email: '', mobile: '' }); load(); }
    catch (x) { setErr(errMsg(x)); }
  };
  const approve = async (id) => {
    setErr(''); setMsg('');
    try {
      const { data } = await api.patch(`/admin/employees/${id}/approve`);
      setMsg(data.message);
      load();
    } catch (x) { setErr(errMsg(x)); }
  };
  return (
    <>
      <form className="card" onSubmit={add}>
        <h3>Add Employee</h3>
        {msg && <div className="alert ok">{msg}</div>}{err && <div className="alert error">{err}</div>}
        <div className="form-grid">
          <input placeholder="Full name" required value={f.fullName} onChange={(e) => setF({ ...f, fullName: e.target.value })} />
          <input type="email" placeholder="Email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
          <input placeholder="Mobile" required maxLength={10} value={f.mobile} onChange={(e) => setF({ ...f, mobile: e.target.value })} />
        </div>
        <button className="btn btn-primary">Create Employee</button>
      </form>
      <div className="card" style={{ marginTop: 16 }}>
        <h3>Employees ({list.length})</h3>
        <div className="table-wrap"><table><thead><tr><th>Name</th><th>Email</th><th>Mobile</th><th>Account Status</th><th>Action</th></tr></thead>
          <tbody>{list.map((e) => (
            <tr key={e._id}>
              <td>{e.fullName}</td><td>{e.email}</td><td>{e.mobile}</td>
              <td>{e.approvalStatus === 'pending' ? 'Pending approval' : e.isActive ? 'Active' : 'Inactive'}</td>
              <td>{e.approvalStatus === 'pending' && <button className="btn btn-primary btn-sm" onClick={() => approve(e._id)}>Approve</button>}</td>
            </tr>
          ))}</tbody></table></div>
      </div>
    </>
  );
}
export const OwnerCustomers = () => <Soon name="Customer Management (Phase 8)" />;
export function OwnerBookings() {
  const [bookings, setBookings] = useState([]);
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setErr('');
    api.get('/admin/bookings', { params: { page, limit: 10, status: status || undefined } })
      .then(({ data }) => {
        if (!active) return;
        setBookings(data.bookings);
        setPages(Math.max(1, data.pages));
      })
      .catch((e) => {
        if (active) setErr(errMsg(e));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [page, status]);

  const money = (amount) => `₹${Number(amount || 0).toLocaleString('en-IN')}`;
  const date = (value) => value ? new Date(value).toLocaleDateString('en-IN') : '—';

  return (
    <>
      <div className="row-between">
        <div><h2>Bookings</h2><p className="muted">View customer bookings and assignment details.</p></div>
        <label>
          Status
          <select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}>
            <option value="">All statuses</option>
            {['Pending', 'Confirmed', 'Assigned', 'Accepted', 'In Progress', 'Completed', 'Cancelled', 'Rejected'].map((value) => (
              <option key={value} value={value}>{value}</option>
            ))}
          </select>
        </label>
      </div>
      {err && <div className="alert error">{err}</div>}
      <div className="card">
        {loading ? <p className="muted">Loading bookings...</p> : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Booking ID</th>
                  <th>Customer Name</th>
                  <th>Service Name</th>
                  <th>Booking Date</th>
                  <th>Preferred Time</th>
                  <th>Address</th>
                  <th>Total Amount</th>
                  <th>Booking Status</th>
                  <th>Assigned Employee</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((booking) => (
                  <tr key={booking._id}>
                    <td>{booking.bookingId}</td>
                    <td>{booking.customer?.fullName || '—'}</td>
                    <td>{booking.serviceSnapshot?.name || booking.service?.name || '—'}</td>
                    <td>{date(booking.scheduledStart)}</td>
                    <td>{booking.timeSlotLabel || (booking.scheduledStart ? new Date(booking.scheduledStart).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }) : '—')}</td>
                    <td>{[booking.address?.line, booking.address?.city, booking.address?.pincode].filter(Boolean).join(', ') || '—'}</td>
                    <td>{money(booking.pricing?.total)}</td>
                    <td><span className="tag">{booking.status}</span></td>
                    <td>{booking.assignedEmployee?.fullName || 'Not assigned'}</td>
                  </tr>
                ))}
                {!bookings.length && <tr><td colSpan="9" className="muted">No bookings found.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
        <div className="row-between" style={{ marginTop: 16 }}>
          <span className="muted">Page {page} of {pages}</span>
          <div className="actions">
            <button className="btn btn-outline btn-sm" disabled={loading || page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
            <button className="btn btn-outline btn-sm" disabled={loading || page >= pages} onClick={() => setPage(page + 1)}>Next</button>
          </div>
        </div>
      </div>
    </>
  );
}

/* ---------- Employee ---------- */
export const employeeMenu = [
  { to: '/employee', label: 'Overview', icon: LayoutDashboard },
  { to: '/employee/jobs', label: 'Assigned Jobs', icon: Briefcase },
  { to: '/employee/profile', label: 'My Profile', icon: User },
    { to: '/employee/profile', label: 'My Profile', icon: User },
  { to: '/employee/password', label: 'Change Password', icon: KeyRound },
];
export const EmployeeLayout = () => <DashboardLayout title="Employee Dashboard" menu={employeeMenu} />;
export const EmployeeHome = () => (
  <Welcome extra="Your jobs for today will appear here.">
    <div className="grid-4"><Stat label="New Requests" value="0" /><Stat label="In Progress" value="0" /><Stat label="Completed" value="0" /><Stat label="Earnings" value="₹0" /></div>
  </Welcome>
);
export const EmployeeJobs = () => <Soon name="Assigned Jobs (Phase 9)" />;
