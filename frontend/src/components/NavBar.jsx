import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function NavBar() {
  const { token, customer, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <Link to={!token ? '/' : role === 'agent' ? '/agent' : '/my-parcels'} className="brand">📦 SwiftParcel</Link>
      <nav>
        {!token && <NavLink to="/">Login</NavLink>}
        {token && role === 'customer' && (
          <>
            <NavLink to="/book">Book Parcel</NavLink>
            <NavLink to="/my-parcels">My Parcels</NavLink>
          </>
        )}
        {token && role === 'agent' && <NavLink to="/agent">Agent Panel</NavLink>}
      </nav>
      {token && (
        <div className="nav-user">
          <span>{customer?.name} <small>({role})</small></span>
          <button className="btn btn-ghost" onClick={handleLogout}>Logout</button>
        </div>
      )}
    </header>
  );
}
