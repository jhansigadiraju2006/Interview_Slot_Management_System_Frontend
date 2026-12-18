import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { navigate } from '../router.js';
import AuthLayout from './AuthLayout.jsx';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Register() {
  const { register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'CANDIDATE' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    if (!busy) return setSlow(false);
    const t = setTimeout(() => setSlow(true), 4000);
    return () => clearTimeout(t);
  }, [busy]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim()) return setError('Enter your name.');
    if (!EMAIL_REGEX.test(form.email.trim())) return setError('Enter a valid email address.');
    if (form.password.length < 6) return setError('Password must be at least 6 characters.');
    setBusy(true);
    try {
      await register({ ...form, name: form.name.trim(), email: form.email.trim() });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      title="Create an account"
      subtitle="Choose how you will use the system."
      footer={
        <>
          Already registered? <a href="#/login">Log in</a>
        </>
      }
    >
      <form onSubmit={submit} noValidate>
        <fieldset className="role-pick">
          <legend>I am a</legend>
          {[
            ['CANDIDATE', 'Candidate', 'Book an interview slot'],
            ['RECRUITER', 'Recruiter', 'Publish slots and see bookings'],
          ].map(([value, label, hint]) => (
            <label key={value} className={`role-option ${form.role === value ? 'is-selected' : ''}`}>
              <input type="radio" name="role" value={value} checked={form.role === value} onChange={set('role')} />
              <span className="role-label">{label}</span>
              <span className="role-hint">{hint}</span>
            </label>
          ))}
        </fieldset>
        <label className="field">
          <span>Full name</span>
          <input type="text" autoComplete="name" value={form.name} onChange={set('name')} required />
        </label>
        <label className="field">
          <span>Email</span>
          <input type="email" autoComplete="email" value={form.email} onChange={set('email')} required />
        </label>
        <label className="field">
          <span>Password</span>
          <input
            type="password"
            autoComplete="new-password"
            minLength={6}
            value={form.password}
            onChange={set('password')}
            required
          />
          <small className="muted">At least 6 characters.</small>
        </label>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
          {busy ? 'Creating account…' : 'Create account'}
        </button>
        {slow && <p className="hint">The server is waking up after being idle. This can take up to a minute.</p>}
      </form>
    </AuthLayout>
  );
}
