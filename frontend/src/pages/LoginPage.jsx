import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

function LoginPage() {
  var { login } = useAuth();
  var navigate = useNavigate();

  var [email, setEmail] = useState('');
  var [password, setPassword] = useState('');
  var [error, setError] = useState('');
  var [submitting, setSubmitting] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    login(email, password)
      .then(function () {
        navigate('/app/dashboard');
      })
      .catch(function (err) {
        var message = err.response && err.response.data && err.response.data.message
          ? err.response.data.message
          : 'Login failed. Please try again.';
        setError(message);
      })
      .finally(function () {
        setSubmitting(false);
      });
  }

  return (
    <div className="auth-page">
      <div className="auth-brand">Kharcha</div>
      <div className="auth-panel">
        <h2>Login</h2>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={function (e) { setEmail(e.target.value); }}
              required
              placeholder="you@example.com"
            />
          </div>
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={function (e) { setPassword(e.target.value); }}
              required
              placeholder="Enter your password"
            />
          </div>
          <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
            {submitting ? 'Logging in...' : 'Login'}
          </button>
        </form>
        <p className="auth-footer">
          Don't have an account? <Link to="/register">Register here</Link>
        </p>
      </div>
    </div>
  );
}

export default LoginPage;
