import Icon from './Icons.jsx';
import StatusPill from './StatusPill.jsx';

// Presentational: receives data + onCancel callback, never calls the API.
export default function ParcelCard({ trackingId, destinationCity, weightKg, serviceType, status, charge, onCancel }) {
  return (
    <article className="card parcel-card">
      <div className="parcel-top">
        <h3><Icon name="box" size={18} />{trackingId}</h3>
        <StatusPill status={status} />
      </div>
      <dl>
        <div><dt><Icon name="pin" size={16} />Destination</dt><dd>{destinationCity}</dd></div>
        <div><dt><Icon name="scale" size={16} />Weight</dt><dd>{weightKg} kg</dd></div>
        <div>
          <dt><Icon name="layers" size={16} />Service</dt>
          <dd>
            <span style={{ textTransform: 'capitalize' }}>{serviceType}</span>
            {serviceType === 'express' && <span className="tag-express">EXPRESS</span>}
          </dd>
        </div>
        <div><dt><Icon name="rupee" size={16} />Charge</dt><dd>₹{charge}</dd></div>
      </dl>
      {status === 'booked' && (
        <button className="btn btn-danger btn-block" onClick={() => onCancel(trackingId)}>
          <Icon name="xcircle" size={17} />Cancel Parcel
        </button>
      )}
    </article>
  );
}
