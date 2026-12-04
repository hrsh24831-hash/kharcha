import { Link } from 'react-router-dom';

function NotFoundPage() {
  return (
    <div className="main-content">
      <div className="panel">
        <h2>404 - Page Not Found</h2>
        <p>The page you are looking for does not exist.</p>
        <div className="form-actions">
          <Link to="/" className="btn btn-primary">Back to Home</Link>
        </div>
      </div>
    </div>
  );
}

export default NotFoundPage;
