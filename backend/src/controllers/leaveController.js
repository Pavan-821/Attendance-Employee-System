import { query } from '../database/connection.js';
import { differenceInDays, parseISO } from 'date-fns';

// Apply for leave
export const applyLeave = async (req, res) => {
  try {
    const { leaveTypeId, startDate, endDate, reason } = req.body;
    const userId = req.user.id;

    // Calculate days
    const start = parseISO(startDate);
    const end = parseISO(endDate);
    const daysCount = differenceInDays(end, start) + 1;

    if (daysCount <= 0) {
      return res.status(400).json({ 
        error: 'End date must be after or equal to start date' 
      });
    }

    // Check if leave type exists
    const leaveTypes = await query(
      'SELECT * FROM leave_types WHERE id = ?',
      [leaveTypeId]
    );

    if (leaveTypes.length === 0) {
      return res.status(404).json({ error: 'Leave type not found' });
    }

    // Check for overlapping leave requests
    const overlapping = await query(
      `SELECT * FROM leave_requests 
       WHERE user_id = ? 
       AND status NOT IN ('rejected', 'cancelled')
       AND ((start_date BETWEEN ? AND ?) OR (end_date BETWEEN ? AND ?) 
       OR (start_date <= ? AND end_date >= ?))`,
      [userId, startDate, endDate, startDate, endDate, startDate, endDate]
    );

    if (overlapping.length > 0) {
      return res.status(400).json({ 
        error: 'You already have a leave request for this period' 
      });
    }

    // Insert leave request
    const result = await query(
      `INSERT INTO leave_requests (user_id, leave_type_id, start_date, end_date, 
       days_count, reason, status) 
       VALUES (?, ?, ?, ?, ?, ?, 'pending')`,
      [userId, leaveTypeId, startDate, endDate, daysCount, reason]
    );

    const leaveRequest = await query(
      `SELECT lr.*, lt.name as leave_type_name, 
       u.first_name, u.last_name, u.employee_id
       FROM leave_requests lr
       LEFT JOIN leave_types lt ON lr.leave_type_id = lt.id
       LEFT JOIN users u ON lr.user_id = u.id
       WHERE lr.id = ?`,
      [result.insertId]
    );

    res.status(201).json({
      message: 'Leave request submitted successfully',
      leaveRequest: leaveRequest[0],
    });
  } catch (error) {
    console.error('Apply leave error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get leave requests (user's own or all for admin/manager)
export const getLeaveRequests = async (req, res) => {
  try {
    const { 
      userId, 
      status, 
      startDate, 
      endDate,
      page = 1,
      limit = 10 
    } = req.query;

    console.log('[DEBUG] getLeaveRequests - page:', page, 'limit:', limit, 'types:', typeof page, typeof limit);

    let queryStr = `
      SELECT lr.*, lt.name as leave_type_name, 
       u.first_name, u.last_name, u.employee_id, u.email,
       d.name as department_name,
       approver.first_name as approver_first_name,
       approver.last_name as approver_last_name
      FROM leave_requests lr
      LEFT JOIN leave_types lt ON lr.leave_type_id = lt.id
      LEFT JOIN users u ON lr.user_id = u.id
      LEFT JOIN departments d ON u.department_id = d.id
      LEFT JOIN users approver ON lr.approved_by = approver.id
      WHERE 1=1
    `;
    const params = [];

    // Filter by user
    if (userId) {
      queryStr += ' AND lr.user_id = ?';
      params.push(userId);
    } else if (req.user.role === 'employee') {
      // Employees can only see their own requests
      queryStr += ' AND lr.user_id = ?';
      params.push(req.user.id);
    }

    // Filter by status
    if (status) {
      queryStr += ' AND lr.status = ?';
      params.push(status);
    }

    // Filter by date range
    if (startDate && endDate) {
      queryStr += ' AND ((lr.start_date BETWEEN ? AND ?) OR (lr.end_date BETWEEN ? AND ?))';
      params.push(startDate, endDate, startDate, endDate);
    }

    queryStr += ' ORDER BY lr.created_at DESC';

    // Get total count BEFORE adding pagination
    const countQuery = queryStr.replace(
      /SELECT lr\.\*, lt\.name as leave_type_name,[\s\S]*?FROM/,
      'SELECT COUNT(*) as total FROM'
    );
    const countResult = await query(countQuery, params);
    const total = countResult && countResult[0] ? countResult[0].total : 0;

    // Add pagination - ensure integers
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const offset = (pageNum - 1) * limitNum;
    queryStr += ` LIMIT ${limitNum} OFFSET ${offset}`;
    // Don't add to params - using template literals for LIMIT/OFFSET
    
    console.log('[DEBUG] Final SQL:', queryStr);
    console.log('[DEBUG] All params:', params);

    const requests = await query(queryStr, params);

    res.json({
      requests,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get leave requests error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get single leave request
export const getLeaveRequest = async (req, res) => {
  try {
    const { id } = req.params;

    const requests = await query(
      `SELECT lr.*, lt.name as leave_type_name, lt.days_allowed,
       u.first_name, u.last_name, u.employee_id, u.email,
       d.name as department_name,
       approver.first_name as approver_first_name,
       approver.last_name as approver_last_name
       FROM leave_requests lr
       LEFT JOIN leave_types lt ON lr.leave_type_id = lt.id
       LEFT JOIN users u ON lr.user_id = u.id
       LEFT JOIN departments d ON u.department_id = d.id
       LEFT JOIN users approver ON lr.approved_by = approver.id
       WHERE lr.id = ?`,
      [id]
    );

    if (requests.length === 0) {
      return res.status(404).json({ error: 'Leave request not found' });
    }

    const request = requests[0];

    // Check permissions
    if (
      req.user.role === 'employee' && 
      request.user_id !== req.user.id
    ) {
      return res.status(403).json({ 
        error: 'You can only view your own leave requests' 
      });
    }

    res.json({ leaveRequest: request });
  } catch (error) {
    console.error('Get leave request error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Approve leave request (admin/manager)
export const approveLeave = async (req, res) => {
  try {
    const { id } = req.params;

    // Get leave request
    const requests = await query(
      'SELECT * FROM leave_requests WHERE id = ?',
      [id]
    );

    if (requests.length === 0) {
      return res.status(404).json({ error: 'Leave request not found' });
    }

    const request = requests[0];

    if (request.status !== 'pending') {
      return res.status(400).json({ 
        error: `Cannot approve leave request with status: ${request.status}` 
      });
    }

    // Update leave request
    await query(
      `UPDATE leave_requests 
       SET status = 'approved', approved_by = ?, approval_date = NOW() 
       WHERE id = ?`,
      [req.user.id, id]
    );

    // Mark attendance as on_leave for the leave period
    const { user_id, start_date, end_date } = request;
    const startDate = new Date(start_date);
    const endDate = new Date(end_date);

    for (
      let date = new Date(startDate); 
      date <= endDate; 
      date.setDate(date.getDate() + 1)
    ) {
      const dateStr = date.toISOString().split('T')[0];
      
      await query(
        `INSERT INTO attendance (user_id, date, status) 
         VALUES (?, ?, 'on_leave')
         ON DUPLICATE KEY UPDATE status = 'on_leave'`,
        [user_id, dateStr]
      );
    }

    const updated = await query(
      `SELECT lr.*, lt.name as leave_type_name,
       u.first_name, u.last_name, u.employee_id
       FROM leave_requests lr
       LEFT JOIN leave_types lt ON lr.leave_type_id = lt.id
       LEFT JOIN users u ON lr.user_id = u.id
       WHERE lr.id = ?`,
      [id]
    );

    res.json({
      message: 'Leave request approved successfully',
      leaveRequest: updated[0],
    });
  } catch (error) {
    console.error('Approve leave error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Reject leave request (admin/manager)
export const rejectLeave = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    // Get leave request
    const requests = await query(
      'SELECT * FROM leave_requests WHERE id = ?',
      [id]
    );

    if (requests.length === 0) {
      return res.status(404).json({ error: 'Leave request not found' });
    }

    const request = requests[0];

    if (request.status !== 'pending') {
      return res.status(400).json({ 
        error: `Cannot reject leave request with status: ${request.status}` 
      });
    }

    // Update leave request
    await query(
      `UPDATE leave_requests 
       SET status = 'rejected', approved_by = ?, approval_date = NOW(), 
       rejection_reason = ? 
       WHERE id = ?`,
      [req.user.id, reason || 'No reason provided', id]
    );

    const updated = await query(
      `SELECT lr.*, lt.name as leave_type_name,
       u.first_name, u.last_name, u.employee_id
       FROM leave_requests lr
       LEFT JOIN leave_types lt ON lr.leave_type_id = lt.id
       LEFT JOIN users u ON lr.user_id = u.id
       WHERE lr.id = ?`,
      [id]
    );

    res.json({
      message: 'Leave request rejected successfully',
      leaveRequest: updated[0],
    });
  } catch (error) {
    console.error('Reject leave error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Cancel leave request (user's own)
export const cancelLeave = async (req, res) => {
  try {
    const { id } = req.params;

    // Get leave request
    const requests = await query(
      'SELECT * FROM leave_requests WHERE id = ?',
      [id]
    );

    if (requests.length === 0) {
      return res.status(404).json({ error: 'Leave request not found' });
    }

    const request = requests[0];

    // Check if user owns this request
    if (request.user_id !== req.user.id && req.user.role === 'employee') {
      return res.status(403).json({ 
        error: 'You can only cancel your own leave requests' 
      });
    }

    if (request.status === 'cancelled' || request.status === 'rejected') {
      return res.status(400).json({ 
        error: `Cannot cancel leave request with status: ${request.status}` 
      });
    }

    // Update leave request
    await query(
      `UPDATE leave_requests SET status = 'cancelled' WHERE id = ?`,
      [id]
    );

    // Remove on_leave attendance records if it was approved
    if (request.status === 'approved') {
      await query(
        `DELETE FROM attendance 
         WHERE user_id = ? AND date BETWEEN ? AND ? AND status = 'on_leave'`,
        [request.user_id, request.start_date, request.end_date]
      );
    }

    res.json({ message: 'Leave request cancelled successfully' });
  } catch (error) {
    console.error('Cancel leave error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get leave balance
export const getLeaveBalance = async (req, res) => {
  try {
    const userId = req.query.userId || req.user.id;

    // Check permissions
    if (userId != req.user.id && req.user.role === 'employee') {
      return res.status(403).json({ 
        error: 'You can only view your own leave balance' 
      });
    }

    // Get all leave types
    const leaveTypes = await query('SELECT * FROM leave_types');

    // Get used leave for current year
    const currentYear = new Date().getFullYear();
    const yearStart = `${currentYear}-01-01`;
    const yearEnd = `${currentYear}-12-31`;

    const usedLeave = await query(
      `SELECT leave_type_id, SUM(days_count) as days_used
       FROM leave_requests
       WHERE user_id = ? 
       AND status = 'approved'
       AND start_date BETWEEN ? AND ?
       GROUP BY leave_type_id`,
      [userId, yearStart, yearEnd]
    );

    const usedLeaveMap = {};
    usedLeave.forEach(item => {
      usedLeaveMap[item.leave_type_id] = parseFloat(item.days_used);
    });

    const balance = leaveTypes.map(type => ({
      leaveTypeId: type.id,
      leaveTypeName: type.name,
      totalDays: type.days_allowed,
      usedDays: usedLeaveMap[type.id] || 0,
      remainingDays: type.days_allowed - (usedLeaveMap[type.id] || 0),
    }));

    res.json({ balance });
  } catch (error) {
    console.error('Get leave balance error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get leave types
export const getLeaveTypes = async (req, res) => {
  try {
    const leaveTypes = await query('SELECT * FROM leave_types ORDER BY name');
    res.json({ leaveTypes });
  } catch (error) {
    console.error('Get leave types error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
