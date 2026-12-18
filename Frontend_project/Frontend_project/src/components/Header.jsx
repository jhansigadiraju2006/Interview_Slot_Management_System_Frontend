import { useAuth } from '../context/AuthContext.jsx';
import Avatar from './Avatar.jsx';
import { LogoutIcon } from './Icons.jsx';

export default function Header() {
  const { user, logout } = useAuth();
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <a className="brand" href="#/dashboard">
          <span className="brand-mark" aria-hidden="true" />
          Interview slots
        </a>
        {user && (
          <div className="topbar-user">
            <Avatar name={user.name} size={34} />
            <div className="who">
              <span className="who-name">{user.name}</span>
              <span className="who-role">{user.role === 'RECRUITER' ? 'Recruiter' : 'Candidate'}</span>
            </div>
            <button type="button" className="btn btn-ghost" onClick={logout}>
              <LogoutIcon /> Log out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
