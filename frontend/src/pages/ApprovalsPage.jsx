import { useState, useEffect } from 'react';
import api from '../services/api.js';
import { formatRupees } from '../utils/money.js';

function ApprovalsPage() {
  var [expenses, setExpenses] = useState([]);
  var [loading, setLoading] = useState(true);
  var [error, setError] = useState('');
  var [actionError, setActionError] = useState('');
  var [rejectingId, setRejectingId] = useState(null);
  var [rejectComment, setRejectComment] = useState('');
  var [processing, setProcessing] = useState(null);

  useEffect(function () {
    fetchPending();
  }, []);

  function fetchPending() {
    setLoading(true);
    api.get('/approvals/pending')
      .then(function (res) {
        setExpenses(res.data.data);
      })
      .catch(function (err) {
        var message = err.response && err.response.data && err.response.data.message
          ? err.response.data.message
          : 'Failed to load pending approvals';
        setError(message);
      })
      .finally(function () {
        setLoading(false);
      });
  }

  function handleApprove(expenseId) {
    setActionError('');
    setProcessing(expenseId);

    api.patch('/approvals/' + expenseId + '/approve', { comment: 'Approved' })
      .then(function () {
        setExpenses(expenses.filter(function (exp) { return exp.id !== expenseId; }));
      })
      .catch(function (err) {
        var message = err.response && err.response.data && err.response.data.message
          ? err.response.data.message
          : 'Failed to approve expense';
        setActionError(message);
      })
      .finally(function () {
        setProcessing(null);
      });
  }

  function handleRejectClick(expenseId) {
    setRejectingId(expenseId);
    setRejectComment('');
    setActionError('');
  }

  function handleRejectCancel() {
    setRejectingId(null);
    setRejectComment('');
  }

  function handleRejectSubmit(expenseId) {
    if (rejectComment.trim().length < 3) {
      setActionError('Rejection reason must be at least 3 characters');
      return;
    }

    setActionError('');
    setProcessing(expenseId);

    api.patch('/approvals/' + expenseId + '/reject', { comment: rejectComment.trim() })
      .then(function () {
        setExpenses(expenses.filter(function (exp) { return exp.id !== expenseId; }));
        setRejectingId(null);
        setRejectComment('');
      })
      .catch(function (err) {
        var message = err.response && err.response.data && err.response.data.message
          ? err.response.data.message
          : 'Failed to reject expense';
        setActionError(message);
      })
      .finally(function () {
        setProcessing(null);
      });
  }

  function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }

  if (loading) {
    return <div className="loading-state">Loading pending approvals...</div>;
  }

  return (
    <div className="panel">
      <h2>Pending Approvals</h2>

      {error && <div className="alert alert-error">{error}</div>}
      {actionError && <div className="alert alert-error">{actionError}</div>}

      {expenses.length === 0 ? (
        <div className="empty-state">No pending expenses to review.</div>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Employee</th>
                <th>Category</th>
                <th className="text-right">Amount</th>
                <th>Description</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {expenses.map(function (exp) {
                return (
                  <tr key={exp.id}>
                    <td>{formatDate(exp.created_at)}</td>
                    <td>{exp.employee_name}</td>
                    <td>{exp.category_name}</td>
                    <td className="amount">{formatRupees(exp.amount_paise)}</td>
                    <td>{exp.description || '-'}</td>
                    <td>
                      {rejectingId === exp.id ? (
                        <div className="table-actions">
                          <input
                            type="text"
                            className="reject-input"
                            placeholder="Rejection reason..."
                            value={rejectComment}
                            onChange={function (e) { setRejectComment(e.target.value); }}
                          />
                          <button
                            className="btn btn-sm btn-danger"
                            disabled={processing === exp.id}
                            onClick={function () { handleRejectSubmit(exp.id); }}
                          >
                            Confirm
                          </button>
                          <button
                            className="btn btn-sm btn-secondary"
                            onClick={handleRejectCancel}
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="table-actions">
                          <button
                            className="btn btn-sm btn-approve"
                            disabled={processing === exp.id}
                            onClick={function () { handleApprove(exp.id); }}
                          >
                            {processing === exp.id ? '...' : 'Approve'}
                          </button>
                          <button
                            className="btn btn-sm btn-danger"
                            disabled={processing === exp.id}
                            onClick={function () { handleRejectClick(exp.id); }}
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default ApprovalsPage;
