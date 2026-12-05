import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getErrorMessage, servicesApi } from '../api';
import Alert from '../components/Alert';
import { useAuth } from '../context/AuthContext';
import { VEHICLE_LABELS, VEHICLE_TYPES, formatPrice } from '../constants';

export default function Catalog() {
  const { isAdmin } = useAuth();

  const [type, setType] = useState('');
  const [keyword, setKeyword] = useState('');
  const [debounced, setDebounced] = useState('');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  // Wait until the user stops typing before calling the API
  useEffect(() => {
    const t = setTimeout(() => setDebounced(keyword.trim()), 300);
    return () => clearTimeout(t);
  }, [keyword]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    servicesApi
      .search({ vehicleType: type || undefined, keyword: debounced || undefined })
      .then((data) => { if (!cancelled) setItems(data); })
      .catch((err) => { if (!cancelled) setError(getErrorMessage(err, 'Could not load the service packages.')); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [type, debounced, reloadKey]);

  const filtersActive = Boolean(type || keyword);

  function clearFilters() {
    setType('');
    setKeyword('');
    setDebounced('');
  }

  return (
    <div className="container page">
      <div className="page-head">
        <h1>Service price list</h1>
        <p className="muted">
          Pick a package, choose a slot and follow your vehicle's job card until it is ready.
        </p>
      </div>

      <div className="toolbar">
        <div className="search">
          <label htmlFor="search" className="sr-only">Search packages</label>
          <input
            id="search"
            type="search"
            placeholder="Search packages, e.g. oil change"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
        </div>

        <div className="seg" role="group" aria-label="Filter by vehicle type">
          <button type="button" className="seg-btn" aria-pressed={type === ''} onClick={() => setType('')}>
            All
          </button>
          {VEHICLE_TYPES.map((t) => (
            <button
              key={t.value}
              type="button"
              className="seg-btn"
              aria-pressed={type === t.value}
              onClick={() => setType(t.value)}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <Alert type="error">
          {error}{' '}
          <button type="button" className="link-btn" onClick={() => setReloadKey((k) => k + 1)}>
            Try again
          </button>
        </Alert>
      )}

      {loading && <p className="state-msg" aria-live="polite">Loading packages...</p>}

      {!loading && !error && items.length === 0 && (
        <div className="empty">
          <p>
            {filtersActive
              ? 'No packages match your search.'
              : 'There are no service packages yet. Please check back soon.'}
          </p>
          {filtersActive && (
            <button type="button" className="btn btn-quiet" onClick={clearFilters}>
              Clear filters
            </button>
          )}
        </div>
      )}

      {!loading && items.length > 0 && (
        <ul className="rate-list">
          {items.map((p) => (
            <li key={p.id} className="rate-row">
              <div className="rate-main">
                <h2>{p.title}</h2>
                {p.description && <p className="muted">{p.description}</p>}
                <p className="rate-meta">
                  <span className="tag">{VEHICLE_LABELS[p.vehicleType] || p.vehicleType}</span>
                  <span>About {p.estimatedHours} {Number(p.estimatedHours) === 1 ? 'hour' : 'hours'}</span>
                </p>
              </div>
              <div className="rate-side">
                <p className="price">{formatPrice(p.price)}</p>
                {!isAdmin && (
                  <Link to={`/book/${p.id}`} className="btn btn-primary">
                    Book this service
                  </Link>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
