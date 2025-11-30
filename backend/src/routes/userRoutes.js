import express from 'express';
import { body } from 'express-validator';
import { validate } from '../middleware/validate.js';
import { authenticateToken, authorizeRoles } from '../middleware/auth.js';
import {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  updateUserStatus,
  resetUserPassword,
  getUserStats,
} from '../controllers/userController.js';

const router = express.Router();

// All routes require authentication and admin/manager role
router.use(authenticateToken);
router.use(authorizeRoles('admin', 'manager'));

// Get routes
router.get('/', getAllUsers);
router.get('/stats', getUserStats);
router.get('/:id', getUserById);

// Create user
router.post(
  '/',
  [
    body('employeeId').notEmpty().withMessage('Employee ID is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('firstName').notEmpty().withMessage('First name is required'),
    body('lastName').notEmpty().withMessage('Last name is required'),
    body('roleId').isInt().withMessage('Valid role ID is required'),
    validate,
  ],
  createUser
);

// Update user
router.put('/:id', updateUser);

// Delete user (admin only)
router.delete('/:id', authorizeRoles('admin'), deleteUser);

// Update user status
router.patch(
  '/:id/status',
  [
    body('status').isIn(['active', 'inactive', 'suspended'])
      .withMessage('Valid status is required'),
    validate,
  ],
  updateUserStatus
);

// Reset password (admin only)
router.patch(
  '/:id/reset-password',
  authorizeRoles('admin'),
  [
    body('newPassword').isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters'),
    validate,
  ],
  resetUserPassword
);

export default router;
