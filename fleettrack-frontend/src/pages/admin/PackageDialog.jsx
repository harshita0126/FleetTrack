import { useEffect, useRef, useState } from 'react';
import { getErrorMessage, getFieldErrors, servicesApi } from '../../api';
import Alert from '../../components/Alert';
import Field from '../../components/Field';
import { VEHICLE_TYPES } from '../../constants';

function toForm(p) {
  return {
    title: p?.title ?? '',
    vehicleType: p?.vehicleType ?? 'CAR',
    description: p?.description ?? '',
    estimatedHours: p?.estimatedHours != null ? String(p.estimatedHours) : '',
    price: p?.price != null ? String(p.price) : '',
    active: p?.active ?? true,
  };
}

function validate(v) {
  const e = {};
  if (!v.title.trim()) e.title = 'Enter a package title';
  else if (v.title.trim().length > 150) e.title = 'Use 150 characters or fewer';
  if (!v.vehicleType) e.vehicleType = 'Choose a vehicle type';
  if (v.description.length > 1000) e.description = 'Use 1000 characters or fewer';
  if (!(Number(v.estimatedHours) > 0)) e.estimatedHours = 'Enter the hours needed (more than 0)';
  if (!(Number(v.price) > 0)) e.price = 'Enter a price greater than 0';
  return e;
}

/** Add / edit form in a native <dialog>: it traps focus and closes with Esc by itself. */
export default function PackageDialog({ initial, onClose, onSaved }) {
  const ref = useRef(null);
  const [values, setValues] = useState(() => toForm(initial));
  const [errors, setErrors] = useState({});
  const [alert, setAlert] = useState(null);
  const [saving, setSaving] = useState(false);
  const editing = Boolean(initial);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const set = (name) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: undefined }));
  };

  async function handleSubmit(e) {
    e.preventDefault();
    setAlert(null);
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) return;

    const payload = {
      title: values.title.trim(),
      vehicleType: values.vehicleType,
      description: values.description.trim(),
      estimatedHours: Number(values.estimatedHours),
      price: Number(values.price),
      active: values.active,
    };

    setSaving(true);
    try {
      if (editing) await servicesApi.update(initial.id, payload);
      else await servicesApi.create(payload);
      onSaved(editing ? `Updated "${payload.title}".` : `Added "${payload.title}" to the price list.`);
    } catch (err) {
      const fieldErrors = getFieldErrors(err);
      if (Object.keys(fieldErrors).length) setErrors(fieldErrors);
      else setAlert({ type: 'error', message: getErrorMessage(err, 'Could not save the package.') });
      setSaving(false);
    }
  }

  const describe = (name) => (errors[name] ? `${name}-error` : undefined);

  return (
    <dialog ref={ref} className="dialog" onClose={onClose} aria-labelledby="pkg-dialog-title">
      <form onSubmit={handleSubmit} noValidate>
        <h2 id="pkg-dialog-title">{editing ? 'Edit service package' : 'Add service package'}</h2>

        {alert && <Alert type={alert.type} onClose={() => setAlert(null)}>{alert.message}</Alert>}

        <Field id="pkg-title" label="Title" error={errors.title}>
          <input id="pkg-title" value={values.title} onChange={set('title')}
            aria-invalid={Boolean(errors.title)} aria-describedby={errors.title ? 'title-error' : undefined} />
        </Field>

        <div className="field-row">
          <Field id="pkg-type" label="Vehicle type" error={errors.vehicleType}>
            <select id="pkg-type" value={values.vehicleType} onChange={set('vehicleType')}>
              {VEHICLE_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </Field>

          <Field id="pkg-hours" label="Hours needed" error={errors.estimatedHours}>
            <input id="pkg-hours" type="number" step="0.5" min="0" value={values.estimatedHours}
              onChange={set('estimatedHours')} aria-invalid={Boolean(errors.estimatedHours)}
              aria-describedby={describe('estimatedHours')} />
          </Field>

          <Field id="pkg-price" label="Price (INR)" error={errors.price}>
            <input id="pkg-price" type="number" step="0.01" min="0" value={values.price}
              onChange={set('price')} aria-invalid={Boolean(errors.price)} aria-describedby={describe('price')} />
          </Field>
        </div>

        <Field id="pkg-desc" label="Description" error={errors.description}>
          <textarea id="pkg-desc" rows={3} value={values.description} onChange={set('description')}
            aria-invalid={Boolean(errors.description)} aria-describedby={describe('description')} />
        </Field>

        <label className="check">
          <input type="checkbox" checked={values.active} onChange={set('active')} />
          Show this package to customers
        </label>

        <div className="btn-row">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : editing ? 'Save changes' : 'Add package'}
          </button>
          <button type="button" className="btn btn-quiet" onClick={() => ref.current?.close()} disabled={saving}>
            Cancel
          </button>
        </div>
      </form>
    </dialog>
  );
}
