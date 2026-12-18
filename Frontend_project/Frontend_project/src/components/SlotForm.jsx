import { useState } from 'react';
import { fromInputValue, toInputValue } from '../utils/format.js';

const HALF_HOUR = 30 * 60 * 1000;

const defaultStart = () => {
  const d = new Date(Date.now() + 60 * 60 * 1000);
  d.setMinutes(0, 0, 0);
  return toInputValue(d);
};

// Used for both creating and editing a slot.
export default function SlotForm({ initial, submitLabel, onSubmit, onCancel }) {
  const [start, setStart] = useState(initial ? toInputValue(initial.startTime) : defaultStart());
  const [end, setEnd] = useState(
    initial ? toInputValue(initial.endTime) : toInputValue(new Date(new Date(defaultStart()).getTime() + HALF_HOUR))
  );
  const [title, setTitle] = useState(initial?.title ?? '');
  const [notes, setNotes] = useState(initial?.notes ?? '');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const onStartChange = (value) => {
    // Keep the slot length when the start moves.
    if (start && end && value) {
      const length = new Date(end) - new Date(start);
      if (length > 0) setEnd(toInputValue(new Date(new Date(value).getTime() + length)));
    }
    setStart(value);
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!start || !end) return setError('Choose a start and end time.');
    if (new Date(start) <= new Date()) return setError('The start time must be in the future.');
    if (new Date(end) <= new Date(start)) return setError('The end time must be after the start time.');

    setSaving(true);
    try {
      await onSubmit({
        startTime: fromInputValue(start),
        endTime: fromInputValue(end),
        title: title.trim() || undefined,
        notes: notes.trim(),
      });
      if (!initial) {
        setTitle('');
        setNotes('');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="slot-form" onSubmit={submit} noValidate>
      <div className="form-row">
        <label className="field">
          <span>Starts</span>
          <input type="datetime-local" value={start} onChange={(e) => onStartChange(e.target.value)} required />
        </label>
        <label className="field">
          <span>Ends</span>
          <input type="datetime-local" value={end} onChange={(e) => setEnd(e.target.value)} required />
        </label>
      </div>
      <div className="form-row">
        <label className="field">
          <span>Title (optional)</span>
          <input
            type="text"
            value={title}
            maxLength={150}
            placeholder="Interview"
            onChange={(e) => setTitle(e.target.value)}
          />
        </label>
        <label className="field">
          <span>Notes (optional)</span>
          <input
            type="text"
            value={notes}
            maxLength={500}
            placeholder="Meeting link, room, topic…"
            onChange={(e) => setNotes(e.target.value)}
          />
        </label>
      </div>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Saving…' : submitLabel}
        </button>
        {onCancel && (
          <button type="button" className="btn" onClick={onCancel} disabled={saving}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
