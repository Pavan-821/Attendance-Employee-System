import { query } from '../database/connection.js';
import { format, subDays, startOfMonth, endOfMonth } from 'date-fns';

// Get dashboard statistics
export const getDashboardStats = async (req, res) => {
  try {
    const today = format(new Date(), 'yyyy-MM-dd');
    const monthStart = format(startOfMonth(new Date()), 'yyyy-MM-dd');
    const monthEnd = format(endOfMonth(new Date()), 'yyyy-MM-dd');

    // Total employees
    const totalEmployees = await query(
      "SELECT COUNT(*) as count FROM users WHERE status = 'active'"
    );

    // Today's attendance
    const todayAttendance = await query(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END) as present,
        SUM(CASE WHEN status = 'absent' THEN 1 ELSE 0 END) as absent,
        SUM(CASE WHEN status = 'late' THEN 1 ELSE 0 END) as late,
        SUM(CASE WHEN status = 'on_leave' THEN 1 ELSE 0 END) as on_leave
      FROM attendance 
      WHERE date = ?
    `, [today]);

    // Pending leave requests
    const pendingLeaves = await query(
      "SELECT COUNT(*) as count FROM leave_requests WHERE status = 'pending'"
    );

    // This month's attendance rate
    const monthAttendance = await query(`
      SELECT 
        COUNT(DISTINCT user_id) as total_employees,
        COUNT(*) as total_records,
        SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END) as present_count
      FROM attendance 
      WHERE date BETWEEN ? AND ?
    `, [monthStart, monthEnd]);

    const attendanceRate = monthAttendance[0].total_records > 0
      ? ((monthAttendance[0].present_count / monthAttendance[0].total_records) * 100).toFixed(2)
      : 0;

    // Department-wise attendance today
    const deptAttendance = await query(`
      SELECT 
        d.name as department,
        COUNT(DISTINCT u.id) as total_employees,
        COUNT(DISTINCT a.user_id) as present_employees
      FROM departments d
      LEFT JOIN users u ON d.id = u.department_id AND u.status = 'active'
      LEFT JOIN attendance a ON u.id = a.user_id AND a.date = ? AND a.status = 'present'
      GROUP BY d.id, d.name
      ORDER BY d.name
    `, [today]);

    // Recent leave requests
    const recentLeaves = await query(`
      SELECT lr.*, u.first_name, u.last_name, u.employee_id,
       lt.name as leave_type_name
      FROM leave_requests lr
      LEFT JOIN users u ON lr.user_id = u.id
      LEFT JOIN leave_types lt ON lr.leave_type_id = lt.id
      WHERE lr.status = 'pending'
      ORDER BY lr.created_at DESC
      LIMIT 5
    `);

    // Last 7 days attendance trend
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const date = format(subDays(new Date(), i), 'yyyy-MM-dd');
      last7Days.push(date);
    }

    const attendanceTrend = await query(`
      SELECT 
        date,
        COUNT(*) as total,
        SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END) as present,
        SUM(CASE WHEN status = 'absent' THEN 1 ELSE 0 END) as absent,
        SUM(CASE WHEN status = 'on_leave' THEN 1 ELSE 0 END) as on_leave
      FROM attendance
      WHERE date IN (${last7Days.map(() => '?').join(',')})
      GROUP BY date
      ORDER BY date
    `, last7Days);

    res.json({
      totalEmployees: totalEmployees[0].count,
      todayAttendance: todayAttendance[0],
      pendingLeaves: pendingLeaves[0].count,
      monthlyAttendanceRate: parseFloat(attendanceRate),
      departmentAttendance: deptAttendance,
      recentLeaveRequests: recentLeaves,
      attendanceTrend,
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get detailed reports data
export const getDetailedReports = async (req, res) => {
  try {
    const { startDate, endDate, departmentId } = req.query;
    
    // Validate date range
    if (!startDate || !endDate) {
      return res.status(400).json({ error: 'Start date and end date are required' });
    }
    
    // Build query for attendance summary
    let attendanceQuery = `
      SELECT 
        u.id, u.employee_id, u.first_name, u.last_name,
        d.name as department_name,
        COUNT(a.id) as total_days,
        SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) as present_days,
        SUM(CASE WHEN a.status = 'absent' THEN 1 ELSE 0 END) as absent_days,
        SUM(CASE WHEN a.status = 'on_leave' THEN 1 ELSE 0 END) as leave_days,
        SUM(CASE WHEN a.status = 'late' THEN 1 ELSE 0 END) as late_days,
        AVG(a.work_hours) as avg_work_hours
      FROM users u
      LEFT JOIN departments d ON u.department_id = d.id
      LEFT JOIN attendance a ON u.id = a.user_id AND a.date BETWEEN ? AND ?
      WHERE u.status = 'active'
    `;
    
    const attendanceParams = [startDate, endDate];
    
    // Add department filter if specified
    if (departmentId) {
      attendanceQuery += ' AND u.department_id = ?';
      attendanceParams.push(departmentId);
    }
    
    attendanceQuery += ' GROUP BY u.id, u.employee_id, u.first_name, u.last_name, d.name ORDER BY u.first_name, u.last_name';
    
    const attendanceSummary = await query(attendanceQuery, attendanceParams);
    
    // Get leave requests within date range
    let leaveQuery = `
      SELECT 
        lr.*, 
        u.first_name, u.last_name, u.employee_id,
        lt.name as leave_type_name,
        d.name as department_name
      FROM leave_requests lr
      LEFT JOIN users u ON lr.user_id = u.id
      LEFT JOIN leave_types lt ON lr.leave_type_id = lt.id
      LEFT JOIN departments d ON u.department_id = d.id
      WHERE lr.start_date BETWEEN ? AND ?
    `;
    
    const leaveParams = [startDate, endDate];
    
    // Add department filter if specified
    if (departmentId) {
      leaveQuery += ' AND u.department_id = ?';
      leaveParams.push(departmentId);
    }
    
    leaveQuery += ' ORDER BY lr.created_at DESC';
    
    const leaveRequests = await query(leaveQuery, leaveParams);
    
    // Get department-wise attendance summary
    let deptQuery = `
      SELECT 
        d.name as department,
        COUNT(DISTINCT u.id) as total_employees,
        COUNT(DISTINCT CASE WHEN a.status = 'present' THEN u.id END) as present_employees
      FROM departments d
      LEFT JOIN users u ON d.id = u.department_id AND u.status = 'active'
      LEFT JOIN attendance a ON u.id = a.user_id AND a.date BETWEEN ? AND ? AND a.status = 'present'
    `;
    
    const deptParams = [startDate, endDate];
    
    // Add department filter if specified
    if (departmentId) {
      deptQuery += ' WHERE d.id = ?';
      deptParams.push(departmentId);
    }
    
    deptQuery += ' GROUP BY d.id, d.name ORDER BY d.name';
    
    const departmentSummary = await query(deptQuery, deptParams);
    
    res.json({
      attendanceSummary,
      leaveRequests,
      departmentSummary
    });
  } catch (error) {
    console.error('Get detailed reports error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get employee dashboard (for individual employees)
export const getEmployeeDashboard = async (req, res) => {
  try {
    const userId = req.user.id;
    const today = format(new Date(), 'yyyy-MM-dd');
    const monthStart = format(startOfMonth(new Date()), 'yyyy-MM-dd');
    const monthEnd = format(endOfMonth(new Date()), 'yyyy-MM-dd');

    // Today's attendance
    const todayAttendance = await query(
      'SELECT * FROM attendance WHERE user_id = ? AND date = ?',
      [userId, today]
    );

    // This month's attendance
    const monthAttendance = await query(`
      SELECT 
        COUNT(*) as total_days,
        SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END) as present_days,
        SUM(CASE WHEN status = 'absent' THEN 1 ELSE 0 END) as absent_days,
        SUM(CASE WHEN status = 'late' THEN 1 ELSE 0 END) as late_days,
        SUM(CASE WHEN status = 'on_leave' THEN 1 ELSE 0 END) as leave_days,
        AVG(work_hours) as avg_work_hours
      FROM attendance
      WHERE user_id = ? AND date BETWEEN ? AND ?
    `, [userId, monthStart, monthEnd]);

    // Leave balance
    const currentYear = new Date().getFullYear();
    const yearStart = `${currentYear}-01-01`;
    const yearEnd = `${currentYear}-12-31`;

    const leaveTypes = await query('SELECT * FROM leave_types');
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

    const leaveBalance = leaveTypes.map(type => ({
      leaveTypeName: type.name,
      totalDays: type.days_allowed,
      usedDays: usedLeaveMap[type.id] || 0,
      remainingDays: type.days_allowed - (usedLeaveMap[type.id] || 0),
    }));

    // Recent leave requests
    const recentLeaves = await query(`
      SELECT lr.*, lt.name as leave_type_name
      FROM leave_requests lr
      LEFT JOIN leave_types lt ON lr.leave_type_id = lt.id
      WHERE lr.user_id = ?
      ORDER BY lr.created_at DESC
      LIMIT 5
    `, [userId]);

    // Last 7 days attendance
    const last7DaysAttendance = await query(`
      SELECT *
      FROM attendance
      WHERE user_id = ? AND date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
      ORDER BY date DESC
    `, [userId]);

    res.json({
      todayAttendance: todayAttendance.length > 0 ? todayAttendance[0] : null,
      monthlyStats: monthAttendance[0],
      leaveBalance,
      recentLeaveRequests: recentLeaves,
      recentAttendance: last7DaysAttendance,
    });
  } catch (error) {
    console.error('Get employee dashboard error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
