import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';

export default function AuthPage({ mode, onAuth, toast }) {
  const isLogin = mode === 'login';
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);
    try {
      const r = isLogin
        ? await api.login(f.email.trim(), f.password)
        : await api.register({ name: f.name.trim(), email: f.email.trim(), password: f.password, role: f.role });
      onAuth({ token: r.token, id: r.id, name: r.name, email: r.email, role: r.role });
    } catch (err) {
      toast(err.message, 'err');
      setBusy(false);
    }
  }

  return (
    <main className="auth">
      <section className="auth-card">
        <h1>Interview Slots</h1>
        <p className="muted">{isLogin ? 'Book or manage interview time in one place.' : 'Choose the role that matches what you need to do.'}</p>
        <h2>{isLogin ? 'Log in' : 'Create account'}</h2>
        <form className="stack" onSubmit={submit}>
          {!isLogin && <label>Full name<input name="name" required autoComplete="name" /></label>}
          <label>Email<input name="email" type="email" required autoComplete="email" /></label>
          <label>Password
            <input name="password" type="password" required minLength={isLogin ? undefined : 6}
              autoComplete={isLogin ? 'current-password' : 'new-password'} />
          </label>
          {!isLogin && (
            <fieldset className="roles">
              <legend>I am a</legend>
              <label className="radio"><input type="radio" name="role" value="CANDIDATE" defaultChecked /> Candidate <small>book an interview slot</small></label>
              <label className="radio"><input type="radio" name="role" value="RECRUITER" /> Recruiter <small>publish slots and see bookings</small></label>
            </fieldset>
          )}
          <button className="btn primary" type="submit" disabled={busy}>{isLogin ? 'Log in' : 'Create account'}</button>
        </form>
        <p className="alt">
          {isLogin ? <>New here? <Link to="/register">Create an account</Link></> : <>Already registered? <Link to="/login">Log in</Link></>}
        </p>
      </section>
    </main>
  );
}
