import pool from '../config/db.js';

// Look for an existing expense created by this user with this idempotency key
async function findExpenseByIdempotencyKey(userId, idempotencyKey) {
  const query = `
    SELECT e.*, c.name AS category_name, u.name AS user_name, u.email AS user_email
    FROM expenses e
    JOIN categories c ON e.category_id = c.id
    JOIN users u ON e.user_id = u.id
    WHERE e.user_id = $1 AND e.idempotency_key = $2
  `;
  const result = await pool.query(query, [userId, idempotencyKey]);
  return result.rows[0];
}

// Insert new expense with idempotency key
async function createExpense(userId, categoryId, amountPaise, description, idempotencyKey) {
  const result = await pool.query(
    `INSERT INTO expenses (user_id, category_id, amount_paise, description, idempotency_key, status)
     VALUES ($1, $2, $3, $4, $5, 'PENDING')
     RETURNING id, user_id, category_id, amount_paise, description, idempotency_key, status, created_at, updated_at`,
    [userId, categoryId, amountPaise, description, idempotencyKey]
  );
  return result.rows[0];
}

async function findExpenseById(id) {
  const result = await pool.query(
    `SELECT e.*, c.name AS category_name, u.name AS user_name, u.email AS user_email, u.manager_id AS employee_manager_id
     FROM expenses e
     JOIN categories c ON e.category_id = c.id
     JOIN users u ON e.user_id = u.id
     WHERE e.id = $1`,
    [id]
  );
  return result.rows[0];
}

// Find expense along with the owner's manager_id to verify download permissions
async function findExpenseWithHierarchy(id) {
  const query = `
    SELECT e.*, u.manager_id AS employee_manager_id
    FROM expenses e
    JOIN users u ON e.user_id = u.id
    WHERE e.id = $1
  `;
  const result = await pool.query(query, [id]);
  return result.rows[0];
}

// Update the confirmed receipt path in database
async function updateReceiptPath(id, receiptPath) {
  const query = `
    UPDATE expenses
    SET receipt_path = $1, updated_at = NOW()
    WHERE id = $2
    RETURNING id, user_id, receipt_path, status, updated_at
  `;
  const result = await pool.query(query, [receiptPath, id]);
  return result.rows[0];
}

async function listExpenses({ userId, role, status, categoryId, fromDate, toDate, limit, offset }) {
  let query = `
    SELECT e.*, c.name AS category_name, u.name AS user_name, u.email AS user_email
    FROM expenses e
    JOIN categories c ON e.category_id = c.id
    JOIN users u ON e.user_id = u.id
    WHERE 1=1
  `;
  const params = [];
  let paramIndex = 1;

  if (role === 'EMPLOYEE') {
    query += ` AND e.user_id = $${paramIndex}`;
    params.push(userId);
    paramIndex++;
  } else if (role === 'MANAGER') {
    query += ` AND (e.user_id = $${paramIndex} OR u.manager_id = $${paramIndex})`;
    params.push(userId);
    paramIndex++;
  }

  if (status) {
    query += ` AND e.status = $${paramIndex}`;
    params.push(status);
    paramIndex++;
  }

  if (categoryId) {
    query += ` AND e.category_id = $${paramIndex}`;
    params.push(categoryId);
    paramIndex++;
  }

  if (fromDate) {
    query += ` AND e.created_at >= $${paramIndex}`;
    params.push(fromDate);
    paramIndex++;
  }

  if (toDate) {
    query += ` AND e.created_at <= $${paramIndex}`;
    params.push(toDate);
    paramIndex++;
  }

  query += ` ORDER BY e.created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
  params.push(limit, offset);

  const result = await pool.query(query, params);
  return result.rows;
}

async function countExpenses({ userId, role, status, categoryId, fromDate, toDate }) {
  let query = `SELECT COUNT(*) FROM expenses e JOIN users u ON e.user_id = u.id WHERE 1=1`;
  const params = [];
  let paramIndex = 1;

  if (role === 'EMPLOYEE') {
    query += ` AND e.user_id = $${paramIndex}`;
    params.push(userId);
    paramIndex++;
  } else if (role === 'MANAGER') {
    query += ` AND (e.user_id = $${paramIndex} OR u.manager_id = $${paramIndex})`;
    params.push(userId);
    paramIndex++;
  } else if (role === 'MANAGER') {
    query += ` AND (e.user_id = $${paramIndex} OR u.manager_id = $${paramIndex})`;
    params.push(userId);
    paramIndex++;
  }

  if (status) {
    query += ` AND e.status = $${paramIndex}`;
    params.push(status);
    paramIndex++;
  }

  if (categoryId) {
    query += ` AND e.category_id = $${paramIndex}`;
    params.push(categoryId);
    paramIndex++;
  }

  if (fromDate) {
    query += ` AND e.created_at >= $${paramIndex}`;
    params.push(fromDate);
    paramIndex++;
  }

  if (toDate) {
    query += ` AND e.created_at <= $${paramIndex}`;
    params.push(toDate);
    paramIndex++;
  }

  const result = await pool.query(query, params);
  return parseInt(result.rows[0].count, 10);
}

async function updateExpense(id, categoryId, amountPaise, description) {
  const result = await pool.query(
    `UPDATE expenses
     SET category_id = $1, amount_paise = $2, description = $3, updated_at = NOW()
     WHERE id = $4
     RETURNING id, user_id, category_id, amount_paise, description, status, created_at, updated_at`,
    [categoryId, amountPaise, description, id]
  );
  return result.rows[0];
}

async function deleteExpense(id) {
  const result = await pool.query(
    `DELETE FROM expenses WHERE id = $1 RETURNING id`,
    [id]
  );
  return result.rows[0];
}

export {
  findExpenseByIdempotencyKey,
  createExpense,
  findExpenseById,
  findExpenseWithHierarchy,
  updateReceiptPath,
  listExpenses,
  countExpenses,
  updateExpense,
  deleteExpense
};
