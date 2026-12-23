import { hhmm, longDate, toDate } from './utils.js';

export const Chip = ({ status }) => <span className={`chip ${status}`}>{status.toLowerCase()}</span>;

export function Ticket({ date, startTime, endTime, recruiterName, children }) {
  const d = toDate(date);
  return (
    <li className="ticket">
      <div className="stub">
        <span className="dow">{d.toLocaleDateString('en-IN', { weekday: 'short' })}</span>
        <span className="day">{d.getDate()}</span>
        <span className="mon">{d.toLocaleDateString('en-IN', { month: 'short' })}</span>
      </div>
      <div className="info">
        <strong>{hhmm(startTime)} – {hhmm(endTime)}</strong>
        <span className="muted">{longDate(date)}{recruiterName ? ` · with ${recruiterName}` : ''}</span>
      </div>
      <div className="act">{children}</div>
    </li>
  );
}
