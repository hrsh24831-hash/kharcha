import { useState, useEffect } from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend
} from 'recharts';
import api from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatRupees } from '../utils/money.js';

var COLORS = ['#2563eb', '#16a34a', '#d97706', '#dc2626', '#7c3aed', '#0891b2'];

function ReportsPage() {
  var { user } = useAuth();
  var isManagerOrAdmin = user && (user.role === 'MANAGER' || user.role === 'ADMIN');

  var [fromDate, setFromDate] = useState('');
  var [toDate, setToDate] = useState('');

  var [summary, setSummary] = useState(null);
  var [byCategory, setByCategory] = useState([]);
  var [monthly, setMonthly] = useState([]);
  var [topSpenders, setTopSpenders] = useState([]);

  var [loading, setLoading] = useState(true);
  var [error, setError] = useState('');

  useEffect(function () {
    fetchReports('', '');
  }, []);

  function fetchReports(start, end) {
    setLoading(true);
    setError('');

    var params = {};
    if (start) params.fromDate = start;
    if (end) params.toDate = end;

    var requests = [
      api.get('/reports/summary', { params: params }),
      api.get('/reports/by-category', { params: params }),
      api.get('/reports/monthly', { params: params })
    ];

    if (isManagerOrAdmin) {
      requests.push(api.get('/reports/top-spenders', { params: params }));
    }

    Promise.all(requests)
      .then(function (results) {
        setSummary(results[0].data.data);

        var catData = results[1].data.data.map(function (item) {
          return {
            name: item.category_name,
            value: Number(item.total_rupees),
            total_paise: item.total_paise,
            count: item.expense_count
          };
        });
        setByCategory(catData);

        var monthData = results[2].data.data.map(function (item) {
          return {
            month: item.month_label,
            amount: Number(item.total_rupees),
            total_paise: item.total_paise,
            count: item.expense_count
          };
        });
        setMonthly(monthData);

        if (isManagerOrAdmin && results[3]) {
          setTopSpenders(results[3].data.data);
        }
      })
      .catch(function (err) {
        var message = err.response && err.response.data && err.response.data.message
          ? err.response.data.message
          : 'Failed to load reports';
        setError(message);
      })
      .finally(function () {
        setLoading(false);
      });
  }

  function handleFilter(e) {
    e.preventDefault();
    fetchReports(fromDate, toDate);
  }

  function handleClear() {
    setFromDate('');
    setToDate('');
    fetchReports('', '');
  }

  if (loading) {
    return <div className="loading">Loading reports...</div>;
  }

  return (
    <div className="page">
      <h2>Reports Dashboard</h2>

      <form onSubmit={handleFilter} className="filters">
        <div className="form-group">
          <label>From</label>
          <input
            type="date"
            value={fromDate}
            onChange={function (e) { setFromDate(e.target.value); }}
          />
        </div>
        <div className="form-group">
          <label>To</label>
          <input
            type="date"
            value={toDate}
            onChange={function (e) { setToDate(e.target.value); }}
          />
        </div>
        <div className="form-group" style={{ display: 'flex', gap: '8px', alignItems: 'flex-end' }}>
          <button type="submit" className="btn btn-primary">Apply</button>
          <button type="button" className="btn btn-logout" onClick={handleClear}>Clear</button>
        </div>
      </form>

      {error && <div className="alert alert-error">{error}</div>}

      {summary && (
        <div className="stats-grid">
          <div className="stat-card">
            <h3>This Month (Approved)</h3>
            <div className="stat-value">{formatRupees(summary.current_month_approved_paise)}</div>
          </div>
          <div className="stat-card">
            <h3>Total Approved</h3>
            <div className="stat-value">{formatRupees(summary.total_approved_paise)}</div>
          </div>
          <div className="stat-card">
            <h3>Pending</h3>
            <div className="stat-value" style={{ color: '#d97706' }}>{summary.counts.pending}</div>
          </div>
          <div className="stat-card">
            <h3>Approved</h3>
            <div className="stat-value" style={{ color: '#16a34a' }}>{summary.counts.approved}</div>
          </div>
          <div className="stat-card">
            <h3>Rejected</h3>
            <div className="stat-value" style={{ color: '#dc2626' }}>{summary.counts.rejected}</div>
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px', marginBottom: '24px' }}>
        <div className="card">
          <h3 style={{ marginBottom: '16px', color: '#1e293b' }}>Spend by Category (Approved)</h3>
          {byCategory.length === 0 ? (
            <p style={{ color: '#64748b' }}>No approved expenses yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={byCategory}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  label={function (entry) { return entry.name; }}
                >
                  {byCategory.map(function (entry, index) {
                    return <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />;
                  })}
                </Pie>
                <Tooltip formatter={function (val) { return '₹' + Number(val).toLocaleString('en-IN'); }} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card">
          <h3 style={{ marginBottom: '16px', color: '#1e293b' }}>Monthly Spend Trend (Approved)</h3>
          {monthly.length === 0 ? (
            <p style={{ color: '#64748b' }}>No monthly data yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={monthly}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={function (val) { return '₹' + Number(val).toLocaleString('en-IN'); }} />
                <Bar dataKey="amount" name="Approved Spend (₹)" fill="#2563eb" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {isManagerOrAdmin && (
        <div className="card">
          <h3 style={{ marginBottom: '16px', color: '#1e293b' }}>Top Spenders (Approved)</h3>
          {topSpenders.length === 0 ? (
            <p style={{ color: '#64748b' }}>No approved expenses yet.</p>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Email</th>
                    <th>Approved Count</th>
                    <th>Total Spend</th>
                  </tr>
                </thead>
                <tbody>
                  {topSpenders.map(function (spender) {
                    return (
                      <tr key={spender.user_id}>
                        <td>{spender.user_name}</td>
                        <td>{spender.user_email}</td>
                        <td>{spender.approved_expense_count}</td>
                        <td>{formatRupees(spender.total_paise)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default ReportsPage;
