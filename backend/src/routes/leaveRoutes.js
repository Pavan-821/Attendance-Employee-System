import express from 'express';
import { body } from 'express-validator';
import { validate } from '../middleware/validate.js';
import { authenticateToken, authorizeRoles } from '../middleware/auth.js';
import {
  applyLeave,
  getLeaveRequests,
  getLeaveRequest,
  approveLeave,
  rejectLeave,
  cancelLeave,
  getLeaveBalance,
  getLeaveTypes,
} from '../controllers/leaveController.js';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Common routes
router.get('/types', getLeaveTypes);
router.get('/balance', getLeaveBalance);
router.get('/requests', getLeaveRequests);
router.get('/requests/:id', getLeaveRequest);

// Employee routes
router.post(
  '/apply',
  [
    body('leaveTypeId').isInt().withMessage('Valid leave type ID is required'),
    body('startDate').isDate().withMessage('Valid start date is required'),
    body('endDate').isDate().withMessage('Valid end date is required'),
    body('reason').notEmpty().withMessage('Reason is required'),
    validate,
  ],
  applyLeave
);

router.patch('/requests/:id/cancel', cancelLeave);

// Admin/Manager routes
router.patch(
  '/requests/:id/approve',
  authorizeRoles('admin', 'manager'),
  approveLeave
);

router.patch(
  '/requests/:id/reject',
  authorizeRoles('admin', 'manager'),
  [
    body('reason').optional().isString(),
    validate,
  ],
  rejectLeave
);

export default router;
