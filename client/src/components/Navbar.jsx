import { Link, useLocation, useNavigate } from 'react-router-dom';

export default function Navbar({ user, setUser }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    navigate('/');
  };

  return (
    <header className="navbar">
      <Link to="/" className="nav-brand serif">
        NorthTrip Guide
      </Link>

      <nav className="nav-links">
        <Link to="/" className={pathname === '/' ? 'active' : ''}>
          Home
        </Link>
        <Link to="/explore" className={pathname === '/explore' ? 'active' : ''}>
          Explore
        </Link>
        <Link to="/planner" className={pathname === '/planner' ? 'active' : ''}>
          Planner
        </Link>
      </nav>

      <div>
        {user ? (
          <button onClick={handleLogout} className="nav-btn">
            {user.name.split(' ')[0]} · Logout
          </button>
        ) : (
          <Link to="/login" className="nav-btn">
            Login
          </Link>
        )}
      </div>
    </header>
  );
}