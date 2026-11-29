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

export default router;
