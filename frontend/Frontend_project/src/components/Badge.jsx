const LABELS = {
  AVAILABLE: 'Available',
  BOOKED: 'Booked',
  ACTIVE: 'Active',
  CANCELLED: 'Cancelled',
  COMPLETED: 'Completed',
  PAST: 'Past',
};

export default function Badge({ status }) {
  return (
    <span className={`badge badge-${status.toLowerCase()}`}>
      <span className="badge-dot" aria-hidden="true" />
      {LABELS[status] || status}
    </span>
  );
}
