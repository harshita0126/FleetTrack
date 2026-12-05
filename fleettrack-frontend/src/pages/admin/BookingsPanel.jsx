import { useCallback, useEffect, useState } from 'react';
import { bookingsApi, getErrorMessage } from '../../api';
import Alert from '../../components/Alert';
import PlateTag from '../../components/PlateTag';
import StatusBadge from '../../components/StatusBadge';
import { ALL_STATUSES, STATUS_META, allowedNextStatuses, formatDate, formatPrice } from '../../constants';

export default function BookingsPanel({ onNotify }) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setBookings(await bookingsApi.all());
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load the bookings.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function changeStatus(booking, status) {
    if (status === booking.status) return;
    if (status === 'CANCELLED' && !window.confirm(`Cancel job card #${booking.id}? This cannot be undone.`)) return;

    setUpdatingId(booking.id);
    try {
      const updated = await bookingsApi.updateStatus(booking.id, status);
      setBookings((list) => list.map((b) => (b.id === updated.id ? updated : b)));
      onNotify({ type: 'success', message: `Job card #${booking.id} is now ${STATUS_META[status].label.toLowerCase()}.` });
    } catch (err) {
      onNotify({ type: 'error', message: getErrorMessage(err, 'Could not update the status.') });
    } finally {
      setUpdatingId(null);
    }
  }

  const visible = filter ? bookings.filter((b) => b.status === filter) : bookings;

  return (
    <div>
      <div className="panel-head">
        <h2>Customer bookings</h2>
        <div className="panel-tools">
          <label htmlFor="status-filter" className="sr-only">Filter by status</label>
          <select id="status-filter" value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="">All statuses</option>
            {ALL_STATUSES.map((s) => <option key={s} value={s}>{STATUS_META[s].label}</option>)}
          </select>
          <button type="button" className="btn btn-quiet" onClick={load} disabled={loading}>Refresh</button>
        </div>
      </div>

      {error && <Alert type="error">{error}</Alert>}
      {loading && <p className="state-msg" aria-live="polite">Loading bookings...</p>}

      {!loading && !error && visible.length === 0 && (
        <div className="empty">
          <p>{filter ? 'No bookings have this status.' : 'No bookings yet. They will appear here as customers book.'}</p>
        </div>
      )}

      {!loading && visible.length > 0 && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Job card</th>
                <th scope="col">Vehicle</th>
                <th scope="col">Service</th>
                <th scope="col">Date and slot</th>
                <th scope="col">Total</th>
                <th scope="col">Status</th>
                <th scope="col">Update status</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((b) => {
                const next = allowedNextStatuses(b.status);
                return (
                  <tr key={b.id}>
                    <td>
                      <strong>#{b.id}</strong>
                      <div className="cell-sub">Customer {b.userId}</div>
                    </td>
                    <td>
                      <PlateTag number={b.vehicleNumber} />
                      <div className="cell-sub">{b.vehicleModel}</div>
                    </td>
                    <td>{b.serviceTitle || `Service #${b.serviceId}`}</td>
                    <td>
                      {formatDate(b.bookingDate)}
                      <div className="cell-sub">{b.timeSlot}</div>
                    </td>
                    <td>{formatPrice(b.totalAmount)}</td>
                    <td><StatusBadge status={b.status} /></td>
                    <td>
                      {next.length === 0 ? (
                        <span className="cell-sub">Final</span>
                      ) : (
                        <select
                          value={b.status}
                          onChange={(e) => changeStatus(b, e.target.value)}
                          disabled={updatingId === b.id}
                          aria-label={`Update status of job card ${b.id}`}
                        >
                          <option value={b.status}>{STATUS_META[b.status].label}</option>
                          {next.map((s) => <option key={s} value={s}>{STATUS_META[s].label}</option>)}
                        </select>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
