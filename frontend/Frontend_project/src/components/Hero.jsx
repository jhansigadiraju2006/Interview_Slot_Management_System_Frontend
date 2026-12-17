// Dark band at the top of each dashboard. The faint blocks echo calendar events.
export default function Hero({ greeting, title, actions, children }) {
  return (
    <section className="hero">
      <div className="hero-blocks" aria-hidden="true">
        <span style={{ top: '16%', right: '24%', width: 170, height: 46 }} className="hb hb-teal" />
        <span style={{ top: '40%', right: '31%', width: 210, height: 60 }} className="hb hb-coral" />
        <span style={{ top: '30%', right: '14%', width: 120, height: 34 }} className="hb hb-line" />
        <span style={{ top: '60%', right: '12%', width: 150, height: 36 }} className="hb hb-teal" />
      </div>
      <div className="hero-inner">
        <div className="hero-text">
          <p className="hero-greet">{greeting}</p>
          <h1 className="hero-title">{title}</h1>
          {children}
        </div>
        {actions && <div className="hero-actions">{actions}</div>}
      </div>
    </section>
  );
}
