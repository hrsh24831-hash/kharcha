import express from 'express';
import approvalController from '../controllers/approvalController.js';
import { verifyToken } from '../middleware/authMiddleware.js';
import { allowRoles } from '../middleware/roleMiddleware.js';

const router = express.Router();

// Only authenticated users with MANAGER or ADMIN role can access these routes
router.use(verifyToken);
router.use(allowRoles('MANAGER', 'ADMIN'));

// GET /approvals/pending - List all pending expenses from manager's team
router.get('/pending', approvalController.listPending);

// PATCH /approvals/:id/approve - Approve an expense
router.patch('/:id/approve', approvalController.approve);

// PATCH /approvals/:id/reject - Reject an expense
router.patch('/:id/reject', approvalController.reject);

export default router;
