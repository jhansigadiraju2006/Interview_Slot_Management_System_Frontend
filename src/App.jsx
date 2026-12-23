import { useCallback, useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { session } from './api.js';
import { Chip } from './components.jsx';
import AuthPage from './pages/AuthPage.jsx';
import CandidateDashboard from './pages/CandidateDashboard.jsx';
import RecruiterDashboard from './pages/RecruiterDashboard.jsx';

export default function App() {
  const [user, setUser] = useState(() => session.get());
  const [toasts, setToasts] = useState([]);

  const toast = useCallback((msg, type = 'ok') => {
    const id = Math.random();
    setToasts((list) => [...list, { id, msg, type }]);
    setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 4500);
  }, []);

  const login = (data) => { session.set(data); setUser(data); };
  const logout = () => { session.clear(); setUser(null); };

  useEffect(() => {
    const expired = () => { setUser(null); toast('Your session expired. Please log in again.', 'err'); };
    window.addEventListener('auth:expired', expired);
    return () => window.removeEventListener('auth:expired', expired);
  }, [toast]);

  const home = !user ? '/login' : user.role === 'RECRUITER' ? '/recruiter' : '/candidate';

  // Role-based access: a view renders only for its own role, everything else is redirected.
  const guard = (role, page) => (user?.role !== role ? <Navigate to={home} replace /> : (
    <>
      <header className="top">
        <div className="brand">Interview Slots</div>
        <div className="who"><span>{user.name}</span><Chip status={user.role} />
          <button className="btn ghost" onClick={logout}>Log out</button></div>
      </header>
      <main className="page">{page}</main>
    </>
  ));
  const auth = (mode) => (user ? <Navigate to={home} replace />
    : <AuthPage key={mode} mode={mode} onAuth={login} toast={toast} />);

  return (
    <>
      <Routes>
        <Route path="/login" element={auth('login')} />
        <Route path="/register" element={auth('register')} />
        <Route path="/candidate" element={guard('CANDIDATE', <CandidateDashboard toast={toast} />)} />
        <Route path="/recruiter" element={guard('RECRUITER', <RecruiterDashboard toast={toast} />)} />
        <Route path="*" element={<Navigate to={home} replace />} />
      </Routes>
      <div id="toasts" aria-live="polite">
        {toasts.map((t) => <div key={t.id} className={`toast ${t.type}`}>{t.msg}</div>)}
      </div>
    </>
  );
}
