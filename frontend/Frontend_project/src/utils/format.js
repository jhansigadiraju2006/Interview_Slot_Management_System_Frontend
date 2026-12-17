const pad = (n) => String(n).padStart(2, '0');

export const dayKey = (value) => {
  const d = new Date(value);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const formatDay = (value) =>
  new Date(value).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

export const formatShortDate = (value) =>
  new Date(value).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });

export const formatTime = (value) =>
  new Date(value).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });

export const formatRange = (start, end) => `${formatTime(start)} – ${formatTime(end)}`;

export const formatDateTime = (value) => `${formatShortDate(value)}, ${formatTime(value)}`;

export const minutesBetween = (start, end) => Math.round((new Date(end) - new Date(start)) / 60000);

export const formatDuration = (mins) => {
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
};

// Value for <input type="datetime-local"> in the user's local time zone.
export const toInputValue = (value) => {
  const d = new Date(value);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

// datetime-local string -> ISO 8601 with the correct UTC offset for the backend.
export const fromInputValue = (value) => new Date(value).toISOString();

export const groupByDay = (items, getTime) => {
  const groups = new Map();
  items.forEach((item) => {
    const key = dayKey(getTime(item));
    if (!groups.has(key)) groups.set(key, { key, label: formatDay(getTime(item)), items: [] });
    groups.get(key).items.push(item);
  });
  return [...groups.values()];
};

export const monthShort = (value) => new Date(value).toLocaleDateString(undefined, { month: 'short' });
export const dayNumber = (value) => new Date(value).getDate();
export const weekdayLong = (value) => new Date(value).toLocaleDateString(undefined, { weekday: 'long' });
export const fullDate = (value) =>
  new Date(value).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });

export const greeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
};
