import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';
import { Chip, Ticket } from '../components.jsx';
import { hhmm, longDate, todayIso } from '../utils.js';

function SlotForm({ slot, submitLabel, className, onSave, children }) {
  async function submit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    if (await onSave(Object.fromEntries(new FormData(form)))) form.reset();
  }
  return (
    <form className={className} onSubmit={submit}>
      <label>Date<input type="date" name="date" min={todayIso()} defaultValue={slot?.date} required /></label>
      <label>Start<input type="time" name="startTime" defaultValue={hhmm(slot?.startTime)} required /></label>
      <label>End<input type="time" name="endTime" defaultValue={hhmm(slot?.endTime)} required /></label>
      {children}
      <button className="btn primary" type="submit">{submitLabel}</button>
    </form>
  );
}

export default function RecruiterDashboard({ toast }) {
  const [slots, setSlots] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [tab, setTab] = useState('slots');
  const [filter, setFilter] = useState('');
  const [editing, setEditing] = useState(null);

  const load = useCallback(async () => {
    try {
      const [s, b] = await Promise.all([api.mySlots(), api.allBookings(filter)]);
      setSlots(s);
      setBookings(b);
    } catch (e) { toast(e.message, 'err'); }
  }, [filter, toast]);

  useEffect(() => { load(); }, [load]);

  async function act(fn, done) {
    let ok = true;
    try { await fn(); toast(done); } catch (e) { toast(e.message, 'err'); ok = false; }
    await load();
    return ok;
  }

  return (
    <>
      <nav className="tabs" role="tablist">
        <button role="tab" aria-selected={tab === 'slots'} onClick={() => setTab('slots')}>Slots ({slots.length})</button>
        <button role="tab" aria-selected={tab === 'bookings'} onClick={() => setTab('bookings')}>Bookings ({bookings.length})</button>
      </nav>

      {tab === 'slots' ? (
        <>
          <section className="panel">
            <h2>Create a slot</h2>
            <SlotForm className="row-form" submitLabel="Add slot"
              onSave={(v) => act(() => api.createSlot(v), 'Slot created')} />
          </section>
          {editing && (
            <section className="panel highlight">
              <h2>Reschedule slot</h2>
              <SlotForm key={editing.id} slot={editing} className="row-form" submitLabel="Save changes"
                onSave={async (v) => { if (await act(() => api.updateSlot(editing.id, v), 'Slot rescheduled')) setEditing(null); }}>
                <button type="button" className="btn ghost" onClick={() => setEditing(null)}>Discard</button>
              </SlotForm>
            </section>
          )}
          <section className="panel">
            <h2>My slots</h2>
            {slots.length ? (
              <ul className="tickets">
                {slots.map((s) => (
                  <Ticket key={s.id} {...s}>
                    <Chip status={s.status} />
                    {s.status === 'AVAILABLE' && (
                      <>
                        <button className="btn ghost" onClick={() => setEditing(s)}>Reschedule</button>
                        <button className="btn danger-ghost"
                          onClick={() => window.confirm('Delete this slot?') && act(() => api.deleteSlot(s.id), 'Slot deleted')}>Delete</button>
                      </>
                    )}
                  </Ticket>
                ))}
              </ul>
            ) : <p className="empty">You have not created any slots yet.</p>}
          </section>
        </>
      ) : (
        <section className="panel">
          <div className="panel-head"><h2>Candidate bookings</h2>
            <label className="inline">Show
              <select value={filter} onChange={(e) => setFilter(e.target.value)}>
                <option value="">all</option>
                <option value="ACTIVE">active</option>
                <option value="CANCELLED">cancelled</option>
                <option value="COMPLETED">completed</option>
              </select>
            </label></div>
          {bookings.length ? (
            <div className="table-wrap"><table>
              <thead><tr><th>Candidate</th><th>Email</th><th>Interview</th><th>Recruiter</th><th>Status</th></tr></thead>
              <tbody>
                {bookings.map((b) => (
                  <tr key={b.id}>
                    <td>{b.candidateName}</td><td>{b.candidateEmail}</td>
                    <td>{longDate(b.slotDate)}, {hhmm(b.slotStartTime)}–{hhmm(b.slotEndTime)}</td>
                    <td>{b.recruiterName}</td><td><Chip status={b.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table></div>
          ) : <p className="empty">No bookings match this filter.</p>}
        </section>
      )}
    </>
  );
}
