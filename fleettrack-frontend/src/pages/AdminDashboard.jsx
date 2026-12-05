import { useEffect, useState } from 'react';
import Alert from '../components/Alert';
import BookingsPanel from './admin/BookingsPanel';
import PackagesPanel from './admin/PackagesPanel';

const TABS = [
  { id: 'packages', label: 'Service packages' },
  { id: 'bookings', label: 'Customer bookings' },
];

export default function AdminDashboard() {
  const [tab, setTab] = useState('packages');
  const [note, setNote] = useState(null); // { type, message }

  useEffect(() => {
    if (note?.type !== 'success') return undefined;
    const t = setTimeout(() => setNote(null), 4000);
    return () => clearTimeout(t);
  }, [note]);

  return (
    <div className="container page">
      <div className="page-head">
        <h1>Admin dashboard</h1>
        <p className="muted">Manage the price list and move customer vehicles through the workshop.</p>
      </div>

      {note && <Alert type={note.type} onClose={() => setNote(null)}>{note.message}</Alert>}

      <div className="tabs" role="tablist" aria-label="Admin sections">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls={`panel-${t.id}`}
            className="tab"
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <section role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        {tab === 'packages' ? <PackagesPanel onNotify={setNote} /> : <BookingsPanel onNotify={setNote} />}
      </section>
    </div>
  );
}
