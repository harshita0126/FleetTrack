import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { getErrorMessage, getFieldErrors } from '../api';
import Alert from '../components/Alert';
import Field from '../components/Field';
import { useAuth } from '../context/AuthContext';
import { homeFor } from '../constants';

export default function Login() {
  const { user, login } = useAuth();
  const location = useLocation();
  const from = location.state?.from?.pathname;

  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [alert, setAlert] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Already logged in (or just logged in): go back where they were headed.
  if (user) return <Navigate to={from && user.role === 'USER' ? from : homeFor(user.role)} replace />;

  const set = (name) => (e) => {
    setValues((v) => ({ ...v, [name]: e.target.value }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: undefined }));
  };

  function validate() {
    const found = {};
    if (!values.email.trim()) found.email = 'Enter your email address';
    else if (!/^\S+@\S+\.\S+$/.test(values.email.trim())) found.email = 'Enter a valid email address';
    if (!values.password) found.password = 'Enter your password';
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
      await login({ email: values.email.trim(), password: values.password });
    } catch (err) {
      const fieldErrors = getFieldErrors(err);
      if (Object.keys(fieldErrors).length) setErrors(fieldErrors);
      else setAlert({ type: 'error', message: getErrorMessage(err, 'Could not log in. Please try again.') });
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Log in</h1>
        <p className="muted">Use your FleetTrack account to book a service and follow your job card.</p>

        {alert && <Alert type={alert.type} onClose={() => setAlert(null)}>{alert.message}</Alert>}

        <form onSubmit={handleSubmit} noValidate>
          <Field id="email" label="Email" error={errors.email}>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={values.email}
              onChange={set('email')}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'email-error' : undefined}
            />
          </Field>

          <Field id="password" label="Password" error={errors.password}>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={values.password}
              onChange={set('password')}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? 'password-error' : undefined}
            />
          </Field>

          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? 'Logging in...' : 'Log in'}
          </button>
        </form>

        <p className="auth-switch">
          New to FleetTrack? <Link to="/register">Create an account</Link>
        </p>
      </div>
    </div>
  );
}
