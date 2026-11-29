import pool from '../config/db.js';

// Get all pending expenses submitted by employees whose manager_id is this manager's id
async function findPendingTeamExpenses(managerId) {
  const query = `
    SELECT e.*, c.name AS category_name, u.name AS employee_name, u.email AS employee_email
    FROM expenses e
    JOIN users u ON e.user_id = u.id
    JOIN categories c ON e.category_id = c.id
    WHERE u.manager_id = $1 AND e.status = 'PENDING'
    ORDER BY e.created_at ASC
  `;
  const result = await pool.query(query, [managerId]);
  return result.rows;
}

// Find single expense along with the employee's manager_id to verify authority
async function findExpenseWithManager(expenseId) {
  const query = `
    SELECT e.*, u.manager_id
    FROM expenses e
    JOIN users u ON e.user_id = u.id
    WHERE e.id = $1
  `;
  const result = await pool.query(query, [expenseId]);
  return result.rows[0];
}

// Execute the status change and audit log insert in a single transaction
async function processExpenseDecision(expenseId, managerId, newStatus, comment) {
  // Grab a dedicated client from the pool for this transaction
  const client = await pool.connect();

  try {
    // 1. Begin the transaction
    await client.query('BEGIN');

    // 2. Update status only if it is currently PENDING (prevents race conditions)
    const updateQuery = `
      UPDATE expenses
      SET status = $1, reviewed_by = $2, review_comment = $3, updated_at = NOW()
      WHERE id = $4 AND status = 'PENDING'
      RETURNING id, user_id, amount_paise, status, reviewed_by, review_comment, updated_at
    `;
    const updateResult = await client.query(updateQuery, [newStatus, managerId, comment, expenseId]);

    // If rowCount is 0, another manager or request already modified this expense!
    if (updateResult.rowCount === 0) {
      await client.query('ROLLBACK');
      const error = new Error('Expense has already been processed or is no longer pending');
      error.statusCode = 409;
      throw error;
    }

    const updatedExpense = updateResult.rows[0];

    // 3. Insert an audit log entry for this action
    const auditQuery = `
      INSERT INTO audit_logs (expense_id, actor_id, action, old_status, new_status, remark)
      VALUES ($1, $2, $3, $4, $5, $6)
    `;
    await client.query(auditQuery, [
      expenseId,
      managerId,
      newStatus,
      'PENDING',
      newStatus,
      comment
    ]);

    // 4. Commit the transaction — both changes become permanent together
    await client.query('COMMIT');
    return updatedExpense;

  } catch (error) {
    // On any error, rollback everything
    await client.query('ROLLBACK');
    throw error;
  } finally {
    // Always release client back to pool, even if error occurred
    client.release();
  }
}

export {
  findPendingTeamExpenses,
  findExpenseWithManager,
  processExpenseDecision
};
