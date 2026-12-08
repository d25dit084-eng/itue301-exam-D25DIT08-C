import { useEffect, useState } from 'react';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

export default function AgentPanel() {
  const { token } = useAuth();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/parcels', { token })
      .then((d) => setParcels(d.parcels))
      .catch(() => setError('Unable to load parcels.'))
      .finally(() => setLoading(false));
  }, [token]);

  const advance = async (p) => {
    setError('');
    try {
      const d = await api(`/parcels/${p._id}/status`, { method: 'PATCH', token });
      setParcels((prev) => prev.map((x) => (x._id === p._id ? d.parcel : x)));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <main className="page">
      <h1>Agent Panel</h1>
      <p className="muted">Status updates — move a parcel forward one step at a time.</p>
      {loading && <p className="loading">Loading parcels…</p>}
      {error && <p className="error" role="alert">{error}</p>}
      <div className="table-wrap">
        <table>
          <thead><tr><th>Tracking ID</th><th>Destination</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            {parcels.map((p) => {
              const i = FLOW.indexOf(p.status);
              const next = i >= 0 && i < FLOW.length - 1 ? FLOW[i + 1] : null;
              return (
                <tr key={p._id}>
                  <td>{p.trackingId}</td><td>{p.destinationCity}</td><td>{p.status}</td>
                  <td>{next ? <button className="btn btn-primary btn-sm" onClick={() => advance(p)}>Mark {next}</button> : '—'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </main>
  );
}
