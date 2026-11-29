import express from 'express';
import expenseController from '../controllers/expenseController.js';
import receiptController from '../controllers/receiptController.js';
import { verifyToken } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(verifyToken);

// Expense CRUD
router.post('/', expenseController.create);
router.get('/', expenseController.list);
router.get('/:id', expenseController.getOne);
router.put('/:id', expenseController.update);
router.delete('/:id', expenseController.remove);

// Receipt Upload & Download Routes
router.post('/:id/receipt/upload-url', receiptController.getUploadUrl);
router.post('/:id/receipt/confirm', receiptController.confirmUpload);
router.get('/:id/receipt', receiptController.getDownloadUrl);

export default router;
