const SAMPLE = [
  ['10:00 AM', 'Frontend round', 'Booked', 'is-booked'],
  ['11:00 AM', 'Backend round', 'Open', 'is-open'],
  ['12:00 PM', 'HR round', 'Open', 'is-open'],
];

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <main className="auth">
      <aside className="auth-aside">
        <a className="brand brand-light" href="#/login">
          <span className="brand-mark" aria-hidden="true" />
          Interview slots
        </a>
        <div className="auth-copy">
          <h2>Find a time that works for the interview.</h2>
          <p>Recruiters publish slots, candidates book one, and everyone sees the same schedule.</p>
        </div>
        <div className="mini-schedule" aria-hidden="true">
          {SAMPLE.map(([time, label, state, cls]) => (
            <div className={`mini-slot ${cls}`} key={time}>
              <span className="mini-time">{time}</span>
              <span className="mini-label">{label}</span>
              <span className="mini-state">{state}</span>
            </div>
          ))}
        </div>
      </aside>
      <section className="auth-main">
        <div className="auth-card">
          <h1 className="h1">{title}</h1>
          <p className="muted auth-sub">{subtitle}</p>
          {children}
          <p className="auth-footer">{footer}</p>
        </div>
      </section>
    </main>
  );
}
