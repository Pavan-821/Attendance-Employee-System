import React, { useState, useEffect } from 'react';
import { dashboardService } from '../services/apiService';
import { format } from 'date-fns';
import { BarChart, PieChart, TrendingUp, Users, Calendar, FileText } from 'lucide-react';

const Reports = () => {
  const [reportsData, setReportsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState({
    startDate: format(new Date(new Date().setMonth(new Date().getMonth() - 1)), 'yyyy-MM-dd'),
    endDate: format(new Date(), 'yyyy-MM-dd')
  });

  useEffect(() => {
    fetchReports();
  }, [dateRange]);

  const fetchReports = async () => {
    try {
      setLoading(true);
      
      // Fetch detailed reports data
      const data = await dashboardService.getDetailedReports({
        startDate: dateRange.startDate,
        endDate: dateRange.endDate
      });
      
      setReportsData(data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching reports:', error);
      setLoading(false);
    }
  };

  const handleFilter = (e) => {
    e.preventDefault();
    fetchReports();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-column items-center gap-3">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-gray-600">Loading reports...</span>
        </div>
      </div>
    );
  }

  // Process data for charts
  const getAttendanceChartData = () => {
    if (!reportsData || !reportsData.attendanceSummary) return [];
    
    // Calculate attendance percentages for top 10 employees
    const chartData = reportsData.attendanceSummary
      .slice(0, 10)
      .map(employee => {
        const totalDays = parseInt(employee.total_days || 0);
        const presentDays = parseInt(employee.present_days || 0);
        const attendanceRate = totalDays > 0 ? (presentDays / totalDays) * 100 : 0;
        
        return {
          name: `${employee.first_name} ${employee.last_name}`,
          attendance: Math.round(attendanceRate),
          present: presentDays,
          absent: parseInt(employee.absent_days || 0)
        };
      });
    
    return chartData;
  };

  const getLeaveDistributionData = () => {
    if (!reportsData || !reportsData.leaveRequests) return [];
    
    // Count leave requests by type
    const leaveTypeCount = {};
    reportsData.leaveRequests.forEach(request => {
      const type = request.leave_type_name || 'Unknown';
      leaveTypeCount[type] = (leaveTypeCount[type] || 0) + 1;
    });
    
    // Convert to chart format
    const chartData = Object.entries(leaveTypeCount).map(([type, count]) => ({
      name: type,
      value: count
    }));
    
    return chartData;
  };

  const attendanceChartData = getAttendanceChartData();
  const leaveDistributionData = getLeaveDistributionData();

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="page-header">
        <h1 className="page-title">Reports & Analytics</h1>
        <p className="page-subtitle">Comprehensive insights into attendance and leave patterns</p>
      </div>

      {/* Date Range Filter */}
      <div className="filter-bar">
        <form onSubmit={handleFilter} className="flex gap-4 items-end flex-wrap">
          <div className="filter-group">
            <label className="form-label">Start Date</label>
            <input
              type="date"
              className="form-input"
              value={dateRange.startDate}
              onChange={(e) => setDateRange({...dateRange, startDate: e.target.value})}
            />
          </div>
          <div className="filter-group">
            <label className="form-label">End Date</label>
            <input
              type="date"
              className="form-input"
              value={dateRange.endDate}
              onChange={(e) => setDateRange({...dateRange, endDate: e.target.value})}
            />
          </div>
          <button type="submit" className="btn btn-primary">
            Generate Report
          </button>
        </form>
      </div>

      {/* Summary Statistics */}
      {reportsData && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon stat-icon-primary">
              <Users size={24} />
            </div>
            <div className="stat-info">
              <p className="stat-label">Total Employees</p>
              <p className="stat-value">{reportsData.attendanceSummary.length}</p>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon stat-icon-success">
              <Calendar size={24} />
            </div>
            <div className="stat-info">
              <p className="stat-label">Avg. Attendance Rate</p>
              <p className="stat-value">
                {reportsData.attendanceSummary.length > 0 
                  ? `${(
                      (reportsData.attendanceSummary.reduce((sum, emp) => sum + parseInt(emp.present_days || 0), 0) /
                       reportsData.attendanceSummary.reduce((sum, emp) => sum + parseInt(emp.total_days || 1), 0)) * 100
                    ).toFixed(1)}%` 
                  : '0%'}
              </p>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon stat-icon-warning">
              <FileText size={24} />
            </div>
            <div className="stat-info">
              <p className="stat-label">Leave Requests</p>
              <p className="stat-value">{reportsData.leaveRequests.length}</p>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon stat-icon-info">
              <TrendingUp size={24} />
            </div>
            <div className="stat-info">
              <p className="stat-label">Departments</p>
              <p className="stat-value">{reportsData.departmentSummary.length}</p>
            </div>
          </div>
        </div>
      )}

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Attendance Chart */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Attendance Overview</h3>
          </div>
          <div className="chart-container">
            {attendanceChartData.length > 0 ? (
              <div className="p-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {attendanceChartData.slice(0, 4).map((employee, index) => (
                    <div key={index} className="border rounded-lg p-3">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-medium text-sm truncate">{employee.name}</span>
                        <span className="text-sm font-bold">{employee.attendance}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full" 
                          style={{ width: `${employee.attendance}%` }}
                        ></div>
                      </div>
                      <div className="flex justify-between text-xs text-gray-500 mt-1">
                        <span>Present: {employee.present}</span>
                        <span>Absent: {employee.absent}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="chart-placeholder">
                <BarChart size={48} />
                <p>No attendance data available</p>
              </div>
            )}
          </div>
        </div>
        
        {/* Leave Distribution */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Leave Distribution</h3>
          </div>
          <div className="chart-container">
            {leaveDistributionData.length > 0 ? (
              <div className="p-4">
                <div className="space-y-3">
                  {leaveDistributionData.map((item, index) => {
                    const colors = ['bg-blue-500', 'bg-green-500', 'bg-yellow-500', 'bg-red-500', 'bg-purple-500'];
                    const bgColor = colors[index % colors.length];
                    
                    return (
                      <div key={index} className="flex items-center">
                        <div className={`w-3 h-3 ${bgColor} rounded-full mr-3`}></div>
                        <div className="flex-1">
                          <div className="flex justify-between">
                            <span className="text-sm">{item.name}</span>
                            <span className="text-sm font-medium">{item.value}</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                            <div 
                              className={`${bgColor} h-2 rounded-full`} 
                              style={{ width: `${(item.value / Math.max(...leaveDistributionData.map(d => d.value)) * 100)}%` }}
                            ></div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="chart-placeholder">
                <PieChart size={48} />
                <p>No leave data available</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Detailed Reports */}
      <div className="grid grid-cols-1 gap-6">
        {/* Attendance Summary by Department */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Attendance Summary by Department</h3>
          </div>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Department</th>
                  <th>Total Employees</th>
                  <th>Present Today</th>
                  <th>Attendance Rate</th>
                </tr>
              </thead>
              <tbody>
                {reportsData && reportsData.departmentSummary.map((dept, index) => (
                  <tr key={index}>
                    <td>{dept.department}</td>
                    <td>{dept.total_employees}</td>
                    <td>{dept.present_employees}</td>
                    <td>
                      {dept.total_employees > 0 
                        ? `${((dept.present_employees / dept.total_employees) * 100).toFixed(1)}%` 
                        : '0%'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Employee Attendance Details */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Employee Attendance Details</h3>
          </div>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Employee ID</th>
                  <th>Department</th>
                  <th>Total Days</th>
                  <th>Present</th>
                  <th>Absent</th>
                  <th>Leave</th>
                  <th>Avg Hours</th>
                </tr>
              </thead>
              <tbody>
                {reportsData && reportsData.attendanceSummary.length > 0 ? (
                  reportsData.attendanceSummary.map((record, index) => (
                    <tr key={index}>
                      <td>
                        <div className="flex items-center gap-2">
                          <div className="avatar avatar-sm">
                            {record.first_name?.charAt(0)}{record.last_name?.charAt(0)}
                          </div>
                          <span>{record.first_name} {record.last_name}</span>
                        </div>
                      </td>
                      <td>{record.employee_id}</td>
                      <td>{record.department_name || '-'}</td>
                      <td>{record.total_days || 0}</td>
                      <td>{record.present_days || 0}</td>
                      <td>{record.absent_days || 0}</td>
                      <td>{record.leave_days || 0}</td>
                      <td>{record.avg_work_hours ? parseFloat(record.avg_work_hours).toFixed(2) : '0.00'}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" className="text-center py-12">
                      <div className="empty-state">
                        <div className="empty-state-icon">
                          <Calendar size={48} />
                        </div>
                        <h3 className="empty-state-title">No attendance data found</h3>
                        <p className="empty-state-description">No attendance records match your filter criteria.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Leave Requests */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Leave Requests</h3>
          </div>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Employee ID</th>
                  <th>Leave Type</th>
                  <th>Start Date</th>
                  <th>End Date</th>
                  <th>Days</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {reportsData && reportsData.leaveRequests.length > 0 ? (
                  reportsData.leaveRequests.map((request) => (
                    <tr key={request.id}>
                      <td>
                        <div className="flex items-center gap-2">
                          <div className="avatar avatar-sm">
                            {request.first_name?.charAt(0)}{request.last_name?.charAt(0)}
                          </div>
                          <span>{request.first_name} {request.last_name}</span>
                        </div>
                      </td>
                      <td>{request.employee_id}</td>
                      <td>{request.leave_type_name}</td>
                      <td>{format(new Date(request.start_date), 'MMM dd, yyyy')}</td>
                      <td>{format(new Date(request.end_date), 'MMM dd, yyyy')}</td>
                      <td>{request.days_count}</td>
                      <td>
                        <span className={`badge badge-${
                          request.status === 'approved' ? 'success' : 
                          request.status === 'rejected' ? 'danger' : 
                          'warning'
                        }`}>
                          {request.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="text-center py-12">
                      <div className="empty-state">
                        <div className="empty-state-icon">
                          <FileText size={48} />
                        </div>
                        <h3 className="empty-state-title">No leave requests found</h3>
                        <p className="empty-state-description">No leave requests match your filter criteria.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;