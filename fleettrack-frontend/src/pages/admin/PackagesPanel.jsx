import { useCallback, useEffect, useState } from 'react';
import { getErrorMessage, servicesApi } from '../../api';
import Alert from '../../components/Alert';
import { VEHICLE_LABELS, formatPrice } from '../../constants';
import PackageDialog from './PackageDialog';

export default function PackagesPanel({ onNotify }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dialog, setDialog] = useState(null); // null | { initial }
  const [deletingId, setDeletingId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setItems(await servicesApi.list(true));
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load the service packages.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function handleDelete(p) {
    const ok = window.confirm(
      `Delete "${p.title}"? Existing bookings keep their saved package name. ` +
      'To hide it from customers without deleting it, edit it and untick "Show this package to customers".'
    );
    if (!ok) return;

    setDeletingId(p.id);
    try {
      await servicesApi.remove(p.id);
      onNotify({ type: 'success', message: `Deleted "${p.title}".` });
      await load();
    } catch (err) {
      onNotify({ type: 'error', message: getErrorMessage(err, 'Could not delete the package.') });
    } finally {
      setDeletingId(null);
    }
  }

  function handleSaved(message) {
    setDialog(null);
    onNotify({ type: 'success', message });
    load();
  }

  return (
    <div>
      <div className="panel-head">
        <h2>Service packages</h2>
        <button type="button" className="btn btn-primary" onClick={() => setDialog({ initial: null })}>
          Add package
        </button>
      </div>

      {error && <Alert type="error">{error}</Alert>}
      {loading && <p className="state-msg" aria-live="polite">Loading packages...</p>}

      {!loading && !error && items.length === 0 && (
        <div className="empty"><p>No packages yet. Add the first one to start taking bookings.</p></div>
      )}

      {!loading && items.length > 0 && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Package</th>
                <th scope="col">Vehicle</th>
                <th scope="col">Hours</th>
                <th scope="col">Price</th>
                <th scope="col">Visibility</th>
                <th scope="col"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {items.map((p) => (
                <tr key={p.id}>
                  <td>
                    <strong>{p.title}</strong>
                    {p.description && <div className="cell-sub">{p.description}</div>}
                  </td>
                  <td>{VEHICLE_LABELS[p.vehicleType] || p.vehicleType}</td>
                  <td>{p.estimatedHours}</td>
                  <td>{formatPrice(p.price)}</td>
                  <td>
                    <span className={p.active ? 'pill pill-on' : 'pill pill-off'}>
                      {p.active ? 'Visible' : 'Hidden'}
                    </span>
                  </td>
                  <td className="cell-actions">
                    <button type="button" className="btn btn-quiet btn-sm"
                      onClick={() => setDialog({ initial: p })} aria-label={`Edit ${p.title}`}>
                      Edit
                    </button>
                    <button type="button" className="btn btn-danger btn-sm"
                      onClick={() => handleDelete(p)} disabled={deletingId === p.id}
                      aria-label={`Delete ${p.title}`}>
                      {deletingId === p.id ? 'Deleting...' : 'Delete'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {dialog && (
        <PackageDialog initial={dialog.initial} onClose={() => setDialog(null)} onSaved={handleSaved} />
      )}
    </div>
  );
}
