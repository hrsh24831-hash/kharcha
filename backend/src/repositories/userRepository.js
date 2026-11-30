import pool from '../config/db.js';

async function findUserByEmail(email) {
  const result = await pool.query(
    'SELECT * FROM users WHERE email = $1',
    [email]
  );
  return result.rows[0];
}

async function createUser(name, email, hashedPassword) {
  const result = await pool.query(
    'INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id, name, email, role, created_at',
    [name, email, hashedPassword, 'EMPLOYEE']
  );
  return result.rows[0];
}

async function findUserById(userId) {
  const result = await pool.query(
    'SELECT id, name, email, role, manager_id, created_at FROM users WHERE id = $1',
    [userId]
  );
  return result.rows[0];
}

async function findAllUsers() {
  const result = await pool.query(
    `SELECT u.id, u.name, u.email, u.role, u.manager_id, m.name AS manager_name, u.created_at
     FROM users u
     LEFT JOIN users m ON u.manager_id = m.id
     ORDER BY u.id ASC`
  );
  return result.rows;
}

async function updateUserRoleAndManager(userId, role, managerId) {
  const result = await pool.query(
    `UPDATE users
     SET role = COALESCE($1, role),
         manager_id = $2
     WHERE id = $3
     RETURNING id, name, email, role, manager_id, created_at`,
    [role || null, managerId, userId]
  );
  return result.rows[0];
}

export { findUserByEmail, createUser, findUserById, findAllUsers, updateUserRoleAndManager };
