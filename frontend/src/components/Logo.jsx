import { Link } from 'react-router-dom';
import Icon from './Icons.jsx';

export default function Logo({ to = '/', light = false }) {
  return (
    <Link to={to} className={`logo ${light ? 'logo-light' : ''}`}>
      <span className="logo-mark"><Icon name="box" size={20} /></span>
      <span className="logo-text">Swift<em>Parcel</em></span>
    </Link>
  );
}
