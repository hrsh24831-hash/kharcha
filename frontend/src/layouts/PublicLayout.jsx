import { Link, Outlet } from 'react-router-dom';

function PublicLayout() {
  return (
    <div className="public-shell">
      <header className="navbar">
        <div className="navbar-inner">
          <div className="navbar-brand">
            <Link to="/">Kharcha</Link>
          </div>
          <div className="navbar-links">
            <a href="/#features">Features</a>
            <a href="/#how-it-works">How it works</a>
          </div>
          <div className="navbar-user">
            <Link to="/login" className="btn btn-secondary btn-sm">Login</Link>
            <Link to="/register" className="btn btn-primary btn-sm">Get Started</Link>
          </div>
        </div>
      </header>

      <main className="public-main">
        <Outlet />
      </main>

      <footer className="public-footer">
        <div className="public-footer-inner">
          <span>Kharcha - Expense Management</span>
          <span>Built by Yash Hayaran</span>
          <a href="https://github.com" target="_blank" rel="noreferrer">GitHub</a>
        </div>
      </footer>
    </div>
  );
}

export default PublicLayout;
