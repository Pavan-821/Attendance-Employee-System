import bcrypt from 'bcryptjs';
import { query } from '../database/connection.js';

// Get all users
export const getAllUsers = async (req, res) => {
  try {
    const { 
      departmentId, 
      roleId, 
      status,
      search,
      page = 1,
      limit = 10 
    } = req.query;

    let queryStr = `
      SELECT u.id, u.employee_id, u.email, u.first_name, u.last_name, u.phone,
       u.date_of_birth, u.date_of_joining, u.address, u.status, u.profile_image,
       r.name as role_name, r.id as role_id,
       d.name as department_name, d.id as department_id
      FROM users u
      LEFT JOIN roles r ON u.role_id = r.id
      LEFT JOIN departments d ON u.department_id = d.id
      WHERE 1=1
    `;
    const params = [];

    if (departmentId) {
      queryStr += ' AND u.department_id = ?';
      params.push(departmentId);
    }

    if (roleId) {
      queryStr += ' AND u.role_id = ?';
      params.push(roleId);
    }

    if (status) {
      queryStr += ' AND u.status = ?';
      params.push(status);
    }

    if (search) {
      queryStr += ` AND (u.first_name LIKE ? OR u.last_name LIKE ? 
                    OR u.email LIKE ? OR u.employee_id LIKE ?)`;
      const searchPattern = `%${search}%`;
      params.push(searchPattern, searchPattern, searchPattern, searchPattern);
    }

    queryStr += ' ORDER BY u.first_name, u.last_name';

    // Get total count
    const countQuery = queryStr.replace(
      /SELECT u\.id.*FROM/,
      'SELECT COUNT(*) as total FROM'
    );
    const countResult = await query(countQuery, params);
    const total = countResult && countResult[0] ? countResult[0].total : 0;

    // Add pagination - use template literals for LIMIT/OFFSET
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const offset = (pageNum - 1) * limitNum;
    queryStr += ` LIMIT ${limitNum} OFFSET ${offset}`;
    // Don't add to params - using template literals

    const users = await query(queryStr, params);

    res.json({
      users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get user by ID
export const getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const users = await query(
      `SELECT u.id, u.employee_id, u.email, u.first_name, u.last_name, u.phone,
       u.date_of_birth, u.date_of_joining, u.address, u.status, u.profile_image,
       u.created_at, u.updated_at,
       r.name as role_name, r.id as role_id, r.permissions,
       d.name as department_name, d.id as department_id
       FROM users u
       LEFT JOIN roles r ON u.role_id = r.id
       LEFT JOIN departments d ON u.department_id = d.id
       WHERE u.id = ?`,
      [id]
    );

    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = users[0];
    user.permissions = user.permissions || [];

    res.json({ user });
  } catch (error) {
    console.error('Get user by ID error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Create user
export const createUser = async (req, res) => {
  try {
    const {
      employeeId,
      email,
      password,
      firstName,
      lastName,
      phone,
      roleId,
      departmentId,
      dateOfBirth,
      dateOfJoining,
      address,
      status = 'active',
    } = req.body;

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert user
    const result = await query(
      `INSERT INTO users (employee_id, email, password, first_name, last_name, phone,
       role_id, department_id, date_of_birth, date_of_joining, address, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        employeeId, email, hashedPassword, firstName, lastName, phone,
        roleId, departmentId, dateOfBirth, dateOfJoining, address, status
      ]
    );

    const newUser = await query(
      `SELECT u.*, r.name as role_name, d.name as department_name
       FROM users u
       LEFT JOIN roles r ON u.role_id = r.id
       LEFT JOIN departments d ON u.department_id = d.id
       WHERE u.id = ?`,
      [result.insertId]
    );

    res.status(201).json({
      message: 'User created successfully',
      user: newUser[0],
    });
  } catch (error) {
    console.error('Create user error:', error);
    
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ 
        error: 'Email or Employee ID already exists' 
      });
    }
    
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Update user
export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      employeeId,
      email,
      firstName,
      lastName,
      phone,
      roleId,
      departmentId,
      dateOfBirth,
      dateOfJoining,
      address,
      status,
    } = req.body;

    // Check if user exists
    const users = await query('SELECT * FROM users WHERE id = ?', [id]);
    
    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Update user
    await query(
      `UPDATE users SET 
       employee_id = COALESCE(?, employee_id),
       email = COALESCE(?, email),
       first_name = COALESCE(?, first_name),
       last_name = COALESCE(?, last_name),
       phone = COALESCE(?, phone),
       role_id = COALESCE(?, role_id),
       department_id = COALESCE(?, department_id),
       date_of_birth = COALESCE(?, date_of_birth),
       date_of_joining = COALESCE(?, date_of_joining),
       address = COALESCE(?, address),
       status = COALESCE(?, status)
       WHERE id = ?`,
      [
        employeeId, email, firstName, lastName, phone, roleId, departmentId,
        dateOfBirth, dateOfJoining, address, status, id
      ]
    );

    const updated = await query(
      `SELECT u.*, r.name as role_name, d.name as department_name
       FROM users u
       LEFT JOIN roles r ON u.role_id = r.id
       LEFT JOIN departments d ON u.department_id = d.id
       WHERE u.id = ?`,
      [id]
    );

    res.json({
      message: 'User updated successfully',
      user: updated[0],
    });
  } catch (error) {
    console.error('Update user error:', error);
    
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ 
        error: 'Email or Employee ID already exists' 
      });
    }
    
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Delete user
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if user exists
    const users = await query('SELECT * FROM users WHERE id = ?', [id]);
    
    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Prevent deleting yourself
    if (id == req.user.id) {
      return res.status(400).json({ 
        error: 'You cannot delete your own account' 
      });
    }

    // Delete user (cascading will handle related records)
    await query('DELETE FROM users WHERE id = ?', [id]);

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Update user status
export const updateUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['active', 'inactive', 'suspended'].includes(status)) {
      return res.status(400).json({ 
        error: 'Invalid status. Must be: active, inactive, or suspended' 
      });
    }

    // Check if user exists
    const users = await query('SELECT * FROM users WHERE id = ?', [id]);
    
    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Prevent changing your own status
    if (id == req.user.id) {
      return res.status(400).json({ 
        error: 'You cannot change your own status' 
      });
    }

    // Update status
    await query('UPDATE users SET status = ? WHERE id = ?', [status, id]);

    // If suspending or deactivating, delete all refresh tokens
    if (status !== 'active') {
      await query('DELETE FROM refresh_tokens WHERE user_id = ?', [id]);
    }

    res.json({ message: `User status updated to ${status}` });
  } catch (error) {
    console.error('Update user status error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Reset user password (admin only)
export const resetUserPassword = async (req, res) => {
  try {
    const { id } = req.params;
    const { newPassword } = req.body;

    // Check if user exists
    const users = await query('SELECT * FROM users WHERE id = ?', [id]);
    
    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password
    await query('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, id]);

    // Delete all refresh tokens for this user
    await query('DELETE FROM refresh_tokens WHERE user_id = ?', [id]);

    res.json({ message: 'Password reset successfully' });
  } catch (error) {
    console.error('Reset user password error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get user statistics
export const getUserStats = async (req, res) => {
  try {
    const stats = await query(`
      SELECT 
        COUNT(*) as total_users,
        SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as active_users,
        SUM(CASE WHEN status = 'inactive' THEN 1 ELSE 0 END) as inactive_users,
        SUM(CASE WHEN status = 'suspended' THEN 1 ELSE 0 END) as suspended_users
      FROM users
    `);

    const roleStats = await query(`
      SELECT r.name, COUNT(u.id) as count
      FROM roles r
      LEFT JOIN users u ON r.id = u.role_id
      GROUP BY r.id, r.name
    `);

    const deptStats = await query(`
      SELECT d.name, COUNT(u.id) as count
      FROM departments d
      LEFT JOIN users u ON d.id = u.department_id
      GROUP BY d.id, d.name
    `);

    res.json({
      overall: stats[0],
      byRole: roleStats,
      byDepartment: deptStats,
    });
  } catch (error) {
    console.error('Get user stats error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
