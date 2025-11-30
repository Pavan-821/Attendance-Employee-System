import { query } from '../database/connection.js';
import { format, parseISO, differenceInHours, differenceInMinutes } from 'date-fns';

// Check in
export const checkIn = async (req, res) => {
  try {
    const userId = req.user.id;
    const today = format(new Date(), 'yyyy-MM-dd');
    const currentTime = format(new Date(), 'HH:mm:ss');

    // Check if already checked in today
    const existing = await query(
      'SELECT * FROM attendance WHERE user_id = ? AND date = ?',
      [userId, today]
    );

    if (existing.length > 0) {
      return res.status(400).json({ 
        error: 'Already checked in today',
        attendance: existing[0]
      });
    }

    // Insert check-in record
    const result = await query(
      'INSERT INTO attendance (user_id, date, check_in, status) VALUES (?, ?, ?, ?)',
      [userId, today, currentTime, 'present']
    );

    const attendance = await query(
      'SELECT * FROM attendance WHERE id = ?',
      [result.insertId]
    );

    res.status(201).json({
      message: 'Checked in successfully',
      attendance: attendance[0],
    });
  } catch (error) {
    console.error('Check-in error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Check out
export const checkOut = async (req, res) => {
  try {
    const userId = req.user.id;
    const today = format(new Date(), 'yyyy-MM-dd');
    const currentTime = format(new Date(), 'HH:mm:ss');

    // Get today's attendance
    const attendance = await query(
      'SELECT * FROM attendance WHERE user_id = ? AND date = ?',
      [userId, today]
    );

    if (attendance.length === 0) {
      return res.status(400).json({ 
        error: 'No check-in record found for today' 
      });
    }

    if (attendance[0].check_out) {
      return res.status(400).json({ 
        error: 'Already checked out today',
        attendance: attendance[0]
      });
    }

    // Calculate work hours
    const checkIn = new Date(`${today}T${attendance[0].check_in}`);
    const checkOut = new Date(`${today}T${currentTime}`);
    const workHours = differenceInMinutes(checkOut, checkIn) / 60;

    // Update check-out
    await query(
      'UPDATE attendance SET check_out = ?, work_hours = ? WHERE id = ?',
      [currentTime, workHours.toFixed(2), attendance[0].id]
    );

    const updated = await query(
      'SELECT * FROM attendance WHERE id = ?',
      [attendance[0].id]
    );

    res.json({
      message: 'Checked out successfully',
      attendance: updated[0],
    });
  } catch (error) {
    console.error('Check-out error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get today's attendance status
export const getTodayStatus = async (req, res) => {
  try {
    const userId = req.user.id;
    const today = format(new Date(), 'yyyy-MM-dd');

    const attendance = await query(
      'SELECT * FROM attendance WHERE user_id = ? AND date = ?',
      [userId, today]
    );

    res.json({
      date: today,
      attendance: attendance.length > 0 ? attendance[0] : null,
      hasCheckedIn: attendance.length > 0,
      hasCheckedOut: attendance.length > 0 && attendance[0].check_out !== null,
    });
  } catch (error) {
    console.error('Get today status error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get attendance records (with filters)
export const getAttendanceRecords = async (req, res) => {
  try {
    const { 
      userId, 
      startDate, 
      endDate, 
      status,
      page = 1,
      limit = 10 
    } = req.query;

    const targetUserId = userId || req.user.id;

    // Check permissions
    if (targetUserId != req.user.id && req.user.role === 'employee') {
      return res.status(403).json({ 
        error: 'You can only view your own attendance records' 
      });
    }

    let queryStr = `
      SELECT a.*, u.employee_id, u.first_name, u.last_name, d.name as department_name
      FROM attendance a
      LEFT JOIN users u ON a.user_id = u.id
      LEFT JOIN departments d ON u.department_id = d.id
      WHERE a.user_id = ?
    `;
    const params = [targetUserId];

    if (startDate) {
      queryStr += ' AND a.date >= ?';
      params.push(startDate);
    }

    if (endDate) {
      queryStr += ' AND a.date <= ?';
      params.push(endDate);
    }

    if (status) {
      queryStr += ' AND a.status = ?';
      params.push(status);
    }

    queryStr += ' ORDER BY a.date DESC';

    // Get total count
    const countQuery = queryStr.replace(
      'SELECT a.*, u.employee_id, u.first_name, u.last_name, d.name as department_name',
      'SELECT COUNT(*) as total'
    );
    const countResult = await query(countQuery, params);
    const total = countResult && countResult[0] ? countResult[0].total : 0;

    // Add pagination - use template literals for LIMIT/OFFSET
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const offset = (pageNum - 1) * limitNum;
    queryStr += ` LIMIT ${limitNum} OFFSET ${offset}`;
    // Don't add to params - using template literals

    const records = await query(queryStr, params);

    res.json({
      records,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get attendance records error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get attendance statistics
export const getAttendanceStats = async (req, res) => {
  try {
    const { userId, startDate, endDate } = req.query;
    const targetUserId = userId || req.user.id;

    // Check permissions
    if (targetUserId != req.user.id && req.user.role === 'employee') {
      return res.status(403).json({ 
        error: 'You can only view your own statistics' 
      });
    }

    let dateFilter = '';
    const params = [targetUserId];

    if (startDate && endDate) {
      dateFilter = 'AND date BETWEEN ? AND ?';
      params.push(startDate, endDate);
    }

    const stats = await query(
      `SELECT 
        COUNT(*) as total_days,
        SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END) as present_days,
        SUM(CASE WHEN status = 'absent' THEN 1 ELSE 0 END) as absent_days,
        SUM(CASE WHEN status = 'half_day' THEN 1 ELSE 0 END) as half_days,
        SUM(CASE WHEN status = 'late' THEN 1 ELSE 0 END) as late_days,
        SUM(CASE WHEN status = 'on_leave' THEN 1 ELSE 0 END) as leave_days,
        AVG(work_hours) as avg_work_hours,
        SUM(work_hours) as total_work_hours
      FROM attendance 
      WHERE user_id = ? ${dateFilter}`,
      params
    );

    res.json({ statistics: stats[0] });
  } catch (error) {
    console.error('Get attendance stats error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Admin: Get all employees attendance for a specific date
export const getAttendanceByDate = async (req, res) => {
  try {
    const { date } = req.params;

    const records = await query(
      `SELECT a.*, u.employee_id, u.first_name, u.last_name, u.email,
       d.name as department_name, r.name as role_name
       FROM attendance a
       LEFT JOIN users u ON a.user_id = u.id
       LEFT JOIN departments d ON u.department_id = d.id
       LEFT JOIN roles r ON u.role_id = r.id
       WHERE a.date = ?
       ORDER BY u.first_name, u.last_name`,
      [date]
    );

    res.json({ records });
  } catch (error) {
    console.error('Get attendance by date error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Admin: Mark attendance manually
export const markAttendance = async (req, res) => {
  try {
    const { userId, date, checkIn, checkOut, status, notes } = req.body;

    // Calculate work hours if both check-in and check-out are provided
    let workHours = null;
    if (checkIn && checkOut) {
      const checkInTime = new Date(`${date}T${checkIn}`);
      const checkOutTime = new Date(`${date}T${checkOut}`);
      workHours = differenceInMinutes(checkOutTime, checkInTime) / 60;
    }

    // Check if attendance already exists
    const existing = await query(
      'SELECT * FROM attendance WHERE user_id = ? AND date = ?',
      [userId, date]
    );

    if (existing.length > 0) {
      // Update existing
      await query(
        `UPDATE attendance SET check_in = ?, check_out = ?, status = ?, 
         work_hours = ?, notes = ? WHERE user_id = ? AND date = ?`,
        [checkIn, checkOut, status, workHours, notes, userId, date]
      );

      const updated = await query(
        'SELECT * FROM attendance WHERE user_id = ? AND date = ?',
        [userId, date]
      );

      return res.json({
        message: 'Attendance updated successfully',
        attendance: updated[0],
      });
    }

    // Insert new
    const result = await query(
      `INSERT INTO attendance (user_id, date, check_in, check_out, status, work_hours, notes) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [userId, date, checkIn, checkOut, status, workHours, notes]
    );

    const attendance = await query(
      'SELECT * FROM attendance WHERE id = ?',
      [result.insertId]
    );

    res.status(201).json({
      message: 'Attendance marked successfully',
      attendance: attendance[0],
    });
  } catch (error) {
    console.error('Mark attendance error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Admin: Get attendance summary for all employees
export const getAttendanceSummary = async (req, res) => {
  try {
    const { startDate, endDate, departmentId } = req.query;

    let queryStr = `
      SELECT 
        u.id, u.employee_id, u.first_name, u.last_name, u.email,
        d.name as department_name,
        COUNT(a.id) as total_days,
        SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) as present_days,
        SUM(CASE WHEN a.status = 'absent' THEN 1 ELSE 0 END) as absent_days,
        SUM(CASE WHEN a.status = 'on_leave' THEN 1 ELSE 0 END) as leave_days,
        AVG(a.work_hours) as avg_work_hours
      FROM users u
      LEFT JOIN departments d ON u.department_id = d.id
      LEFT JOIN attendance a ON u.id = a.user_id
    `;

    const params = [];
    const conditions = [];

    if (startDate && endDate) {
      conditions.push('a.date BETWEEN ? AND ?');
      params.push(startDate, endDate);
    }

    if (departmentId) {
      conditions.push('u.department_id = ?');
      params.push(departmentId);
    }

    if (conditions.length > 0) {
      queryStr += ' WHERE ' + conditions.join(' AND ');
    }

    queryStr += ' GROUP BY u.id ORDER BY u.first_name, u.last_name';

    const summary = await query(queryStr, params);

    res.json({ summary });
  } catch (error) {
    console.error('Get attendance summary error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Admin/Manager: Get all attendance records for all employees
export const getAllAttendanceRecords = async (req, res) => {
  try {
    const { 
      startDate, 
      endDate, 
      status,
      departmentId,
      page = 1,
      limit = 10 
    } = req.query;

    let queryStr = `
      SELECT a.*, u.employee_id, u.first_name, u.last_name, u.email,
      d.name as department_name, r.name as role_name
      FROM attendance a
      LEFT JOIN users u ON a.user_id = u.id
      LEFT JOIN departments d ON u.department_id = d.id
      LEFT JOIN roles r ON u.role_id = r.id
      WHERE 1=1
    `;
    const params = [];

    if (startDate) {
      queryStr += ' AND a.date >= ?';
      params.push(startDate);
    }

    if (endDate) {
      queryStr += ' AND a.date <= ?';
      params.push(endDate);
    }

    if (status) {
      queryStr += ' AND a.status = ?';
      params.push(status);
    }

    if (departmentId) {
      queryStr += ' AND u.department_id = ?';
      params.push(departmentId);
    }

    queryStr += ' ORDER BY a.date DESC, u.first_name, u.last_name';

    // Get total count
    const countQuery = queryStr.replace(
      'SELECT a.*, u.employee_id, u.first_name, u.last_name, u.email,\\n      d.name as department_name, r.name as role_name',
      'SELECT COUNT(*) as total'
    );
    const countResult = await query(countQuery, params);
    const total = countResult && countResult[0] ? countResult[0].total : 0;

    // Add pagination - use template literals for LIMIT/OFFSET
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const offset = (pageNum - 1) * limitNum;
    queryStr += ` LIMIT ${limitNum} OFFSET ${offset}`;
    // Don't add to params - using template literals

    const records = await query(queryStr, params);

    res.json({
      records,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get all attendance records error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
