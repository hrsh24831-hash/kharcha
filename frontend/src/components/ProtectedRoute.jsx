import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

function ProtectedRoute({ children, allowedRoles }) {
  var { user, loading } = useAuth();

  if (loading) {
    return <div className="loading-state">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <div className="panel">
      <div className="alert alert-error">
        <h2>403 - Access Denied</h2>
        <p>You do not have permission to view this page.</p>
      </div>
    </div>;
  }

  return children;
}

export default ProtectedRoute;
