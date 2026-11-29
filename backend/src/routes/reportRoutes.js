import express from 'express';
import reportController from '../controllers/reportController.js';
import { verifyToken } from '../middleware/authMiddleware.js';
import { allowRoles } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.use(verifyToken);

// 1. GET /reports/summary
router.get('/summary', reportController.summary);

// 2. GET /reports/by-category
router.get('/by-category', reportController.byCategory);

// 3. GET /reports/monthly
router.get('/monthly', reportController.monthly);

// 4. GET /reports/top-spenders (MANAGER & ADMIN only)
router.get('/top-spenders', allowRoles('MANAGER', 'ADMIN'), reportController.topSpenders);

export default router;
