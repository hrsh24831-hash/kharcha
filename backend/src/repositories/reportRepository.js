import pool from '../config/db.js';

// Helper to build the scope condition based on user role
function buildScopeCondition(role, userId, paramIndex) {
  if (role === 'EMPLOYEE') {
    return { condition: `e.user_id = $${paramIndex}`, param: userId };
  }
  if (role === 'MANAGER') {
    return { condition: `u.manager_id = $${paramIndex}`, param: userId };
  }
  return { condition: null, param: null }; // ADMIN sees everything
}

// 1. Summary: Current month approved spend + status counts
async function getSummaryReport({ userId, role, fromDate, toDate }) {
  const params = [];
  let paramIndex = 1;

  let scopeClause = '';
  const scope = buildScopeCondition(role, userId, paramIndex);
  if (scope.condition) {
    scopeClause = `AND ${scope.condition}`;
    params.push(scope.param);
    paramIndex++;
  }

  let dateClause = '';
  if (fromDate) {
    dateClause += ` AND e.created_at >= $${paramIndex}`;
    params.push(fromDate);
    paramIndex++;
  }
  if (toDate) {
    dateClause += ` AND e.created_at <= $${paramIndex}`;
    params.push(toDate);
    paramIndex++;
  }

  // Uses FILTER clause or CASE WHEN inside SUM/COUNT for clean single-query execution
  const query = `
    SELECT
      COALESCE(SUM(CASE WHEN e.status = 'APPROVED' AND e.created_at >= DATE_TRUNC('month', CURRENT_DATE) THEN e.amount_paise ELSE 0 END), 0) AS current_month_approved_paise,
      COALESCE(SUM(CASE WHEN e.status = 'APPROVED' THEN e.amount_paise ELSE 0 END), 0) AS total_approved_paise,
      COUNT(CASE WHEN e.status = 'PENDING' THEN 1 END) AS pending_count,
      COUNT(CASE WHEN e.status = 'APPROVED' THEN 1 END) AS approved_count,
      COUNT(CASE WHEN e.status = 'REJECTED' THEN 1 END) AS rejected_count,
      COUNT(*) AS total_count
    FROM expenses e
    JOIN users u ON e.user_id = u.id
    WHERE 1=1 ${scopeClause} ${dateClause}
  `;

  const result = await pool.query(query, params);
  return result.rows[0];
}

// 2. Category-wise approved spend
async function getByCategoryReport({ userId, role, fromDate, toDate }) {
  const params = [];
  let paramIndex = 1;

  let scopeClause = '';
  const scope = buildScopeCondition(role, userId, paramIndex);
  if (scope.condition) {
    scopeClause = `AND ${scope.condition}`;
    params.push(scope.param);
    paramIndex++;
  }

  let dateClause = '';
  if (fromDate) {
    dateClause += ` AND e.created_at >= $${paramIndex}`;
    params.push(fromDate);
    paramIndex++;
  }
  if (toDate) {
    dateClause += ` AND e.created_at <= $${paramIndex}`;
    params.push(toDate);
    paramIndex++;
  }

  // LEFT JOIN categories so categories with zero approved spend can still be accounted for if needed
  const query = `
    SELECT
      c.id AS category_id,
      c.name AS category_name,
      COALESCE(SUM(e.amount_paise), 0) AS total_paise,
      COUNT(e.id) AS expense_count
    FROM categories c
    JOIN expenses e ON e.category_id = c.id
    JOIN users u ON e.user_id = u.id
    WHERE e.status = 'APPROVED' ${scopeClause} ${dateClause}
    GROUP BY c.id, c.name
    ORDER BY total_paise DESC
  `;

  const result = await pool.query(query, params);
  return result.rows;
}

// 3. Monthly approved spend trend (default last 6 months)
async function getMonthlyReport({ userId, role, fromDate, toDate }) {
  const params = [];
  let paramIndex = 1;

  let scopeClause = '';
  const scope = buildScopeCondition(role, userId, paramIndex);
  if (scope.condition) {
    scopeClause = `AND ${scope.condition}`;
    params.push(scope.param);
    paramIndex++;
  }

  // Default to last 6 months if fromDate is not passed
  let dateClause = '';
  if (fromDate) {
    dateClause += ` AND e.created_at >= $${paramIndex}`;
    params.push(fromDate);
    paramIndex++;
  } else {
    dateClause += ` AND e.created_at >= DATE_TRUNC('month', CURRENT_DATE - INTERVAL '5 months')`;
  }

  if (toDate) {
    dateClause += ` AND e.created_at <= $${paramIndex}`;
    params.push(toDate);
    paramIndex++;
  }

  const query = `
    SELECT
      TO_CHAR(DATE_TRUNC('month', e.created_at), 'YYYY-MM') AS month_key,
      TO_CHAR(DATE_TRUNC('month', e.created_at), 'Mon YYYY') AS month_label,
      COALESCE(SUM(e.amount_paise), 0) AS total_paise,
      COUNT(e.id) AS expense_count
    FROM expenses e
    JOIN users u ON e.user_id = u.id
    WHERE e.status = 'APPROVED' ${scopeClause} ${dateClause}
    GROUP BY DATE_TRUNC('month', e.created_at)
    ORDER BY DATE_TRUNC('month', e.created_at) ASC
  `;

  const result = await pool.query(query, params);
  return result.rows;
}

// 4. Top 5 spenders by approved expenses (MANAGER & ADMIN only)
async function getTopSpendersReport({ userId, role, fromDate, toDate }) {
  const params = [];
  let paramIndex = 1;

  let scopeClause = '';
  const scope = buildScopeCondition(role, userId, paramIndex);
  if (scope.condition) {
    scopeClause = `AND ${scope.condition}`;
    params.push(scope.param);
    paramIndex++;
  }

  let dateClause = '';
  if (fromDate) {
    dateClause += ` AND e.created_at >= $${paramIndex}`;
    params.push(fromDate);
    paramIndex++;
  }
  if (toDate) {
    dateClause += ` AND e.created_at <= $${paramIndex}`;
    params.push(toDate);
    paramIndex++;
  }

  const query = `
    SELECT
      u.id AS user_id,
      u.name AS user_name,
      u.email AS user_email,
      COALESCE(SUM(e.amount_paise), 0) AS total_paise,
      COUNT(e.id) AS approved_expense_count
    FROM users u
    JOIN expenses e ON e.user_id = u.id
    WHERE e.status = 'APPROVED' ${scopeClause} ${dateClause}
    GROUP BY u.id, u.name, u.email
    ORDER BY total_paise DESC
    LIMIT 5
  `;

  const result = await pool.query(query, params);
  return result.rows;
}

export {
  getSummaryReport,
  getByCategoryReport,
  getMonthlyReport,
  getTopSpendersReport
};
