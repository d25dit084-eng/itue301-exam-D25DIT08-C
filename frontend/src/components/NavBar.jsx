import { useEffect, useRef, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Logo from './Logo.jsx';
import Icon from './Icons.jsx';

// Top nav for signed-in customers. Login has no nav; the agent panel has its own sidebar.
export default function NavBar() {
  const { token, customer, role, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const close = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  if (!token || role !== 'customer') return null;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <Logo to="/my-parcels" />
      <nav aria-label="Main">
        <NavLink to="/book"><Icon name="send" size={17} />Book Parcel</NavLink>
        <NavLink to="/my-parcels"><Icon name="box" size={17} />My Parcels</NavLink>
      </nav>
      <div className="user-menu" ref={ref}>
        <button className="user-btn" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}>
          <span className="avatar">{customer?.name?.[0] || '?'}</span>
          <span className="uname">{customer?.name}</span>
          <Icon name="chevron" size={16} />
        </button>
        {open && (
          <div className="menu" role="menu">
            <small>{customer?.email}</small>
            <button role="menuitem" onClick={handleLogout}><Icon name="logout" size={17} />Logout</button>
          </div>
        )}
      </div>
    </header>
  );
}
