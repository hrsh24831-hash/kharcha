import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

function Navbar() {
  var { user, logout } = useAuth();
  var navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  if (!user) return null;

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <div className="navbar-brand">
          <Link to="/app/dashboard">Kharcha</Link>
        </div>
        <div className="navbar-links">
          <NavLink to="/app/dashboard">Dashboard</NavLink>
          <NavLink to="/app/expenses/new">Add Expense</NavLink>
          {(user.role === 'MANAGER' || user.role === 'ADMIN') && (
            <NavLink to="/app/approvals">Approvals</NavLink>
          )}
          <NavLink to="/app/reports">Reports</NavLink>
          {user.role === 'ADMIN' && (
            <NavLink to="/app/admin">Admin</NavLink>
          )}
        </div>
        <div className="navbar-user">
          <span>{user.name} ({user.role})</span>
          <button onClick={handleLogout} className="btn-nav-logout">Logout</button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
