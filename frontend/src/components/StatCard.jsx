import Icon from './Icons.jsx';

// Presentational stat tile. `tone` picks the accent colour from CSS variables.
export default function StatCard({ icon, label, value, tone = 'forest' }) {
  return (
    <div className={`stat tone-${tone}`}>
      <span className="stat-icon"><Icon name={icon} size={22} /></span>
      <div>
        <div className="stat-label">{label}</div>
        <div className="stat-value">{value}</div>
      </div>
    </div>
  );
}
