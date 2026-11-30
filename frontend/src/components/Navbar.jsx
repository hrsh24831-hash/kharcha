import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

function Navbar() {
  var { user, logout } = useAuth();
  var navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  if (!user) return null;

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/">Kharcha</Link>
      </div>
      <div className="navbar-links">
        <NavLink to="/" end>Dashboard</NavLink>
        <NavLink to="/expenses/new">Add Expense</NavLink>
        {(user.role === 'MANAGER' || user.role === 'ADMIN') && (
          <NavLink to="/approvals">Approvals</NavLink>
        )}
        <NavLink to="/reports">Reports</NavLink>
        {user.role === 'ADMIN' && (
          <NavLink to="/admin">Admin</NavLink>
        )}
      </div>
      <div className="navbar-user">
        <span>Logged in as: {user.name}</span>
        <button onClick={handleLogout} className="btn btn-secondary">Logout</button>
      </div>
    </nav>
  );
}

export default Navbar;
