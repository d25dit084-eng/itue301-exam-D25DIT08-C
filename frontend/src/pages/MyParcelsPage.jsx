import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import ParcelCard from '../components/ParcelCard.jsx';
import { STATUSES } from '../utils.js';
import Icon from '../components/Icons.jsx';
import StatCard from '../components/StatCard.jsx';

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await api('/parcels/my', { token });
        if (active) setParcels(data.parcels);
      } catch (err) {
        if (err.status === 401) { logout(); navigate('/'); return; }
        if (active) setError('Unable to load your parcels. Please try again.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleCancel = async (trackingId) => {
    const parcel = parcels.find((p) => p.trackingId === trackingId);
    if (!parcel || !window.confirm(`Cancel parcel ${trackingId}? This cannot be undone.`)) return;
    setNotice('');
    try {
      const data = await api(`/parcels/${parcel._id}/cancel`, { method: 'PATCH', token });
      setParcels((prev) => prev.map((p) => (p._id === parcel._id ? data.parcel : p)));
      setNotice(`Parcel ${trackingId} was cancelled.`);
    } catch (err) {
      if (err.status === 401) { logout(); navigate('/'); return; }
      setNotice(err.message);
    }
  };

  // derived at render time; full array stays in state
  const visible = filter === 'All' ? parcels : parcels.filter((p) => p.status === filter);

  const count = (st) => parcels.filter((p) => p.status === st).length;

  return (
    <main className="page">
      <span className="eyebrow"><Icon name="box" size={14} />My Parcels</span>
      <div className="page-head">
        <div>
          <h1>My <em>Parcels</em></h1>
          <p>Track and manage all your parcels in one place.</p>
        </div>
        <label className="toolbar">
          <span className="sr-only">Filter by status</span>
          <span className="input-wrap">
            <Icon name="filter" size={17} />
            <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Status">
              <option value="All">All</option>
              {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <Icon name="chevron" size={16} />
          </span>
        </label>
      </div>
      {!loading && !error && (
        <div className="stats">
          <StatCard icon="clipboard" label="Total" value={parcels.length} />
          <StatCard icon="box" tone="blue" label="Booked" value={count('booked')} />
          <StatCard icon="truck" tone="amber" label="In Transit" value={count('in-transit')} />
          <StatCard icon="send" tone="purple" label="Out for Delivery" value={count('out-for-delivery')} />
          <StatCard icon="check" tone="green" label="Delivered" value={count('delivered')} />
          <StatCard icon="xcircle" tone="red" label="Cancelled" value={count('cancelled')} />
        </div>
      )}
      {notice && <p className="success" role="status">{notice}</p>}
      {loading && <p className="loading" role="status">Loading your parcels…</p>}
      {!loading && error && <p className="error" role="alert">{error}</p>}
      {!loading && !error && parcels.length === 0 && (
        <p className="empty">You have no parcels yet. <Link to="/book">Book your first parcel</Link></p>
      )}
      {!loading && !error && parcels.length > 0 && visible.length === 0 && (
        <p className="empty">No parcels with status “{filter}”.</p>
      )}
      <div className="grid">
        {visible.map((p) => (
          <ParcelCard
            key={p._id}
            trackingId={p.trackingId}
            destinationCity={p.destinationCity}
            weightKg={p.weightKg}
            serviceType={p.serviceType}
            status={p.status}
            charge={p.charge}
            onCancel={handleCancel}
          />
        ))}
      </div>
    </main>
  );
}
