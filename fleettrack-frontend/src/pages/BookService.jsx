import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { bookingsApi, getErrorMessage, getFieldErrors, servicesApi } from '../api';
import Alert from '../components/Alert';
import Field from '../components/Field';
import PlateTag from '../components/PlateTag';
import { TIME_SLOTS, VEHICLE_LABELS, formatDate, formatPrice, todayISO } from '../constants';

function validate(v) {
  const e = {};
  if (!/^[A-Za-z0-9 -]{6,13}$/.test(v.vehicleNumber.trim())) {
    e.vehicleNumber = 'Enter a valid vehicle number, for example MP04AB1234';
  }
  if (!v.vehicleModel.trim()) e.vehicleModel = 'Enter the vehicle model, for example Honda City';
  else if (v.vehicleModel.trim().length > 100) e.vehicleModel = 'Use 100 characters or fewer';
  if (!v.bookingDate) e.bookingDate = 'Choose a date';
  else if (v.bookingDate < todayISO()) e.bookingDate = 'The date cannot be in the past';
  if (!v.timeSlot) e.timeSlot = 'Choose a time slot';
  return e;
}

export default function BookService() {
  const { serviceId } = useParams();

  const [pkg, setPkg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [values, setValues] = useState({ vehicleNumber: '', vehicleModel: '', bookingDate: '', timeSlot: '' });
  const [errors, setErrors] = useState({});
  const [alert, setAlert] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setLoadError('');
    servicesApi
      .get(serviceId)
      .then((data) => { if (!cancelled) setPkg(data); })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(err.response?.status === 404
          ? 'This service package does not exist any more.'
          : getErrorMessage(err, 'Could not load this service package.'));
      })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [serviceId]);

  const set = (name) => (e) => {
    setValues((v) => ({ ...v, [name]: e.target.value }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: undefined }));
  };

  async function handleSubmit(e) {
    e.preventDefault();
    setAlert(null);

    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) {
      setAlert({ type: 'error', message: 'Please fix the highlighted fields and try again.' });
      return;
    }

    setSubmitting(true);
    try {
      const booking = await bookingsApi.create({
        serviceId: Number(serviceId),
        vehicleNumber: values.vehicleNumber.trim(),
        vehicleModel: values.vehicleModel.trim(),
        bookingDate: values.bookingDate,
        timeSlot: values.timeSlot,
      });
      setConfirmation(booking);
    } catch (err) {
      const fieldErrors = getFieldErrors(err);
      if (Object.keys(fieldErrors).length) {
        setErrors(fieldErrors);
        setAlert({ type: 'error', message: 'Please fix the highlighted fields and try again.' });
      } else {
        setAlert({ type: 'error', message: getErrorMessage(err, 'Could not create the booking.') });
      }
    } finally {
      setSubmitting(false);
    }
  }

  function bookAnother() {
    setConfirmation(null);
    setValues({ vehicleNumber: '', vehicleModel: '', bookingDate: '', timeSlot: '' });
    setErrors({});
    setAlert(null);
  }

  if (loading) return <div className="container page"><p className="state-msg" aria-live="polite">Loading service...</p></div>;

  if (loadError) {
    return (
      <div className="container page narrow">
        <Alert type="error">{loadError}</Alert>
        <Link to="/" className="btn btn-quiet">Back to the price list</Link>
      </div>
    );
  }

  const describe = (name) => (errors[name] ? `${name}-error` : undefined);

  return (
    <div className="container page">
      <p className="crumb"><Link to="/">Price list</Link> / Book a service</p>
      <h1>Book {pkg.title}</h1>

      <div className="book-layout">
        <div>
          {confirmation ? (
            <>
              <Alert type="success">
                Booking confirmed. Your job card number is #{confirmation.id}.
              </Alert>
              <div className="panel">
                <h2>What happens next</h2>
                <p>
                  Bring <PlateTag number={confirmation.vehicleNumber} /> to the service centre on{' '}
                  <strong>{formatDate(confirmation.bookingDate)}</strong> between{' '}
                  <strong>{confirmation.timeSlot}</strong>. The total is{' '}
                  <strong>{formatPrice(confirmation.totalAmount)}</strong>.
                </p>
                <div className="btn-row">
                  <Link to="/my-bookings" className="btn btn-primary">View my bookings</Link>
                  <button type="button" className="btn btn-quiet" onClick={bookAnother}>Book another vehicle</button>
                </div>
              </div>
            </>
          ) : pkg.active === false ? (
            <>
              <Alert type="error">This package is not available right now.</Alert>
              <Link to="/" className="btn btn-quiet">Choose another package</Link>
            </>
          ) : (
            <form className="panel" onSubmit={handleSubmit} noValidate>
              <h2>Vehicle and slot</h2>

              {alert && <Alert type={alert.type} onClose={() => setAlert(null)}>{alert.message}</Alert>}

              <Field id="vehicleNumber" label="Vehicle number" error={errors.vehicleNumber} hint="For example MP04AB1234">
                <input id="vehicleNumber" autoComplete="off" value={values.vehicleNumber}
                  onChange={set('vehicleNumber')} maxLength={13}
                  aria-invalid={Boolean(errors.vehicleNumber)}
                  aria-describedby={errors.vehicleNumber ? 'vehicleNumber-error' : 'vehicleNumber-hint'} />
              </Field>

              <Field id="vehicleModel" label="Vehicle model" error={errors.vehicleModel}>
                <input id="vehicleModel" autoComplete="off" value={values.vehicleModel} onChange={set('vehicleModel')}
                  aria-invalid={Boolean(errors.vehicleModel)} aria-describedby={describe('vehicleModel')} />
              </Field>

              <div className="field-row">
                <Field id="bookingDate" label="Preferred date" error={errors.bookingDate}>
                  <input id="bookingDate" type="date" min={todayISO()} value={values.bookingDate}
                    onChange={set('bookingDate')} aria-invalid={Boolean(errors.bookingDate)}
                    aria-describedby={describe('bookingDate')} />
                </Field>

                <Field id="timeSlot" label="Time slot" error={errors.timeSlot}>
                  <select id="timeSlot" value={values.timeSlot} onChange={set('timeSlot')}
                    aria-invalid={Boolean(errors.timeSlot)} aria-describedby={describe('timeSlot')}>
                    <option value="">Select a slot</option>
                    {TIME_SLOTS.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </Field>
              </div>

              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Booking...' : 'Confirm booking'}
              </button>
            </form>
          )}
        </div>

        <aside className="panel summary" aria-label="Service summary">
          <h2>{pkg.title}</h2>
          {pkg.description && <p className="muted">{pkg.description}</p>}
          <dl className="facts">
            <div><dt>Vehicle type</dt><dd>{VEHICLE_LABELS[pkg.vehicleType] || pkg.vehicleType}</dd></div>
            <div><dt>Time needed</dt><dd>About {pkg.estimatedHours} {Number(pkg.estimatedHours) === 1 ? 'hour' : 'hours'}</dd></div>
          </dl>
          <p className="price price-lg">{formatPrice(pkg.price)}</p>
        </aside>
      </div>
    </div>
  );
}
