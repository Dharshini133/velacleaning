import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import api, { errMsg } from '../services/api';
import { useAuth } from '../context/AuthContext';

const localDateString = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const initialBookingDate = () => {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return localDateString(date);
};

export default function ServiceBookingForm({ service, onClose }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [date, setDate] = useState(initialBookingDate);
  const [slots, setSlots] = useState([]);
  const [slot, setSlot] = useState('');
  const [address, setAddress] = useState({
    line: user?.address || '',
    city: user?.city || '',
    pincode: user?.pincode || '',
  });
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [booking, setBooking] = useState(null);

  useEffect(() => {
    let active = true;
    setLoadingSlots(true);
    setSlots([]);
    setSlot('');
    setError('');
    api.get('/bookings/availability', { params: { serviceId: service._id, date } })
      .then(({ data }) => {
        if (active) setSlots((data.slots || []).filter((item) => item.available));
      })
      .catch((e) => {
        if (active) setError(errMsg(e));
      })
      .finally(() => {
        if (active) setLoadingSlots(false);
      });
    return () => { active = false; };
  }, [service._id, date]);

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const { data } = await api.post('/bookings', {
        serviceId: service._id,
        slotStart: slot,
        address: { label: 'Home', ...address },
      });
      setBooking(data.booking);
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setSubmitting(false);
    }
  };

  const maxDate = new Date();
  maxDate.setDate(maxDate.getDate() + 13);

  return (
    <div className="modal-bg" onClick={() => !submitting && onClose()}>
      <form className="modal" onClick={(event) => event.stopPropagation()} onSubmit={submit}>
        <button type="button" className="modal-x" aria-label="Close booking form" onClick={onClose}><X /></button>
        <h2>Book {service.name}</h2>
        {error && <div className="alert error">{error}</div>}
        {booking ? (
          <>
            <div className="alert ok">Booking placed successfully.</div>
            <p><b>Booking ID:</b> {booking.bookingId}</p>
            <p><b>Service:</b> {booking.serviceSnapshot?.name}</p>
            <p><b>Date:</b> {new Date(booking.scheduledStart).toLocaleDateString('en-IN')}</p>
            <p><b>Time:</b> {booking.timeSlotLabel}</p>
            <p><b>Total:</b> ₹{Number(booking.pricing?.total || 0).toLocaleString('en-IN')}</p>
            <button type="button" className="btn btn-primary" onClick={() => navigate('/customer/bookings')}>View my bookings</button>
          </>
        ) : (
          <>
            <p className="muted">Starting from ₹{service.startingPrice.toLocaleString('en-IN')}</p>
            <label htmlFor="service-booking-date">Choose a date</label>
            <input
              id="service-booking-date"
              type="date"
              required
              min={localDateString(new Date())}
              max={localDateString(maxDate)}
              value={date}
              onChange={(event) => setDate(event.target.value)}
            />
            <label htmlFor="service-booking-slot">Available time</label>
            <select id="service-booking-slot" required value={slot} disabled={loadingSlots || slots.length === 0} onChange={(event) => setSlot(event.target.value)}>
              <option value="">{loadingSlots ? 'Checking availability...' : slots.length ? 'Select a time slot' : 'No slots available'}</option>
              {slots.map((item) => (
                <option key={item.start} value={new Date(item.start).toISOString()}>{item.label}</option>
              ))}
            </select>
            {!loadingSlots && !error && slots.length === 0 && (
              <p className="muted" role="status">No employee is available for this date. Please try another date.</p>
            )}
            <label htmlFor="service-booking-address">Service address</label>
            <input
              id="service-booking-address"
              required
              maxLength={200}
              placeholder="House no, street, area"
              value={address.line}
              onChange={(event) => setAddress({ ...address, line: event.target.value })}
            />
            <div className="form-grid">
              <div>
                <label htmlFor="service-booking-city">City</label>
                <input id="service-booking-city" required value={address.city} onChange={(event) => setAddress({ ...address, city: event.target.value })} />
              </div>
              <div>
                <label htmlFor="service-booking-pincode">Pincode</label>
                <input id="service-booking-pincode" required inputMode="numeric" pattern="[0-9]{6}" maxLength={6} value={address.pincode} onChange={(event) => setAddress({ ...address, pincode: event.target.value })} />
              </div>
            </div>
            <button className="btn btn-primary btn-block" disabled={submitting || loadingSlots || !slot}>
              {submitting ? 'Placing booking...' : 'Confirm booking'}
            </button>
          </>
        )}
      </form>
    </div>
  );
}
