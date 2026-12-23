import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';
import { Chip, Ticket } from '../components.jsx';
import { hasEnded, hhmm, longDate, stamp } from '../utils.js';

export default function CandidateDashboard({ toast }) {
  const [data, setData] = useState({ slots: [], history: [], active: null });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const [slots, history, active] = await Promise.all([
        api.availableSlots(),
        api.myBookings(),
        api.myActive().catch((e) => { if (e.status === 404) return null; throw e; }),
      ]);
      setData({ slots, history, active });
    } catch (e) { toast(e.message, 'err'); }
    setLoading(false);
  }, [toast]);

  useEffect(() => { load(); }, [load]);

  // Always reload, so a rejected booking (409) still shows the real database state.
  async function act(fn, done) {
    setBusy(true);
    try { await fn(); toast(done); } catch (e) { toast(e.message, 'err'); }
    await load();
    setBusy(false);
  }

  if (loading) return <p className="muted">Loading…</p>;
  const { slots, history, active } = data;
  const ended = active && hasEnded(active.slotDate, active.slotEndTime);
  const blocked = active && !ended;

  return (
    <>
      <section className={active ? 'panel highlight' : 'panel'}>
        <h2>Your interview</h2>
        {active ? (
          <>
            <ul className="tickets">
              <Ticket date={active.slotDate} startTime={active.slotStartTime} endTime={active.slotEndTime} recruiterName={active.recruiterName}>
                <Chip status={active.status} />
                {ended ? <span className="muted">This time has passed</span> : (
                  <button className="btn danger" disabled={busy}
                    onClick={() => window.confirm('Cancel this booking?') && act(() => api.cancelBooking(active.id), 'Booking cancelled')}>
                    Cancel booking
                  </button>
                )}
              </Ticket>
            </ul>
            <p className="muted small">Booked {stamp(active.bookedAt)}.</p>
          </>
        ) : <p className="muted">You have no active booking. Pick a slot below.</p>}
      </section>

      <section className="panel">
        <div className="panel-head"><h2>Available slots</h2>
          <button className="btn ghost" onClick={load}>Refresh</button></div>
        {blocked && <p className="notice">You can hold one active interview at a time. Cancel your current booking to book another slot.</p>}
        {slots.length ? (
          <ul className="tickets">
            {slots.map((s) => (
              <Ticket key={s.id} {...s}>
                <button className="btn primary" disabled={busy || blocked}
                  onClick={() => act(() => api.book(s.id), 'Slot booked')}>Book</button>
              </Ticket>
            ))}
          </ul>
        ) : <p className="empty">No open slots right now.</p>}
      </section>

      <section className="panel">
        <h2>Booking history</h2>
        {history.length ? (
          <div className="table-wrap"><table>
            <thead><tr><th>Interview</th><th>Recruiter</th><th>Booked</th><th>Status</th></tr></thead>
            <tbody>
              {history.map((b) => (
                <tr key={b.id}>
                  <td>{longDate(b.slotDate)}, {hhmm(b.slotStartTime)}–{hhmm(b.slotEndTime)}</td>
                  <td>{b.recruiterName}</td><td>{stamp(b.bookedAt)}</td><td><Chip status={b.status} /></td>
                </tr>
              ))}
            </tbody>
          </table></div>
        ) : <p className="empty">No bookings yet.</p>}
      </section>
    </>
  );
}
