// Colour theory: blue=booked, yellow=in-transit, purple=out-for-delivery, green=delivered, red=cancelled
export const STATUS_COLORS = {
  booked: '#2563eb',
  'in-transit': '#b7791f',
  'out-for-delivery': '#7c3aed',
  delivered: '#15803d',
  cancelled: '#b91c1c',
};

export default function StatusPill({ status, label }) {
  return (
    <span className="pill" style={{ '--c': STATUS_COLORS[status] || '#6b7280' }}>
      <i className="dot" />
      {label || status.replace(/-/g, ' ')}
    </span>
  );
}
