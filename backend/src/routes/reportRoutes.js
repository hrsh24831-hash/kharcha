import express from 'express';
import reportController from '../controllers/reportController.js';
import { verifyToken } from '../middleware/authMiddleware.js';
import { allowRoles } from '../middleware/roleMiddleware.js';
import { validate } from '../middleware/validate.js';
import { dateFilterSchema } from '../validators/schemas.js';

const router = express.Router();

router.use(verifyToken);

// 1. GET /reports/summary
router.get('/summary', validate(dateFilterSchema, 'query'), reportController.summary);

// 2. GET /reports/by-category
router.get('/by-category', validate(dateFilterSchema, 'query'), reportController.byCategory);

// 3. GET /reports/monthly
router.get('/monthly', validate(dateFilterSchema, 'query'), reportController.monthly);

// 4. GET /reports/top-spenders (MANAGER & ADMIN only)
router.get('/top-spenders', allowRoles('MANAGER', 'ADMIN'), validate(dateFilterSchema, 'query'), reportController.topSpenders);

export default router;
