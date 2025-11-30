import express from 'express';
import { authenticateToken, authorizeRoles } from '../middleware/auth.js';
import {
  getDashboardStats,
  getEmployeeDashboard,
  getDetailedReports,
} from '../controllers/dashboardController.js';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Admin/Manager dashboard
router.get('/admin', authorizeRoles('admin', 'manager'), getDashboardStats);

// Employee dashboard
router.get('/employee', getEmployeeDashboard);

// Detailed reports
router.get('/detailed', authorizeRoles('admin', 'manager'), getDetailedReports);

export default router;
