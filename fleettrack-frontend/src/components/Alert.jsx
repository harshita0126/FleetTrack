/** type: 'success' | 'error' | 'info' */
export default function Alert({ type = 'info', onClose, children }) {
  return (
    <div className={`alert alert-${type}`} role={type === 'error' ? 'alert' : 'status'}>
      <div className="alert-body">{children}</div>
      {onClose && (
        <button type="button" className="alert-close" onClick={onClose} aria-label="Dismiss message">
          &times;
        </button>
      )}
    </div>
  );
}
