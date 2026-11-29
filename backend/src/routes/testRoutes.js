import express from 'express';
import { verifyToken } from '../middleware/authMiddleware.js';
import { allowRoles } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.get('/employee', verifyToken, allowRoles('EMPLOYEE', 'MANAGER', 'ADMIN'), function (req, res) {
  res.json({ message: 'Hello Employee! You are logged in as: ' + req.user.role });
});

router.get('/manager', verifyToken, allowRoles('MANAGER', 'ADMIN'), function (req, res) {
  res.json({ message: 'Hello Manager! You are logged in as: ' + req.user.role });
});

router.get('/admin', verifyToken, allowRoles('ADMIN'), function (req, res) {
  res.json({ message: 'Hello Admin! You are logged in as: ' + req.user.role });
});

export default router;
