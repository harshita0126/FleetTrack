import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { getErrorMessage, getFieldErrors } from '../api';
import Alert from '../components/Alert';
import Field from '../components/Field';
import { useAuth } from '../context/AuthContext';
import { homeFor } from '../constants';

export default function Register() {
  const { user, register } = useAuth();
  const location = useLocation();
  const from = location.state?.from?.pathname;

  const [values, setValues] = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [alert, setAlert] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to={from && user.role === 'USER' ? from : homeFor(user.role)} replace />;

  const set = (name) => (e) => {
    setValues((v) => ({ ...v, [name]: e.target.value }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: undefined }));
  };

  function validate() {
    const found = {};
    if (!values.name.trim()) found.name = 'Enter your full name';
    if (!values.email.trim()) found.email = 'Enter your email address';
    else if (!/^\S+@\S+\.\S+$/.test(values.email.trim())) found.email = 'Enter a valid email address';
    if (!/^\d{10}$/.test(values.phone.trim())) found.phone = 'Enter a 10-digit phone number';
    if (values.password.length < 6) found.password = 'Use at least 6 characters';
    if (values.confirm !== values.password) found.confirm = 'Passwords do not match';
    return found;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setAlert(null);
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) return;

    setSubmitting(true);
    try {
      await register({
        name: values.name.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
        password: values.password,
      });
    } catch (err) {
      const fieldErrors = getFieldErrors(err);
      if (Object.keys(fieldErrors).length) {
        setErrors(fieldErrors);
      } else if (err.response?.status === 409) {
        setErrors({ email: 'An account with this email already exists. Log in instead.' });
      } else {
        setAlert({ type: 'error', message: getErrorMessage(err, 'Could not create your account.') });
      }
      setSubmitting(false);
    }
  }

  const describe = (name) => (errors[name] ? `${name}-error` : undefined);

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Create your account</h1>
        <p className="muted">One account for all your vehicles and bookings.</p>

        {alert && <Alert type={alert.type} onClose={() => setAlert(null)}>{alert.message}</Alert>}

        <form onSubmit={handleSubmit} noValidate>
          <Field id="name" label="Full name" error={errors.name}>
            <input id="name" autoComplete="name" value={values.name} onChange={set('name')}
              aria-invalid={Boolean(errors.name)} aria-describedby={describe('name')} />
          </Field>

          <Field id="email" label="Email" error={errors.email}>
            <input id="email" type="email" autoComplete="email" value={values.email} onChange={set('email')}
              aria-invalid={Boolean(errors.email)} aria-describedby={describe('email')} />
          </Field>

          <Field id="phone" label="Phone number" error={errors.phone} hint="10 digits, without country code">
            <input id="phone" type="tel" inputMode="numeric" autoComplete="tel" maxLength={10}
              value={values.phone} onChange={set('phone')}
              aria-invalid={Boolean(errors.phone)} aria-describedby={describe('phone')} />
          </Field>

          <Field id="password" label="Password" error={errors.password} hint="At least 6 characters">
            <input id="password" type="password" autoComplete="new-password" value={values.password}
              onChange={set('password')} aria-invalid={Boolean(errors.password)} aria-describedby={describe('password')} />
          </Field>

          <Field id="confirm" label="Confirm password" error={errors.confirm}>
            <input id="confirm" type="password" autoComplete="new-password" value={values.confirm}
              onChange={set('confirm')} aria-invalid={Boolean(errors.confirm)} aria-describedby={describe('confirm')} />
          </Field>

          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="auth-switch">
          Already registered? <Link to="/login">Log in</Link>
        </p>
      </div>
    </div>
  );
}
