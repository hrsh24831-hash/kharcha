import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api.js';
import { formatRupees } from '../utils/money.js';

function ExpenseDetailPage() {
  var { id } = useParams();
  var navigate = useNavigate();

  var [expense, setExpense] = useState(null);
  var [auditLogs, setAuditLogs] = useState([]);
  var [loading, setLoading] = useState(true);
  var [error, setError] = useState('');

  useEffect(function () {
    fetchExpense();
    fetchAuditLogs();
  }, [id]);

  function fetchExpense() {
    setLoading(true);
    api.get('/expenses/' + id)
      .then(function (res) {
        setExpense(res.data.expense);
      })
      .catch(function (err) {
        var message = err.response && err.response.data && err.response.data.message
          ? err.response.data.message
          : 'Failed to load expense';
        setError(message);
      })
      .finally(function () {
        setLoading(false);
      });
  }

  function fetchAuditLogs() {
    api.get('/expenses/' + id + '/audit-logs')
      .then(function (res) {
        setAuditLogs(res.data.data);
      })
      .catch(function () {});
  }

  function handleViewReceipt() {
    api.get('/expenses/' + id + '/receipt')
      .then(function (res) {
        window.open(res.data.downloadUrl, '_blank');
      })
      .catch(function (err) {
        var message = err.response && err.response.data && err.response.data.message
          ? err.response.data.message
          : 'Failed to get receipt URL';
        alert(message);
      });
  }

  function getBadgeClass(status) {
    if (status === 'PENDING') return 'badge badge-pending';
    if (status === 'APPROVED') return 'badge badge-approved';
    if (status === 'REJECTED') return 'badge badge-rejected';
    return 'badge';
  }

  function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  if (loading) {
    return <div className="loading">Loading expense...</div>;
  }

  if (error) {
    return (
      <div className="page">
        <div className="alert alert-error">{error}</div>
        <button className="btn btn-primary" onClick={function () { navigate('/'); }}>Back to Dashboard</button>
      </div>
    );
  }

  if (!expense) return null;

  return (
    <div className="page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2 style={{ margin: 0 }}>Expense #{expense.id}</h2>
        <button className="btn btn-logout" onClick={function () { navigate('/'); }}>← Back</button>
      </div>

      <div className="detail-grid">
        <div className="detail-item">
          <div className="label">Amount</div>
          <div className="value" style={{ fontSize: '24px', fontWeight: '700' }}>
            {formatRupees(expense.amount_paise)}
          </div>
        </div>
        <div className="detail-item">
          <div className="label">Status</div>
          <div className="value"><span className={getBadgeClass(expense.status)}>{expense.status}</span></div>
        </div>
        <div className="detail-item">
          <div className="label">Category</div>
          <div className="value">{expense.category_name}</div>
        </div>
        <div className="detail-item">
          <div className="label">Created By</div>
          <div className="value">{expense.user_name}</div>
        </div>
        <div className="detail-item">
          <div className="label">Description</div>
          <div className="value">{expense.description || '-'}</div>
        </div>
        <div className="detail-item">
          <div className="label">Created At</div>
          <div className="value">{formatDate(expense.created_at)}</div>
        </div>
        {expense.review_comment && (
          <div className="detail-item">
            <div className="label">Review Comment</div>
            <div className="value">{expense.review_comment}</div>
          </div>
        )}
        <div className="detail-item">
          <div className="label">Last Updated</div>
          <div className="value">{formatDate(expense.updated_at)}</div>
        </div>
      </div>

      {expense.receipt_path && (
        <div style={{ marginBottom: '24px' }}>
          <button className="btn btn-primary" onClick={handleViewReceipt}>
            📄 View Receipt
          </button>
        </div>
      )}

      {auditLogs.length > 0 && (
        <>
          <h3 style={{ marginBottom: '12px', color: '#1e293b' }}>Audit History</h3>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Action</th>
                  <th>By</th>
                  <th>From</th>
                  <th>To</th>
                  <th>Remark</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs.map(function (log) {
                  return (
                    <tr key={log.id}>
                      <td>{formatDate(log.created_at)}</td>
                      <td>{log.action}</td>
                      <td>{log.actor_name}</td>
                      <td>{log.old_status ? <span className={getBadgeClass(log.old_status)}>{log.old_status}</span> : '-'}</td>
                      <td>{log.new_status ? <span className={getBadgeClass(log.new_status)}>{log.new_status}</span> : '-'}</td>
                      <td>{log.remark || '-'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

export default ExpenseDetailPage;
