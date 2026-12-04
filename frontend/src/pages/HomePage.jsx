import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

function HomePage() {
  var { user } = useAuth();

  if (user) {
    return <Navigate to="/app/dashboard" replace />;
  }

  return (
    <div className="home-container">
      <section className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">
            Track, approve, and audit team expenses in one place.
          </h1>
          <p className="hero-desc">
            Kharcha gives employees a simple way to submit expenses with bills, managers a clear queue to approve or reject requests, and teams an accurate audit trail and spending report.
          </p>
          <div className="hero-actions">
            <Link to="/register" className="btn btn-primary">Get Started</Link>
            <Link to="/login" className="btn btn-secondary">Login</Link>
          </div>
        </div>
      </section>

      <section className="home-section">
        <h2 className="home-section-title">Why teams move off spreadsheets</h2>
        <div className="home-grid-3">
          <div className="home-card">
            <h3>Scattered bills and chats</h3>
            <p>Expenses get lost across chat messages, paper receipts, and disconnected spreadsheets.</p>
          </div>
          <div className="home-card">
            <h3>No approval record</h3>
            <p>Without a structured workflow, it is hard to see who approved or rejected an expense and why.</p>
          </div>
          <div className="home-card">
            <h3>Manual monthly totals</h3>
            <p>Adding up category totals and team spend by hand takes time and introduces rounding errors.</p>
          </div>
        </div>
      </section>

      <section id="features" className="home-section">
        <h2 className="home-section-title">Features</h2>
        <div className="home-grid-3">
          <div className="home-card">
            <h3>Expense submission</h3>
            <p>Submit expenses with category, amount in rupees, and description with duplicate-submit protection.</p>
          </div>
          <div className="home-card">
            <h3>Approval flow</h3>
            <p>Managers review pending expenses from their assigned team and approve or reject with a comment.</p>
          </div>
          <div className="home-card">
            <h3>Bill upload</h3>
            <p>Attach JPG, PNG, or PDF receipts directly to private storage and open them via temporary links.</p>
          </div>
          <div className="home-card">
            <h3>Audit history</h3>
            <p>Every approval and rejection is logged in an audit trail showing the actor, status change, and remark.</p>
          </div>
          <div className="home-card">
            <h3>Reports and charts</h3>
            <p>View approved spend summaries, category breakdowns, monthly trends, and top spenders by date range.</p>
          </div>
          <div className="home-card">
            <h3>Role-based access</h3>
            <p>Separate permissions for Employees, Managers, and Admins enforced on both backend routes and UI.</p>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="home-section">
        <h2 className="home-section-title">How it works</h2>
        <div className="home-grid-3">
          <div className="home-card">
            <span className="step-number">Step 1</span>
            <h3>Employee submits</h3>
            <p>An employee logs an expense with category, amount, and an optional receipt bill.</p>
          </div>
          <div className="home-card">
            <span className="step-number">Step 2</span>
            <h3>Manager reviews</h3>
            <p>Their assigned manager approves or rejects the pending expense with a clear comment.</p>
          </div>
          <div className="home-card">
            <span className="step-number">Step 3</span>
            <h3>Reports update</h3>
            <p>Approved expenses appear in category and monthly reports alongside the full audit history.</p>
          </div>
        </div>
      </section>

      <section className="home-section">
        <h2 className="home-section-title">Roles</h2>
        <div className="home-grid-3">
          <div className="home-card">
            <h3>Employee</h3>
            <p>Submits expenses, uploads receipts, and tracks personal spending and approval status.</p>
          </div>
          <div className="home-card">
            <h3>Manager</h3>
            <p>Reviews and approves or rejects pending expenses for their assigned team and views team reports.</p>
          </div>
          <div className="home-card">
            <h3>Admin</h3>
            <p>Assigns user roles and managers across the organization and accesses organization-wide reports.</p>
          </div>
        </div>
      </section>

      <section className="home-section home-section-last">
        <div className="cta-box">
          <div>
            <h2>Ready to organize team expenses?</h2>
            <p>Create an account to start submitting and reviewing expenses in Kharcha.</p>
          </div>
          <Link to="/register" className="btn btn-primary">Get Started</Link>
        </div>
      </section>
    </div>
  );
}

export default HomePage;
