// Presentational: receives data + onCancel callback, never calls the API.
const STATUS_COLORS = {
  booked: '#2563eb',
  'in-transit': '#ea580c',
  'out-for-delivery': '#7c3aed',
  delivered: '#16a34a',
  cancelled: '#6b7280',
};

export default function ParcelCard({ trackingId, destinationCity, weightKg, serviceType, status, charge, onCancel }) {
  return (
    <article className="card parcel-card">
      <div className="parcel-top">
        <h3>{trackingId}</h3>
        <span className="pill" style={{ background: STATUS_COLORS[status] || '#6b7280' }}>{status}</span>
      </div>
      <dl>
        <div><dt>Destination</dt><dd>{destinationCity}</dd></div>
        <div><dt>Weight</dt><dd>{weightKg} kg</dd></div>
        <div>
          <dt>Service</dt>
          <dd>
            {serviceType}
            {serviceType === 'express' && <span className="tag-express">EXPRESS</span>}
          </dd>
        </div>
        <div><dt>Charge</dt><dd>₹{charge}</dd></div>
      </dl>
      {status === 'booked' && (
        <button className="btn btn-danger" onClick={() => onCancel(trackingId)}>Cancel</button>
      )}
    </article>
  );
}
