import express from 'express';
import { body } from 'express-validator';
import { validate } from '../middleware/validate.js';
import { authenticateToken, authorizeRoles } from '../middleware/auth.js';
import {
  checkIn,
  checkOut,
  getTodayStatus,
  getAttendanceRecords,
  getAttendanceStats,
  getAttendanceByDate,
  markAttendance,
  getAttendanceSummary,
  getAllAttendanceRecords,
} from '../controllers/attendanceController.js';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Employee routes
router.post('/check-in', checkIn);
router.post('/check-out', checkOut);
router.get('/today', getTodayStatus);
router.get('/records', getAttendanceRecords);
router.get('/stats', getAttendanceStats);

// Admin/Manager routes
router.get('/date/:date', authorizeRoles('admin', 'manager'), getAttendanceByDate);
router.get('/summary', authorizeRoles('admin', 'manager'), getAttendanceSummary);
router.get('/all', authorizeRoles('admin', 'manager'), getAllAttendanceRecords);

router.post(
  '/mark',
  authorizeRoles('admin', 'manager'),
  [
    body('userId').isInt().withMessage('Valid user ID is required'),
    body('date').isDate().withMessage('Valid date is required'),
    body('status').isIn(['present', 'absent', 'half_day', 'late', 'on_leave'])
      .withMessage('Valid status is required'),
    validate,
  ],
  markAttendance
);

export default router;
