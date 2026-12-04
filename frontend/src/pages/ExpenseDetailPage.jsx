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

  function getStatusClass(status) {
    if (status === 'PENDING') return 'tag tag-pending';
    if (status === 'APPROVED') return 'tag tag-approved';
    if (status === 'REJECTED') return 'tag tag-rejected';
    return 'tag';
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
    return <div className="loading-state">Loading expense...</div>;
  }

  if (error) {
    return (
      <div className="panel">
        <div className="alert alert-error">{error}</div>
        <button className="btn btn-primary" onClick={function () { navigate('/app/dashboard'); }}>Back to Dashboard</button>
      </div>
    );
  }

  if (!expense) return null;

  return (
    <div className="panel">
      <div className="page-header">
        <h2>Expense #{expense.id}</h2>
        <button className="btn btn-secondary" onClick={function () { navigate('/app/dashboard'); }}>Back to Dashboard</button>
      </div>

      <div className="detail-grid">
        <div>
          <div className="detail-label">Amount</div>
          <div className="detail-value detail-amount">
            {formatRupees(expense.amount_paise)}
          </div>
        </div>
        <div>
          <div className="detail-label">Status</div>
          <div className="detail-value"><span className={getStatusClass(expense.status)}>{expense.status}</span></div>
        </div>
        <div>
          <div className="detail-label">Category</div>
          <div className="detail-value">{expense.category_name}</div>
        </div>
        <div>
          <div className="detail-label">Created By</div>
          <div className="detail-value">{expense.user_name}</div>
        </div>
        <div>
          <div className="detail-label">Description</div>
          <div className="detail-value">{expense.description || '-'}</div>
        </div>
        <div>
          <div className="detail-label">Created At</div>
          <div className="detail-value">{formatDate(expense.created_at)}</div>
        </div>
        {expense.review_comment && (
          <div>
            <div className="detail-label">Review Comment</div>
            <div className="detail-value">{expense.review_comment}</div>
          </div>
        )}
        <div>
          <div className="detail-label">Last Updated</div>
          <div className="detail-value">{formatDate(expense.updated_at)}</div>
        </div>
      </div>

      {expense.receipt_path && (
        <div className="section-block">
          <button className="btn btn-primary" onClick={handleViewReceipt}>
            View Receipt
          </button>
        </div>
      )}

      {auditLogs.length > 0 && (
        <>
          <h3 className="section-heading">Audit History</h3>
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
                      <td>{log.old_status ? <span className={getStatusClass(log.old_status)}>{log.old_status}</span> : '-'}</td>
                      <td>{log.new_status ? <span className={getStatusClass(log.new_status)}>{log.new_status}</span> : '-'}</td>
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
