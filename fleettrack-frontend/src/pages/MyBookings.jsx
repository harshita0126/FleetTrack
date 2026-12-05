import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { bookingsApi, getErrorMessage } from '../api';
import Alert from '../components/Alert';
import PlateTag from '../components/PlateTag';
import ProgressRail from '../components/ProgressRail';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { ONGOING_STATUSES, formatDate, formatPrice } from '../constants';

const REFRESH_MS = 10000;

function JobCard({ booking }) {
  return (
    <li className="jobcard">
      <div className="jobcard-head">
        <div>
          <p className="jobcard-no">Job card #{booking.id}</p>
          <h3>{booking.serviceTitle || `Service #${booking.serviceId}`}</h3>
        </div>
        <StatusBadge status={booking.status} />
      </div>

      <div className="jobcard-body">
        <div className="jobcard-vehicle">
          <PlateTag number={booking.vehicleNumber} />
          <span>{booking.vehicleModel}</span>
        </div>
        <dl className="facts facts-inline">
          <div><dt>Date</dt><dd>{formatDate(booking.bookingDate)}</dd></div>
          <div><dt>Slot</dt><dd>{booking.timeSlot}</dd></div>
          <div><dt>Total</dt><dd>{formatPrice(booking.totalAmount)}</dd></div>
        </dl>
      </div>

      <ProgressRail status={booking.status} />
    </li>
  );
}

export default function MyBookings() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const data = await bookingsApi.forUser(user.userId);
      setBookings(data);
      setError('');
    } catch (err) {
      // A failed background refresh should not replace what is already on screen
      if (!silent) setError(getErrorMessage(err, 'Could not load your bookings.'));
    } finally {
      if (!silent) setLoading(false);
    }
  }, [user.userId]);

  useEffect(() => {
    load();
    // Keep the page live: admin status changes show up without a manual refresh
    const id = setInterval(() => {
      if (document.visibilityState === 'visible') load(true);
    }, REFRESH_MS);
    return () => clearInterval(id);
  }, [load]);

  const ongoing = bookings.filter((b) => ONGOING_STATUSES.includes(b.status));
  const past = bookings.filter((b) => !ONGOING_STATUSES.includes(b.status));

  return (
    <div className="container page">
      <div className="page-head page-head-row">
        <div>
          <h1>My bookings</h1>
          <p className="muted">This page refreshes by itself every 10 seconds.</p>
        </div>
        <button type="button" className="btn btn-quiet" onClick={() => load()} disabled={loading}>
          Refresh now
        </button>
      </div>

      {error && <Alert type="error">{error}</Alert>}
      {loading && <p className="state-msg" aria-live="polite">Loading your bookings...</p>}

      {!loading && !error && bookings.length === 0 && (
        <div className="empty">
          <p>You have no bookings yet. Pick a package from the price list to book your first service.</p>
          <Link to="/" className="btn btn-primary">Browse services</Link>
        </div>
      )}

      {ongoing.length > 0 && (
        <section aria-labelledby="ongoing-h">
          <h2 id="ongoing-h" className="section-title">Ongoing</h2>
          <ul className="jobcards">{ongoing.map((b) => <JobCard key={b.id} booking={b} />)}</ul>
        </section>
      )}

      {past.length > 0 && (
        <section aria-labelledby="past-h">
          <h2 id="past-h" className="section-title">Past</h2>
          <ul className="jobcards">{past.map((b) => <JobCard key={b.id} booking={b} />)}</ul>
        </section>
      )}
    </div>
  );
}
