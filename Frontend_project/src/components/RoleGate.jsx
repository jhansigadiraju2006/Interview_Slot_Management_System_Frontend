import { useAuth } from '../context/AuthContext.jsx';

// Frontend role-based access control. The backend enforces the same rules on every API.
export default function RoleGate({ allow, children }) {
  const { user } = useAuth();
  if (!user || !allow.includes(user.role)) {
    return (
      <main className="page narrow">
        <div className="notice notice-error">
          <h1 className="h2">Access denied</h1>
          <p>Your account does not have permission to view this page.</p>
          <a className="btn" href="#/dashboard">
            Go to my dashboard
          </a>
        </div>
      </main>
    );
  }
  return children;
}
