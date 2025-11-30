import { query } from '../database/connection.js';

// Get all departments
export const getAllDepartments = async (req, res) => {
  try {
    const departments = await query(`
      SELECT d.*, COUNT(u.id) as employee_count
      FROM departments d
      LEFT JOIN users u ON d.id = u.department_id
      GROUP BY d.id
      ORDER BY d.name
    `);

    res.json({ departments });
  } catch (error) {
    console.error('Get all departments error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get department by ID
export const getDepartmentById = async (req, res) => {
  try {
    const { id } = req.params;

    const departments = await query(
      'SELECT * FROM departments WHERE id = ?',
      [id]
    );

    if (departments.length === 0) {
      return res.status(404).json({ error: 'Department not found' });
    }

    res.json({ department: departments[0] });
  } catch (error) {
    console.error('Get department by ID error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Create department
export const createDepartment = async (req, res) => {
  try {
    const { name, description } = req.body;

    const result = await query(
      'INSERT INTO departments (name, description) VALUES (?, ?)',
      [name, description]
    );

    const department = await query(
      'SELECT * FROM departments WHERE id = ?',
      [result.insertId]
    );

    res.status(201).json({
      message: 'Department created successfully',
      department: department[0],
    });
  } catch (error) {
    console.error('Create department error:', error);
    
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ 
        error: 'Department with this name already exists' 
      });
    }
    
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Update department
export const updateDepartment = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;

    const departments = await query(
      'SELECT * FROM departments WHERE id = ?',
      [id]
    );

    if (departments.length === 0) {
      return res.status(404).json({ error: 'Department not found' });
    }

    await query(
      `UPDATE departments SET 
       name = COALESCE(?, name),
       description = COALESCE(?, description)
       WHERE id = ?`,
      [name, description, id]
    );

    const updated = await query(
      'SELECT * FROM departments WHERE id = ?',
      [id]
    );

    res.json({
      message: 'Department updated successfully',
      department: updated[0],
    });
  } catch (error) {
    console.error('Update department error:', error);
    
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ 
        error: 'Department with this name already exists' 
      });
    }
    
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Delete department
export const deleteDepartment = async (req, res) => {
  try {
    const { id } = req.params;

    const departments = await query(
      'SELECT * FROM departments WHERE id = ?',
      [id]
    );

    if (departments.length === 0) {
      return res.status(404).json({ error: 'Department not found' });
    }

    // Check if department has users
    const users = await query(
      'SELECT COUNT(*) as count FROM users WHERE department_id = ?',
      [id]
    );

    if (users[0].count > 0) {
      return res.status(400).json({ 
        error: 'Cannot delete department with assigned employees' 
      });
    }

    await query('DELETE FROM departments WHERE id = ?', [id]);

    res.json({ message: 'Department deleted successfully' });
  } catch (error) {
    console.error('Delete department error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get all roles
export const getAllRoles = async (req, res) => {
  try {
    const roles = await query(`
      SELECT r.*, COUNT(u.id) as user_count
      FROM roles r
      LEFT JOIN users u ON r.id = u.role_id
      GROUP BY r.id
      ORDER BY r.name
    `);

    // Parse permissions JSON
    roles.forEach(role => {
      role.permissions = role.permissions ? JSON.parse(role.permissions) : [];
    });

    res.json({ roles });
  } catch (error) {
    console.error('Get all roles error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get role by ID
export const getRoleById = async (req, res) => {
  try {
    const { id } = req.params;

    const roles = await query('SELECT * FROM roles WHERE id = ?', [id]);

    if (roles.length === 0) {
      return res.status(404).json({ error: 'Role not found' });
    }

    const role = roles[0];
    role.permissions = role.permissions ? JSON.parse(role.permissions) : [];

    res.json({ role });
  } catch (error) {
    console.error('Get role by ID error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Create role
export const createRole = async (req, res) => {
  try {
    const { name, description, permissions } = req.body;

    const permissionsJson = JSON.stringify(permissions || []);

    const result = await query(
      'INSERT INTO roles (name, description, permissions) VALUES (?, ?, ?)',
      [name, description, permissionsJson]
    );

    const role = await query('SELECT * FROM roles WHERE id = ?', [result.insertId]);
    role[0].permissions = JSON.parse(role[0].permissions);

    res.status(201).json({
      message: 'Role created successfully',
      role: role[0],
    });
  } catch (error) {
    console.error('Create role error:', error);
    
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ 
        error: 'Role with this name already exists' 
      });
    }
    
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Update role
export const updateRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, permissions } = req.body;

    const roles = await query('SELECT * FROM roles WHERE id = ?', [id]);

    if (roles.length === 0) {
      return res.status(404).json({ error: 'Role not found' });
    }

    const permissionsJson = permissions ? JSON.stringify(permissions) : null;

    await query(
      `UPDATE roles SET 
       name = COALESCE(?, name),
       description = COALESCE(?, description),
       permissions = COALESCE(?, permissions)
       WHERE id = ?`,
      [name, description, permissionsJson, id]
    );

    const updated = await query('SELECT * FROM roles WHERE id = ?', [id]);
    updated[0].permissions = JSON.parse(updated[0].permissions);

    res.json({
      message: 'Role updated successfully',
      role: updated[0],
    });
  } catch (error) {
    console.error('Update role error:', error);
    
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ 
        error: 'Role with this name already exists' 
      });
    }
    
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Delete role
export const deleteRole = async (req, res) => {
  try {
    const { id } = req.params;

    const roles = await query('SELECT * FROM roles WHERE id = ?', [id]);

    if (roles.length === 0) {
      return res.status(404).json({ error: 'Role not found' });
    }

    // Check if role has users
    const users = await query(
      'SELECT COUNT(*) as count FROM users WHERE role_id = ?',
      [id]
    );

    if (users[0].count > 0) {
      return res.status(400).json({ 
        error: 'Cannot delete role with assigned users' 
      });
    }

    await query('DELETE FROM roles WHERE id = ?', [id]);

    res.json({ message: 'Role deleted successfully' });
  } catch (error) {
    console.error('Delete role error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
