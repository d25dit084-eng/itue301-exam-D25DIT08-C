import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { calculateCharge } from '../utils.js';
import Icon from '../components/Icons.jsx';

const FEATURES = [
  { icon: 'bolt', title: 'Quick Booking', text: 'Book your parcel in a few simple steps.' },
  { icon: 'tag', title: 'Transparent Pricing', text: 'See the charge before you confirm.' },
  { icon: 'pin', title: 'Real-time Tracking', text: 'Follow your parcel from hub to doorstep.' },
];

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
    <main className="page split">
      <section className="hero">
        <span className="eyebrow"><Icon name="send" size={14} />Book Parcel</span>
        <h1>Book Your Parcel <em>in Minutes</em></h1>
        <p className="lead">Choose a hub, tell us where it is going and we take care of the rest.</p>
        <div className="features stack">
          {FEATURES.map((f) => (
            <div className="feature" key={f.title}>
              <span className="ico"><Icon name={f.icon} size={22} /></span>
              <div><strong>{f.title}</strong><span>{f.text}</span></div>
            </div>
          ))}
        </div>
      </section>

      <section className="card auth-card">
        <h2>Parcel details</h2>
        <p className="sub">Fill in the details below to book.</p>
        {booked && (
          <div className="success" role="status">
            <strong>Parcel booked!</strong> Your tracking ID is <code>{booked.trackingId}</code>
            <div>Charge: ₹{booked.charge} · <Link to="/my-parcels">View my parcels</Link></div>
          </div>
        )}
        <form onSubmit={submit} noValidate>
          <label className="field"><span className="lbl">Origin hub</span>
            <span className="input-wrap">
              <Icon name="building" size={18} />
              <select name="originHubId" value={form.originHubId} onChange={set} disabled={hubsLoading}>
                <option value="">{hubsLoading ? 'Loading hubs…' : 'Select a hub'}</option>
                {hubs.map((h) => <option key={h._id} value={h._id}>{h.name} — {h.city}</option>)}
              </select>
              <Icon name="chevron" size={16} />
            </span>
          </label>
          <label className="field"><span className="lbl">Destination city</span>
            <span className="input-wrap"><Icon name="pin" size={18} /><input name="destinationCity" value={form.destinationCity} onChange={set} placeholder="e.g. Surat" /></span>
          </label>
          <label className="field"><span className="lbl">Weight (kg)</span>
            <span className="input-wrap"><Icon name="scale" size={18} /><input name="weightKg" type="number" min="0.1" max="30" step="0.1" value={form.weightKg} onChange={set} placeholder="0.1 – 30" /></span>
          </label>
          <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
            <legend className="field" style={{ marginBottom: '.4rem', padding: 0 }}>Service type</legend>
            <div className="options">
              <label className="option">
                <input type="radio" name="serviceType" value="standard" checked={form.serviceType === 'standard'} onChange={set} />
                <Icon name="truck" size={22} className="ico" /><span><b>Standard</b><small>3–5 days</small></span>
              </label>
              <label className="option">
                <input type="radio" name="serviceType" value="express" checked={form.serviceType === 'express'} onChange={set} />
                <Icon name="bolt" size={22} className="ico" /><span><b>Express (×1.5)</b><small>1–2 days</small></span>
              </label>
            </div>
          </fieldset>
          <p className="estimate">
            <span className="lbl">Estimated charge:<small>₹50 + ₹20 per kg</small></span>
            <strong>₹{estimate ?? '___'}</strong>
          </p>
          {error && <p className="error" role="alert">{error}</p>}
          <button className="btn btn-primary btn-block" disabled={submitting}>
            <Icon name="send" size={18} />{submitting ? 'Booking…' : 'Book Parcel'}
          </button>
        </form>
      </section>
    </main>
  );
}
