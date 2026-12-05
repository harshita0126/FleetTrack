/**
 * Label + control + hint + error message.
 * The control (children) should use the same id and set aria-invalid / aria-describedby itself.
 */
export default function Field({ id, label, error, hint, children }) {
  return (
    <div className={error ? 'field has-error' : 'field'}>
      <label htmlFor={id}>{label}</label>
      {children}
      {hint && !error && <p className="field-hint" id={`${id}-hint`}>{hint}</p>}
      {error && <p className="field-error" id={`${id}-error`}>{error}</p>}
    </div>
  );
}
