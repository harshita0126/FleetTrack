import { STATUS_META } from '../constants';

export default function StatusBadge({ status }) {
  const meta = STATUS_META[status] || { label: status, tone: 'cancelled' };
  return (
    <span className={`badge badge-${meta.tone}`}>
      <span className="badge-dot" aria-hidden="true" />
      {meta.label}
    </span>
  );
}
