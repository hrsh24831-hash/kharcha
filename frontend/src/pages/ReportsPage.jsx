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

var COLORS = ['#1D4ED8', '#2563EB', '#3B82F6', '#60A5FA', '#93C5FD', '#1E3A8A'];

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
    return <div className="loading-state">Loading reports...</div>;
  }

  return (
    <div className="panel">
      <h2>Reports Dashboard</h2>

      <form onSubmit={handleFilter} className="filters">
        <div className="form-group">
          <label htmlFor="report-from">From</label>
          <input
            id="report-from"
            type="date"
            value={fromDate}
            onChange={function (e) { setFromDate(e.target.value); }}
          />
        </div>
        <div className="form-group">
          <label htmlFor="report-to">To</label>
          <input
            id="report-to"
            type="date"
            value={toDate}
            onChange={function (e) { setToDate(e.target.value); }}
          />
        </div>
        <div className="filter-actions">
          <button type="submit" className="btn btn-primary">Apply</button>
          <button type="button" className="btn btn-secondary" onClick={handleClear}>Clear</button>
        </div>
      </form>

      {error && <div className="alert alert-error">{error}</div>}

      {summary && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-label">This Month (Approved)</div>
            <div className="stat-value">{formatRupees(summary.current_month_approved_paise)}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Total Approved</div>
            <div className="stat-value">{formatRupees(summary.total_approved_paise)}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Pending</div>
            <div className="stat-value stat-pending">{summary.counts.pending}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Approved</div>
            <div className="stat-value stat-approved">{summary.counts.approved}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Rejected</div>
            <div className="stat-value stat-rejected">{summary.counts.rejected}</div>
          </div>
        </div>
      )}

      <div className="charts-grid">
        <div className="chart-panel">
          <h3>Spend by Category (Approved)</h3>
          {byCategory.length === 0 ? (
            <p className="empty-inline">No approved expenses yet.</p>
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

        <div className="chart-panel">
          <h3>Monthly Spend Trend (Approved)</h3>
          {monthly.length === 0 ? (
            <p className="empty-inline">No monthly data yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={monthly}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={function (val) { return '₹' + Number(val).toLocaleString('en-IN'); }} />
                <Bar dataKey="amount" name="Approved Spend (₹)" fill="#1D4ED8" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {isManagerOrAdmin && (
        <div className="chart-panel">
          <h3>Top Spenders (Approved)</h3>
          {topSpenders.length === 0 ? (
            <p className="empty-inline">No approved expenses yet.</p>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Email</th>
                    <th>Approved Count</th>
                    <th className="text-right">Total Spend</th>
                  </tr>
                </thead>
                <tbody>
                  {topSpenders.map(function (spender) {
                    return (
                      <tr key={spender.user_id}>
                        <td>{spender.user_name}</td>
                        <td>{spender.user_email}</td>
                        <td>{spender.approved_expense_count}</td>
                        <td className="amount">{formatRupees(spender.total_paise)}</td>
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
