import express from 'express';
import { verifyToken } from '../middleware/authMiddleware.js';
import { allowRoles } from '../middleware/roleMiddleware.js';
import { validate } from '../middleware/validate.js';
import { idParamSchema, adminUpdateUserSchema } from '../validators/schemas.js';
import { findAllUsers, findUserById, updateUserRoleAndManager } from '../repositories/userRepository.js';
import { asyncHandler, AppError } from '../utils/errors.js';

const router = express.Router();

router.use(verifyToken);
router.use(allowRoles('ADMIN'));

router.get('/users', asyncHandler(async function (req, res) {
  const users = await findAllUsers();
  res.status(200).json({ success: true, data: users });
}));

router.patch('/users/:id', validate(idParamSchema, 'params'), validate(adminUpdateUserSchema, 'body'), asyncHandler(async function (req, res) {
  const targetUserId = Number(req.params.id);
  const { role, managerId } = req.body;

  const existingUser = await findUserById(targetUserId);
  if (!existingUser) {
    throw new AppError('User not found', 404);
  }

  if (targetUserId === req.user.userId && role && role !== 'ADMIN') {
    throw new AppError('You cannot remove your own ADMIN role', 400);
  }

  if (managerId !== undefined && managerId !== null) {
    if (managerId === targetUserId) {
      throw new AppError('A user cannot be their own manager', 400);
    }
    const manager = await findUserById(managerId);
    if (!manager) {
      throw new AppError('Selected manager not found', 404);
    }
  }

  const nextManagerId = managerId !== undefined ? managerId : existingUser.manager_id;
  const updatedUser = await updateUserRoleAndManager(targetUserId, role, nextManagerId);

  res.status(200).json({
    success: true,
    message: 'User updated successfully',
    user: updatedUser
  });
}));

export default router;
