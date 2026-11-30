import express from 'express';
import expenseController from '../controllers/expenseController.js';
import receiptController from '../controllers/receiptController.js';
import { verifyToken } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validate.js';
import {
  createExpenseSchema,
  updateExpenseSchema,
  dateFilterSchema,
  idParamSchema
} from '../validators/schemas.js';
import pool from '../config/db.js';
import { asyncHandler } from '../utils/errors.js';

const router = express.Router();

router.use(verifyToken);

// Expense CRUD
router.post('/', validate(createExpenseSchema, 'body'), expenseController.create);
router.get('/', validate(dateFilterSchema, 'query'), expenseController.list);
router.get('/:id', validate(idParamSchema, 'params'), expenseController.getOne);
router.put('/:id', validate(idParamSchema, 'params'), validate(updateExpenseSchema, 'body'), expenseController.update);
router.delete('/:id', validate(idParamSchema, 'params'), expenseController.remove);

// Receipt Upload & Download Routes
router.post('/:id/receipt/upload-url', validate(idParamSchema, 'params'), receiptController.getUploadUrl);
router.post('/:id/receipt/confirm', validate(idParamSchema, 'params'), receiptController.confirmUpload);
router.get('/:id/receipt', validate(idParamSchema, 'params'), receiptController.getDownloadUrl);

router.get('/:id/audit-logs', validate(idParamSchema, 'params'), asyncHandler(async function (req, res) {
  const result = await pool.query(
    `SELECT al.*, u.name AS actor_name
     FROM audit_logs al
     JOIN users u ON al.actor_id = u.id
     WHERE al.expense_id = $1
     ORDER BY al.created_at DESC`,
    [req.params.id]
  );
  res.status(200).json({ success: true, data: result.rows });
}));

export default router;
