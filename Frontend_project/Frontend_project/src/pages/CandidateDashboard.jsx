import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client.js';
import Avatar from '../components/Avatar.jsx';
import Badge from '../components/Badge.jsx';
import Hero from '../components/Hero.jsx';
import { CalendarIcon, MailIcon, RefreshIcon } from '../components/Icons.jsx';
import Loading from '../components/Loading.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import {
  dayNumber,
  formatDateTime,
  formatDuration,
  formatRange,
  formatTime,
  fullDate,
  greeting,
  groupByDay,
  minutesBetween,
  monthShort,
  weekdayLong,
} from '../utils/format.js';
import useAutoRefresh from '../utils/useAutoRefresh.js';

export default function CandidateDashboard() {
  const toast = useToast();
  const { user } = useAuth();
  const [slots, setSlots] = useState([]);
  const [active, setActive] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [busySlot, setBusySlot] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);

  // Everything shown here is read from the backend, so it always matches the database.
  const load = useCallback(async () => {
    try {
      const [s, a, h] = await Promise.all([api.listSlots(), api.myActiveBooking(), api.myBookings()]);
      setSlots(s.slots);
      setActive(a.booking);
      setHistory(h.bookings);
      setLoadError('');
    } catch (err) {
      setLoadError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useAutoRefresh(load);

  const book = async (slot) => {
    setBusySlot(slot._id);
    try {
      await api.createBooking(slot._id);
      toast.success('Interview slot booked.');
    } catch (err) {
      // 409 covers both "you already have an active slot" and "slot was just taken".
      toast.error(err.message);
    } finally {
      setBusySlot(null);
      await load();
    }
  };

  const cancel = async () => {
    setCancelling(true);
    try {
      await api.cancelBooking(active._id);
      toast.success('Booking cancelled. The slot is open again.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCancelling(false);
      setConfirmCancel(false);
      await load();
    }
  };

  if (loading) return <Loading label="Loading your dashboard" />;

  const days = groupByDay(slots, (s) => s.startTime);
  const pastBookings = history.filter((b) => b.status !== 'ACTIVE');
  const firstName = user.name.split(' ')[0];

  return (
    <main>
      <Hero
        greeting={`${greeting()}, ${firstName}`}
        title="Your interview"
        actions={
          <button type="button" className="btn btn-ghost" onClick={load}>
            <RefreshIcon /> Refresh
          </button>
        }
      />

      <div className="container overlap">
        {loadError && (
          <div className="notice notice-error" role="alert">
            {loadError}{' '}
            <button className="link-btn" onClick={load}>
              Try again
            </button>
          </div>
        )}

        <section className={`status-card ${active ? 'has-booking' : ''}`} aria-labelledby="status-title">
          <h2 id="status-title" className="card-label">
            Booking status
          </h2>
          {active ? (
            <div className="status-body">
              <div className="date-tile date-tile-lg" aria-hidden="true">
                <span className="dt-mon">{monthShort(active.slot?.startTime)}</span>
                <span className="dt-day">{dayNumber(active.slot?.startTime)}</span>
              </div>
              <div className="status-main">
                <p className="status-when">
                  {weekdayLong(active.slot?.startTime)}, {fullDate(active.slot?.startTime)}
                </p>
                <p className="status-range">{formatRange(active.slot?.startTime, active.slot?.endTime)}</p>
                <p className="status-line">
                  <Badge status={active.status} />
                  <span>{active.slot?.title || 'Interview'}</span>
                </p>
                {active.slot?.notes && <p className="muted">{active.slot.notes}</p>}
              </div>
              <div className="status-person">
                <span className="muted small">Your recruiter</span>
                <div className="person">
                  <Avatar name={active.recruiter?.name || '?'} size={38} />
                  <div>
                    <strong>{active.recruiter?.name}</strong>
                    <a className="person-mail" href={`mailto:${active.recruiter?.email}`}>
                      <MailIcon width={14} height={14} /> {active.recruiter?.email}
                    </a>
                  </div>
                </div>
              </div>
              <div className="status-actions">
                {confirmCancel ? (
                  <div className="confirm-row">
                    <span>Cancel this booking?</span>
                    <button className="btn btn-danger" onClick={cancel} disabled={cancelling}>
                      {cancelling ? 'Cancelling…' : 'Yes, cancel'}
                    </button>
                    <button className="btn" onClick={() => setConfirmCancel(false)} disabled={cancelling}>
                      Keep it
                    </button>
                  </div>
                ) : (
                  <button className="btn btn-outline-danger" onClick={() => setConfirmCancel(true)}>
                    Cancel booking
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="status-empty">
              <span className="empty-icon">
                <CalendarIcon width={22} height={22} />
              </span>
              <p>You have no active interview. Pick a time from the open slots below.</p>
            </div>
          )}
        </section>

        <section className="section" aria-labelledby="slots-title">
          <div className="section-head">
            <h2 id="slots-title" className="h2">
              Open slots
            </h2>
            <span className="count-pill">{slots.length} available</span>
          </div>
          {active && (
            <p className="notice notice-info">
              You can hold one active interview at a time. Cancel your current booking to choose a different slot.
            </p>
          )}
          {days.length === 0 ? (
            <p className="empty">No open slots right now. This page refreshes on its own when a recruiter adds more.</p>
          ) : (
            days.map((day) => {
              const first = day.items[0].startTime;
              return (
                <div className="day" key={day.key}>
                  <div className="day-head">
                    <div className="date-tile" aria-hidden="true">
                      <span className="dt-mon">{monthShort(first)}</span>
                      <span className="dt-day">{dayNumber(first)}</span>
                    </div>
                    <h3 className="day-title">
                      {weekdayLong(first)}
                      <span className="muted">{fullDate(first)}</span>
                    </h3>
                  </div>
                  <ul className="slot-list">
                    {day.items.map((slot) => (
                      <li className="slot-row" key={slot._id}>
                        <div className="slot-top">
                          <strong className="time-big">{formatTime(slot.startTime)}</strong>
                          <span className="duration">{formatDuration(minutesBetween(slot.startTime, slot.endTime))}</span>
                        </div>
                        <p className="slot-until muted">Ends {formatTime(slot.endTime)}</p>
                        <p className="slot-title">{slot.title || 'Interview'}</p>
                        <div className="slot-meta">
                          <Avatar name={slot.recruiter?.name || '?'} size={24} />
                          <span>{slot.recruiter?.name}</span>
                        </div>
                        {slot.notes && <p className="slot-notes muted">{slot.notes}</p>}
                        <button
                          className="btn btn-primary btn-block"
                          onClick={() => book(slot)}
                          disabled={Boolean(active) || busySlot !== null}
                          title={active ? 'Cancel your current booking first' : undefined}
                        >
                          {busySlot === slot._id ? 'Booking…' : 'Book this slot'}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })
          )}
        </section>

        <section className="section history" aria-labelledby="history-title">
          <div className="section-head">
            <h2 id="history-title" className="h2">
              Past bookings
            </h2>
          </div>
          {pastBookings.length === 0 ? (
            <p className="empty">Cancelled and completed bookings will appear here.</p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Interview</th>
                    <th>When</th>
                    <th>Recruiter</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {pastBookings.map((b) => (
                    <tr key={b._id}>
                      <td>{b.slot?.title || 'Interview'}</td>
                      <td>{b.slot ? formatDateTime(b.slot.startTime) : '—'}</td>
                      <td>{b.recruiter?.name}</td>
                      <td>
                        <Badge status={b.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
