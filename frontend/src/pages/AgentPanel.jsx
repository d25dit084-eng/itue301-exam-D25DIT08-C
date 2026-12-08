import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import Logo from '../components/Logo.jsx';
import Icon from '../components/Icons.jsx';
import StatCard from '../components/StatCard.jsx';
import StatusPill from '../components/StatusPill.jsx';
import { STATUSES } from '../utils.js';

const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

export default function AgentPanel() {
  const { token, customer, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('parcels');
  const [parcels, setParcels] = useState([]);
  const [hubs, setHubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');
  const [picked, setPicked] = useState({}); // parcelId -> chosen next status

  const handleAuth = useCallback((err) => {
    if (err.status === 401) { logout(); navigate('/'); return true; }
    return false;
  }, [logout, navigate]);

  const loadHubs = useCallback(() => api('/hubs').then((d) => setHubs(d.hubs)).catch(() => setError('Unable to load hubs.')), []);

  useEffect(() => {
    api('/parcels', { token })
      .then((d) => setParcels(d.parcels))
      .catch((err) => { if (!handleAuth(err)) setError('Unable to load parcels.'); })
      .finally(() => setLoading(false));
    loadHubs();
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  const update = async (p) => {
    setError(''); setNotice('');
    try {
      const d = await api(`/parcels/${p._id}/status`, { method: 'PATCH', token });
      // keep the populated customer/hub objects the list endpoint returned
      setParcels((prev) => prev.map((x) => (x._id === p._id ? { ...x, ...d.parcel, customerId: x.customerId, originHubId: x.originHubId } : x)));
      setPicked((prev) => { const n = { ...prev }; delete n[p._id]; return n; });
      setNotice(`${p.trackingId} updated to ${d.parcel.status}.`);
    } catch (err) {
      if (!handleAuth(err)) setError(err.message);
    }
  };

  const toggleHub = async (h) => {
    setError(''); setNotice('');
    try {
      await api(`/hubs/${h._id}`, { method: 'PATCH', token });
      await loadHubs(); // refetch: cache was invalidated server-side
      setNotice(`${h.name} is now ${h.isOperational ? 'non-operational' : 'operational'}.`);
    } catch (err) {
      if (!handleAuth(err)) setError(err.message);
    }
  };

  const count = (st) => parcels.filter((p) => p.status === st).length;

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return parcels.filter((p) => (filter === 'All' || p.status === filter) && (!q || p.trackingId.toLowerCase().includes(q)));
  }, [parcels, query, filter]);

  return (
    <div className="agent-shell">
      <aside className="sidebar">
        <Logo to="/agent" light />
        <nav aria-label="Agent">
          <button className={tab === 'parcels' ? 'active' : ''} onClick={() => setTab('parcels')}><Icon name="grid" size={19} />Dashboard</button>
          <button className={tab === 'hubs' ? 'active' : ''} onClick={() => setTab('hubs')}><Icon name="building" size={19} />Hubs</button>
        </nav>
        <div className="side-foot">
          <small>{customer?.name} (agent)</small>
          <button onClick={() => { logout(); navigate('/'); }}><Icon name="logout" size={19} />Logout</button>
        </div>
      </aside>

      <main className="agent-main">
        <div className="agent-top">
          <div>
            <h1>Agent <em>Panel</em></h1>
            <p>Manage parcels, update delivery status and keep hubs running.</p>
          </div>
        </div>

        <div className="stats">
          <StatCard icon="clipboard" label="Total Parcels" value={parcels.length} />
          <StatCard icon="box" tone="blue" label="Booked" value={count('booked')} />
          <StatCard icon="truck" tone="amber" label="In Transit" value={count('in-transit')} />
          <StatCard icon="send" tone="purple" label="Out for Delivery" value={count('out-for-delivery')} />
          <StatCard icon="check" tone="green" label="Delivered" value={count('delivered')} />
          <StatCard icon="xcircle" tone="red" label="Cancelled" value={count('cancelled')} />
        </div>

        {notice && <p className="success" role="status">{notice}</p>}
        {error && <p className="error" role="alert">{error}</p>}
        {loading && <p className="loading" role="status">Loading parcels…</p>}

        {tab === 'parcels' && !loading && (
          <section className="card table-card">
            <div className="table-head">
              <h2>Parcel Management</h2>
              <div className="toolbar">
                <span className="input-wrap">
                  <Icon name="search" size={17} />
                  <input type="search" placeholder="Search by Tracking ID" aria-label="Search by Tracking ID" value={query} onChange={(e) => setQuery(e.target.value)} />
                </span>
                <span className="input-wrap">
                  <Icon name="filter" size={17} />
                  <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter by status">
                    <option value="All">All Status</option>
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <Icon name="chevron" size={16} />
                </span>
              </div>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Tracking ID</th><th>Customer</th><th>Destination</th><th>Weight</th><th>Service</th><th>Charge</th><th>Status</th><th>Update Status</th></tr>
                </thead>
                <tbody>
                  {visible.map((p) => {
                    const i = FLOW.indexOf(p.status);
                    const next = i >= 0 && i < FLOW.length - 1 ? FLOW[i + 1] : null;
                    const choice = picked[p._id] || p.status;
                    return (
                      <tr key={p._id}>
                        <td className="id">{p.trackingId}</td>
                        <td>{p.customerId?.name || '—'}{p.customerId?.email && <small>{p.customerId.email}</small>}</td>
                        <td>{p.destinationCity}</td>
                        <td>{p.weightKg} kg</td>
                        <td style={{ textTransform: 'capitalize' }}>{p.serviceType}{p.serviceType === 'express' && <span className="tag-express">EXPRESS</span>}</td>
                        <td>₹{p.charge}</td>
                        <td><StatusPill status={p.status} /></td>
                        <td>
                          {next ? (
                            <div className="row-actions">
                              <select aria-label={`New status for ${p.trackingId}`} value={choice} onChange={(e) => setPicked({ ...picked, [p._id]: e.target.value })}>
                                <option value={p.status}>{p.status}</option>
                                <option value={next}>{next}</option>
                              </select>
                              <button className="btn btn-primary btn-sm" disabled={choice === p.status} onClick={() => update(p)}>Update</button>
                            </div>
                          ) : '—'}
                        </td>
                      </tr>
                    );
                  })}
                  {visible.length === 0 && <tr><td colSpan="8" className="loading">No parcels match your search.</td></tr>}
                </tbody>
              </table>
            </div>
            <div className="table-foot">Showing {visible.length} of {parcels.length} parcels</div>
          </section>
        )}

        {tab === 'hubs' && !loading && (
          <section className="card table-card">
            <div className="table-head"><h2>Hubs</h2></div>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Name</th><th>City</th><th>Status</th><th>Action</th></tr></thead>
                <tbody>
                  {hubs.map((h) => (
                    <tr key={h._id}>
                      <td className="id">{h.name}</td>
                      <td>{h.city}</td>
                      <td><StatusPill status={h.isOperational ? 'delivered' : 'cancelled'} label={h.isOperational ? 'operational' : 'closed'} /></td>
                      <td><button className="btn btn-outline btn-sm" onClick={() => toggleHub(h)}>{h.isOperational ? 'Mark closed' : 'Mark operational'}</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
