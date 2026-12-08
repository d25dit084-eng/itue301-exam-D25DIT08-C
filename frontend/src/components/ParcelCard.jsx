// Presentational: receives data + onCancel callback, never calls the API.
const STATUS_COLORS = {
  booked: '#60a5fa',
  'in-transit': '#facc15',
  'out-for-delivery': '#a78bfa',
  delivered: '#4ade80',
  cancelled: '#f87171',
};

export default function ParcelCard({ trackingId, destinationCity, weightKg, serviceType, status, charge, onCancel }) {
  return (
    <article className="card parcel-card">
      <div className="parcel-top">
        <h3>{trackingId}</h3>
        <span className="pill" style={{ "--c": STATUS_COLORS[status] || "#6b7280" }}>{status}</span>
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
