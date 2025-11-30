import express from 'express';
import { body } from 'express-validator';
import { validate } from '../middleware/validate.js';
import { authenticateToken, authorizeRoles } from '../middleware/auth.js';
import {
  getAllDepartments,
  getDepartmentById,
  createDepartment,
  updateDepartment,
  deleteDepartment,
  getAllRoles,
  getRoleById,
  createRole,
  updateRole,
  deleteRole,
} from '../controllers/departmentRoleController.js';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Department routes
router.get('/departments', getAllDepartments);
router.get('/departments/:id', getDepartmentById);

// Admin only for create/update/delete
router.post(
  '/departments',
  authorizeRoles('admin'),
  [
    body('name').notEmpty().withMessage('Department name is required'),
    validate,
  ],
  createDepartment
);

router.put('/departments/:id', authorizeRoles('admin'), updateDepartment);
router.delete('/departments/:id', authorizeRoles('admin'), deleteDepartment);

// Role routes
router.get('/roles', getAllRoles);
router.get('/roles/:id', getRoleById);

// Admin only for create/update/delete
router.post(
  '/roles',
  authorizeRoles('admin'),
  [
    body('name').notEmpty().withMessage('Role name is required'),
    body('permissions').isArray().withMessage('Permissions must be an array'),
    validate,
  ],
  createRole
);

router.put('/roles/:id', authorizeRoles('admin'), updateRole);
router.delete('/roles/:id', authorizeRoles('admin'), deleteRole);

export default router;
