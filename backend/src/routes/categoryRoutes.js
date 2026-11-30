import express from 'express';
import pool from '../config/db.js';
import { verifyToken } from '../middleware/authMiddleware.js';
import { asyncHandler } from '../utils/errors.js';

const router = express.Router();

router.use(verifyToken);

router.get('/', asyncHandler(async function (req, res) {
  const result = await pool.query('SELECT id, name FROM categories ORDER BY name ASC');
  res.status(200).json({ success: true, data: result.rows });
}));

export default router;
