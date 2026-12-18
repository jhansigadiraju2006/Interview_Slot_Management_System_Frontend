import { useEffect } from 'react';
import Header from './components/Header.jsx';
import Loading from './components/Loading.jsx';
import RoleGate from './components/RoleGate.jsx';
import { useAuth } from './context/AuthContext.jsx';
import CandidateDashboard from './pages/CandidateDashboard.jsx';
import Login from './pages/Login.jsx';
import RecruiterDashboard from './pages/RecruiterDashboard.jsx';
import Register from './pages/Register.jsx';
import { navigate, useRoute } from './router.js';

const homeFor = (user) => (user.role === 'RECRUITER' ? '/recruiter' : '/candidate');

export default function App() {
  const { user, loading } = useAuth();
  const path = useRoute();

  // Keep the URL consistent with the session.
  useEffect(() => {
    if (loading) return;
    if (!user) {
      if (path !== '/login' && path !== '/register') navigate('/login', { replace: true });
    } else if (path === '/' || path === '/dashboard' || path === '/login' || path === '/register') {
      navigate(homeFor(user), { replace: true });
    }
  }, [loading, user, path]);

  if (loading) return <Loading label="Restoring your session" />;

  if (!user) return path === '/register' ? <Register /> : <Login />;

  return (
    <>
      <Header />
      {path === '/recruiter' && (
        <RoleGate allow={['RECRUITER']}>
          <RecruiterDashboard />
        </RoleGate>
      )}
      {path === '/candidate' && (
        <RoleGate allow={['CANDIDATE']}>
          <CandidateDashboard />
        </RoleGate>
      )}
      {!['/recruiter', '/candidate'].includes(path) && <Loading label="Opening your dashboard" />}
    </>
  );
}
