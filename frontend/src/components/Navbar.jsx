import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    addToast('You have been logged out.', 'info');
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="navbar__brand">
        <svg width="28" height="28" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="32" height="32" rx="8" fill="#4f46e5" />
          <path d="M8 10h16M8 16h10M8 22h12" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
        <Link to="/dashboard" className="navbar__logo-text">MicroShop</Link>
      </div>

      <nav className="navbar__links">
        <Link to="/dashboard" className="navbar__link">Dashboard</Link>
      </nav>

      {user && (
        <div className="navbar__user">
          <div className="navbar__avatar" title={user.name}>
            {user.name?.charAt(0).toUpperCase()}
          </div>
          <div className="navbar__user-info">
            <span className="navbar__user-name">{user.name}</span>
            <span className="navbar__user-email">{user.email}</span>
          </div>
          <button className="btn btn--ghost btn--sm" onClick={handleLogout}>
            Logout
          </button>
        </div>
      )}
    </header>
  );
}
