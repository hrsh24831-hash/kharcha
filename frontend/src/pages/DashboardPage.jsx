import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api.js';
import { formatRupees } from '../utils/money.js';

function DashboardPage() {
  var [expenses, setExpenses] = useState([]);
  var [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1, totalItems: 0 });
  var [loading, setLoading] = useState(true);
  var [error, setError] = useState('');

  var [status, setStatus] = useState('');
  var [categoryId, setCategoryId] = useState('');
  var [fromDate, setFromDate] = useState('');
  var [toDate, setToDate] = useState('');
  var [page, setPage] = useState(1);

  var [categories, setCategories] = useState([]);

  useEffect(function () {
    fetchExpenses();
  }, [page]);

  useEffect(function () {
    loadCategories();
  }, []);

  function loadCategories() {
    api.get('/expenses', { params: { limit: 1 } })
      .catch(function () {});

    api.get('/expenses', { params: { limit: 100 } })
      .then(function (res) {
        var seen = {};
        var cats = [];
        res.data.data.forEach(function (exp) {
          if (!seen[exp.category_id]) {
            seen[exp.category_id] = true;
            cats.push({ id: exp.category_id, name: exp.category_name });
          }
        });
        setCategories(cats);
      })
      .catch(function () {});
  }

  function fetchExpenses() {
    setLoading(true);
    setError('');

    var params = { page: page, limit: 10 };
    if (status) params.status = status;
    if (categoryId) params.categoryId = categoryId;
    if (fromDate) params.fromDate = fromDate;
    if (toDate) params.toDate = toDate;

    api.get('/expenses', { params: params })
      .then(function (res) {
        setExpenses(res.data.data);
        setPagination(res.data.pagination);
      })
      .catch(function (err) {
        var message = err.response && err.response.data && err.response.data.message
          ? err.response.data.message
          : 'Failed to load expenses';
        setError(message);
      })
      .finally(function () {
        setLoading(false);
      });
  }

  function handleFilter(e) {
    e.preventDefault();
    setPage(1);
    fetchExpenses();
  }

  function handleClearFilters() {
    setStatus('');
    setCategoryId('');
    setFromDate('');
    setToDate('');
    setPage(1);
    setTimeout(function () {
      fetchExpenses();
    }, 0);
  }

  function getStatusClass(expenseStatus) {
    if (expenseStatus === 'PENDING') return 'status-pending';
    if (expenseStatus === 'APPROVED') return 'status-approved';
    if (expenseStatus === 'REJECTED') return 'status-rejected';
    return '';
  }

  function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }

  return (
    <div className="page">
      <div className="page-header">
        <h2>My Expenses</h2>
        <Link to="/expenses/new" className="btn">+ Add Expense</Link>
      </div>

      <form onSubmit={handleFilter} className="filters">
        <div className="form-group">
          <label>Status</label>
          <select value={status} onChange={function (e) { setStatus(e.target.value); }}>
            <option value="">All</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>
        <div className="form-group">
          <label>Category</label>
          <select value={categoryId} onChange={function (e) { setCategoryId(e.target.value); }}>
            <option value="">All</option>
            {categories.map(function (cat) {
              return <option key={cat.id} value={cat.id}>{cat.name}</option>;
            })}
          </select>
        </div>
        <div className="form-group">
          <label>From</label>
          <input type="date" value={fromDate} onChange={function (e) { setFromDate(e.target.value); }} />
        </div>
        <div className="form-group">
          <label>To</label>
          <input type="date" value={toDate} onChange={function (e) { setToDate(e.target.value); }} />
        </div>
        <div className="filter-buttons">
          <button type="submit" className="btn">Filter</button>
          <button type="button" className="btn btn-secondary" onClick={handleClearFilters}>Clear</button>
        </div>
      </form>

      {error && <div className="error-text">{error}</div>}

      {loading ? (
        <div className="loading">Loading expenses...</div>
      ) : expenses.length === 0 ? (
        <div className="loading">No expenses found. Add your first expense!</div>
      ) : (
        <>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Description</th>
                  <th>Category</th>
                  <th className="text-right">Amount</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {expenses.map(function (exp) {
                  return (
                    <tr key={exp.id}>
                      <td>{formatDate(exp.created_at)}</td>
                      <td>{exp.description || '-'}</td>
                      <td>{exp.category_name}</td>
                      <td className="text-right">{formatRupees(exp.amount_paise)}</td>
                      <td><span className={getStatusClass(exp.status)}>{exp.status}</span></td>
                      <td><Link to={'/expenses/' + exp.id} className="link-action">View</Link></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="pagination">
            <button
              className="btn btn-secondary"
              disabled={pagination.currentPage <= 1}
              onClick={function () { setPage(page - 1); }}
            >
              Prev
            </button>
            <span>Page {pagination.currentPage} of {pagination.totalPages} ({pagination.totalItems} total)</span>
            <button
              className="btn btn-secondary"
              disabled={pagination.currentPage >= pagination.totalPages}
              onClick={function () { setPage(page + 1); }}
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default DashboardPage;
