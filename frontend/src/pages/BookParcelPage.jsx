import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { calculateCharge } from '../utils.js';

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [form, setForm] = useState({ originHubId: '', destinationCity: '', weightKg: '', serviceType: 'standard' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [booked, setBooked] = useState(null);

  useEffect(() => {
    api('/hubs')
      .then((d) => setHubs(d.hubs.filter((h) => h.isOperational)))
      .catch(() => setError('Unable to load hubs. Please refresh.'))
      .finally(() => setHubsLoading(false));
  }, []);

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  // derived during render - NOT stored in state
  const estimate = calculateCharge(form.weightKg, form.serviceType);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    const w = Number(form.weightKg);
    if (!form.originHubId) return setError('Please choose an origin hub.');
    if (!form.destinationCity.trim()) return setError('Please enter a destination city.');
    if (!form.weightKg || Number.isNaN(w) || w < 0.1 || w > 30) return setError('Weight must be between 0.1 and 30 kg.');
    setSubmitting(true);
    try {
      const data = await api('/parcels', { method: 'POST', token, body: { ...form, weightKg: w } });
      setBooked(data.parcel);
      setForm({ originHubId: '', destinationCity: '', weightKg: '', serviceType: 'standard' });
    } catch (err) {
      if (err.status === 401) { logout(); navigate('/'); return; }
      setError(err.errors?.length ? err.errors.join(', ') : err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="page narrow">
      <div className="card">
        <h1>Book a parcel</h1>
        {booked && (
          <div className="success" role="status">
            <strong>Parcel booked!</strong> Your tracking ID is <code>{booked.trackingId}</code>
            <div>Charge: ₹{booked.charge} · <Link to="/my-parcels">View my parcels</Link></div>
          </div>
        )}
        <form onSubmit={submit} noValidate>
          <label>Origin hub
            <select name="originHubId" value={form.originHubId} onChange={set} disabled={hubsLoading}>
              <option value="">{hubsLoading ? 'Loading hubs…' : 'Select a hub'}</option>
              {hubs.map((h) => <option key={h._id} value={h._id}>{h.name} — {h.city}</option>)}
            </select>
          </label>
          <label>Destination city
            <input name="destinationCity" value={form.destinationCity} onChange={set} placeholder="e.g. Surat" />
          </label>
          <label>Weight (kg)
            <input name="weightKg" type="number" min="0.1" max="30" step="0.1" value={form.weightKg} onChange={set} placeholder="0.1 – 30" />
          </label>
          <fieldset>
            <legend>Service type</legend>
            <label className="radio"><input type="radio" name="serviceType" value="standard" checked={form.serviceType === 'standard'} onChange={set} /> Standard</label>
            <label className="radio"><input type="radio" name="serviceType" value="express" checked={form.serviceType === 'express'} onChange={set} /> Express (×1.5)</label>
          </fieldset>
          <p className="estimate"><span>Estimated charge:</span><strong>₹{estimate ?? "___"}</strong></p>
          {error && <p className="error" role="alert">{error}</p>}
          <button className="btn btn-primary" disabled={submitting}>{submitting ? 'Booking…' : 'Book parcel'}</button>
        </form>
      </div>
    </main>
  );
}
