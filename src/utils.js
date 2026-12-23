export const hhmm = (t) => String(t || '').slice(0, 5);
export const toDate = (d) => { const [y, m, day] = String(d).split('-').map(Number); return new Date(y, m - 1, day); };
export const longDate = (d) => toDate(d).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
export const todayIso = () => { const n = new Date(); return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`; };
export const hasEnded = (date, end) => new Date(`${date}T${hhmm(end)}:00`) < new Date();
export const stamp = (iso) => (iso ? new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '');
