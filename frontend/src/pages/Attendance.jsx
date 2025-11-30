import React, { useState, useEffect } from 'react';
import { attendanceService } from '../services/apiService';
import { format } from 'date-fns';
import { Calendar, Clock, CheckCircle, XCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Attendance = () => {
  const { user, isAdmin, isManager } = useAuth();
  const [records, setRecords] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    fetchAttendance();
  }, []);

  const fetchAttendance = async () => {
    try {
      setLoading(true);
      const params = {};
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      if (isAdmin || isManager) {
        // For managers and admins, fetch all attendance records
        const recordsData = await attendanceService.getAllRecords(params);
        setRecords(recordsData.records);
        
        // Simple stats for all employees view
        setStats({
          total_records: recordsData.records.length,
          present_today: recordsData.records.filter(r => r.status === 'present').length,
          absent_today: recordsData.records.filter(r => r.status === 'absent').length,
        });
      } else {
        // For employees, fetch their own attendance records
        const [recordsData, statsData] = await Promise.all([
          attendanceService.getRecords(params),
          attendanceService.getStats(params),
        ]);

        setRecords(recordsData.records);
        setStats(statsData.statistics);
      }
    } catch (error) {
      console.error('Error fetching attendance:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilter = (e) => {
    e.preventDefault();
    fetchAttendance();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-column items-center gap-3">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-gray-600">Loading attendance records...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="page-header">
        <h1 className="page-title">
          {isAdmin || isManager ? 'All Employee Attendance' : 'My Attendance Records'}
        </h1>
        <p className="page-subtitle">
          {isAdmin || isManager 
            ? 'View and manage attendance records for all employees' 
            : 'View your attendance history and statistics'}
        </p>
      </div>

      {stats && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon stat-icon-primary">
              <Calendar size={24} />
            </div>
            <div className="stat-info">
              <p className="stat-label">Total Records</p>
              <p className="stat-value">{stats.total_records || stats.total_days || 0}</p>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon stat-icon-success">
              <CheckCircle size={24} />
            </div>
            <div className="stat-info">
              <p className="stat-label">Present Days</p>
              <p className="stat-value">{stats.present_today || stats.present_days || 0}</p>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon stat-icon-danger">
              <XCircle size={24} />
            </div>
            <div className="stat-info">
              <p className="stat-label">Absent Days</p>
              <p className="stat-value">{stats.absent_today || stats.absent_days || 0}</p>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon stat-icon-warning">
              <Clock size={24} />
            </div>
            <div className="stat-info">
              <p className="stat-label">Avg Work Hours</p>
              <p className="stat-value">
                {stats.avg_work_hours ? parseFloat(stats.avg_work_hours).toFixed(1) : '0.0'}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="filter-bar">
        <form onSubmit={handleFilter} className="flex gap-4 items-end flex-wrap">
          <div className="filter-group">
            <label className="form-label">Start Date</label>
            <input
              type="date"
              className="form-input"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
          <div className="filter-group">
            <label className="form-label">End Date</label>
            <input
              type="date"
              className="form-input"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <button type="submit" className="btn btn-primary">
              Filter
            </button>
            <button 
              type="button" 
              className="btn btn-outline"
              onClick={() => {
                setStartDate('');
                setEndDate('');
                fetchAttendance();
              }}
            >
              Clear
            </button>
          </div>
        </form>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Attendance Records</h3>
        </div>
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                {isAdmin || isManager ? (
                  // Show employee details for managers and admins
                  <>
                    <th>Employee</th>
                    <th>Department</th>
                  </>
                ) : null}
                <th>Date</th>
                <th>Check In</th>
                <th>Check Out</th>
                <th>Work Hours</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {records.length > 0 ? (
                records.map((record) => (
                  <tr key={record.id}>
                    {isAdmin || isManager ? (
                      // Show employee details for managers and admins
                      <>
                        <td>
                          <div className="flex items-center gap-2">
                            <div className="avatar avatar-sm">
                              {record.first_name?.charAt(0)}{record.last_name?.charAt(0)}
                            </div>
                            <div>
                              <div className="font-medium">{record.first_name} {record.last_name}</div>
                              <div className="text-sm text-gray-600">{record.employee_id}</div>
                            </div>
                          </div>
                        </td>
                        <td>{record.department_name || '-'}</td>
                      </>
                    ) : null}
                    <td>{format(new Date(record.date), 'MMM dd, yyyy')}</td>
                    <td>{record.check_in || '-'}</td>
                    <td>{record.check_out || '-'}</td>
                    <td>{record.work_hours ? parseFloat(record.work_hours).toFixed(2) : '-'}</td>
                    <td>
                      <span className={`badge badge-${
                        record.status === 'present' ? 'success' : 
                        record.status === 'absent' ? 'danger' : 
                        record.status === 'on_leave' ? 'info' : 'warning'
                      }`}>
                        {record.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={isAdmin || isManager ? "7" : "5"} className="text-center py-12">
                    <div className="empty-state">
                      <div className="empty-state-icon">
                        <Calendar size={48} />
                      </div>
                      <h3 className="empty-state-title">No attendance records found</h3>
                      <p className="empty-state-description">
                        {startDate || endDate 
                          ? 'No records match your filter criteria.' 
                          : 'There are no attendance records to display.'}
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Attendance;