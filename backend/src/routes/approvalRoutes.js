import express from 'express';
import approvalController from '../controllers/approvalController.js';
import { verifyToken } from '../middleware/authMiddleware.js';
import { allowRoles } from '../middleware/roleMiddleware.js';
import { validate } from '../middleware/validate.js';
import { approveSchema, rejectSchema, idParamSchema } from '../validators/schemas.js';

const router = express.Router();

router.use(verifyToken);
router.use(allowRoles('MANAGER', 'ADMIN'));

// GET /approvals/pending
router.get('/pending', approvalController.listPending);

// PATCH /approvals/:id/approve
router.patch('/:id/approve', validate(idParamSchema, 'params'), validate(approveSchema, 'body'), approvalController.approve);

// PATCH /approvals/:id/reject
router.patch('/:id/reject', validate(idParamSchema, 'params'), validate(rejectSchema, 'body'), approvalController.reject);

export default router;
