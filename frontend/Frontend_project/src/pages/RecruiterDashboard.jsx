import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client.js';
import Avatar from '../components/Avatar.jsx';
import Badge from '../components/Badge.jsx';
import Hero from '../components/Hero.jsx';
import { RefreshIcon } from '../components/Icons.jsx';
import Loading from '../components/Loading.jsx';
import SlotForm from '../components/SlotForm.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import {
  dayNumber,
  formatDateTime,
  formatDuration,
  formatRange,
  formatShortDate,
  formatTime,
  fullDate,
  greeting,
  groupByDay,
  minutesBetween,
  monthShort,
  weekdayLong,
} from '../utils/format.js';
import useAutoRefresh from '../utils/useAutoRefresh.js';

const SLOT_FILTERS = [
  ['', 'All'],
  ['AVAILABLE', 'Available'],
  ['BOOKED', 'Booked'],
];
const BOOKING_FILTERS = [
  ['', 'All'],
  ['ACTIVE', 'Active'],
  ['CANCELLED', 'Cancelled'],
  ['COMPLETED', 'Completed'],
];

export default function RecruiterDashboard() {
  const toast = useToast();
  const { user } = useAuth();
  const [tab, setTab] = useState('slots');
  const [slots, setSlots] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [slotFilter, setSlotFilter] = useState('');
  const [bookingFilter, setBookingFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [busyDelete, setBusyDelete] = useState(false);

  // Loaded unfiltered for the summary; the filters below are applied by the API.
  const [allSlots, setAllSlots] = useState([]);

  const load = useCallback(async () => {
    try {
      const [all, filtered, b] = await Promise.all([
        api.listSlots(),
        slotFilter ? api.listSlots(slotFilter) : null,
        api.recruiterBookings(bookingFilter),
      ]);
      setAllSlots(all.slots);
      setSlots(filtered ? filtered.slots : all.slots);
      setBookings(b.bookings);
      setLoadError('');
    } catch (err) {
      setLoadError(err.message);
    } finally {
      setLoading(false);
    }
  }, [slotFilter, bookingFilter]);

  useEffect(() => {
    load();
  }, [load]);

  useAutoRefresh(load);

  const createSlot = async (payload) => {
    await api.createSlot(payload); // errors surface inside the form
    toast.success('Slot created.');
    await load();
  };

  const updateSlot = async (id, payload) => {
    await api.updateSlot(id, payload);
    toast.success('Slot updated.');
    setEditingId(null);
    await load();
  };

  const deleteSlot = async (id) => {
    setBusyDelete(true);
    try {
      await api.deleteSlot(id);
      toast.success('Slot deleted.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyDelete(false);
      setDeletingId(null);
      await load();
    }
  };

  if (loading) return <Loading label="Loading your dashboard" />;

  const now = Date.now();
  const openCount = allSlots.filter((s) => s.status === 'AVAILABLE' && new Date(s.startTime) > now).length;
  const bookedCount = allSlots.filter((s) => s.status === 'BOOKED').length;
  const days = groupByDay(slots, (s) => s.startTime);

  const firstName = user.name.split(' ')[0];

  return (
    <main>
      <Hero
        greeting={`${greeting()}, ${firstName}`}
        title="Interview schedule"
        actions={
          <button type="button" className="btn btn-ghost" onClick={load}>
            <RefreshIcon /> Refresh
          </button>
        }
      >
        <div className="stats">
          <div className="stat">
            <strong>{openCount}</strong>
            <span>open</span>
          </div>
          <div className="stat">
            <strong>{bookedCount}</strong>
            <span>booked</span>
          </div>
          <div className="stat">
            <strong>{allSlots.length}</strong>
            <span>total slots</span>
          </div>
        </div>
      </Hero>

      <div className="container overlap">
        {loadError && (
          <div className="notice notice-error" role="alert">
            {loadError}{' '}
            <button className="link-btn" onClick={load}>
              Try again
            </button>
          </div>
        )}

        <div className="tabs" role="tablist">
          <button role="tab" aria-selected={tab === 'slots'} className={tab === 'slots' ? 'tab is-active' : 'tab'} onClick={() => setTab('slots')}>
            Slots
          </button>
          <button role="tab" aria-selected={tab === 'bookings'} className={tab === 'bookings' ? 'tab is-active' : 'tab'} onClick={() => setTab('bookings')}>
            Candidate bookings <span className="count">{bookings.length}</span>
          </button>
        </div>

        {tab === 'slots' && (
          <div className="split">
            <aside className="split-side">
              <section className="panel" aria-labelledby="create-title">
                <h2 id="create-title" className="h3">
                  Create a slot
                </h2>
                <SlotForm submitLabel="Create slot" onSubmit={createSlot} />
              </section>
            </aside>

            <section className="split-main" aria-labelledby="my-slots-title">
              <div className="section-head">
                <h2 id="my-slots-title" className="h2">
                  Your slots
                </h2>
                <div className="filters" role="group" aria-label="Filter slots by status">
                  {SLOT_FILTERS.map(([value, label]) => (
                    <button key={label} className={slotFilter === value ? 'chip is-active' : 'chip'} onClick={() => setSlotFilter(value)}>
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {days.length === 0 ? (
                <p className="empty">No slots yet. Create your first slot with the form.</p>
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
                        {day.items.map((slot) => {
                          const isPast = slot.status === 'AVAILABLE' && new Date(slot.startTime) <= now;
                          const canEdit = slot.status === 'AVAILABLE' && !isPast;
                          const tone = isPast ? 'is-past' : slot.status === 'BOOKED' ? 'is-booked' : 'is-available';
                          if (editingId === slot._id) {
                            return (
                              <li className={`slot-row slot-edit-row ${tone}`} key={slot._id}>
                                <div className="slot-edit">
                                  <SlotForm
                                    initial={slot}
                                    submitLabel="Save changes"
                                    onSubmit={(payload) => updateSlot(slot._id, payload)}
                                    onCancel={() => setEditingId(null)}
                                  />
                                </div>
                              </li>
                            );
                          }
                          return (
                            <li className={`slot-row ${tone}`} key={slot._id}>
                              <div className="slot-top">
                                <strong className="time-big">{formatTime(slot.startTime)}</strong>
                                <Badge status={isPast ? 'PAST' : slot.status} />
                              </div>
                              <p className="slot-until muted">
                                Ends {formatTime(slot.endTime)} · {formatDuration(minutesBetween(slot.startTime, slot.endTime))}
                              </p>
                              <p className="slot-title">{slot.title || 'Interview'}</p>
                              {slot.status === 'BOOKED' && slot.bookedBy ? (
                                <div className="slot-meta">
                                  <Avatar name={slot.bookedBy.name} size={26} />
                                  <span>
                                    Booked by {slot.bookedBy.name}
                                    <br />
                                    <span className="muted small">{slot.bookedBy.email}</span>
                                  </span>
                                </div>
                              ) : (
                                slot.notes && <p className="slot-notes muted">{slot.notes}</p>
                              )}
                              <div className="slot-actions">
                                {deletingId === slot._id ? (
                                  <>
                                    <button className="btn btn-danger" onClick={() => deleteSlot(slot._id)} disabled={busyDelete}>
                                      {busyDelete ? 'Deleting…' : 'Delete slot'}
                                    </button>
                                    <button className="btn" onClick={() => setDeletingId(null)} disabled={busyDelete}>
                                      Keep
                                    </button>
                                  </>
                                ) : slot.status === 'AVAILABLE' ? (
                                  <>
                                    {canEdit && (
                                      <button className="btn" onClick={() => setEditingId(slot._id)}>
                                        Edit
                                      </button>
                                    )}
                                    <button className="btn btn-outline-danger" onClick={() => setDeletingId(slot._id)}>
                                      Delete
                                    </button>
                                  </>
                                ) : (
                                  <span className="muted small">Locked while booked</span>
                                )}
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  );
                })
              )}
            </section>
          </div>
        )}

        {tab === 'bookings' && (
          <section className="section" aria-labelledby="bookings-title">
            <div className="section-head">
              <h2 id="bookings-title" className="h2">
                Candidate bookings
              </h2>
              <div className="filters" role="group" aria-label="Filter bookings by status">
                {BOOKING_FILTERS.map(([value, label]) => (
                  <button key={label} className={bookingFilter === value ? 'chip is-active' : 'chip'} onClick={() => setBookingFilter(value)}>
                    {label}
                  </button>
                ))}
              </div>
            </div>
            {bookings.length === 0 ? (
              <p className="empty">No bookings yet. They appear here as candidates book your slots.</p>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Candidate</th>
                      <th>Interview</th>
                      <th>When</th>
                      <th>Status</th>
                      <th>Booked on</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map((b) => (
                      <tr key={b._id}>
                        <td>
                          <div className="person">
                            <Avatar name={b.candidate?.name || '?'} size={34} />
                            <div>
                              <strong>{b.candidate?.name}</strong>
                              <span className="muted small block">{b.candidate?.email}</span>
                            </div>
                          </div>
                        </td>
                        <td>{b.slot?.title || 'Interview'}</td>
                        <td>{b.slot ? `${formatShortDate(b.slot.startTime)}, ${formatRange(b.slot.startTime, b.slot.endTime)}` : '—'}</td>
                        <td>
                          <Badge status={b.status} />
                        </td>
                        <td>{formatDateTime(b.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
