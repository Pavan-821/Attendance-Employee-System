import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { dashboardService, attendanceService } from '../services/apiService';
import { format } from 'date-fns';
import { Clock, Users, FileText, TrendingUp, Calendar, CheckCircle, XCircle } from 'lucide-react';

const Dashboard = () => {
  const { user, isAdmin, isManager } = useAuth();
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState(null);
  const [todayStatus, setTodayStatus] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      if (isAdmin || isManager) {
        const data = await dashboardService.getAdminDashboard();
        setDashboardData(data);
      } else {
        const data = await dashboardService.getEmployeeDashboard();
        setDashboardData(data);
        const status = await attendanceService.getTodayStatus();
        setTodayStatus(status);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = async () => {
    try {
      await attendanceService.checkIn();
      fetchDashboardData();
    } catch (error) {
      alert(error.response?.data?.error || 'Check-in failed');
    }
  };

  const handleCheckOut = async () => {
    try {
      await attendanceService.checkOut();
      fetchDashboardData();
    } catch (error) {
      alert(error.response?.data?.error || 'Check-out failed');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-column items-center gap-3">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-gray-600">Loading dashboard...</span>
        </div>
      </div>
    );
  }

  if (isAdmin || isManager) {
    return (
      <div className="container mx-auto px-4 py-6">
        <div className="page-header">
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Welcome back, {user?.firstName}!</p>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon stat-icon-primary">
              <Users size={24} />
            </div>
            <div className="stat-info">
              <p className="stat-label">Total Employees</p>
              <p className="stat-value">{dashboardData?.totalEmployees || 0}</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon stat-icon-success">
              <CheckCircle size={24} />
            </div>
            <div className="stat-info">
              <p className="stat-label">Present Today</p>
              <p className="stat-value">{dashboardData?.todayAttendance?.present || 0}</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon stat-icon-danger">
              <XCircle size={24} />
            </div>
            <div className="stat-info">
              <p className="stat-label">Absent Today</p>
              <p className="stat-value">{dashboardData?.todayAttendance?.absent || 0}</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon stat-icon-warning">
              <FileText size={24} />
            </div>
            <div className="stat-info">
              <p className="stat-label">Pending Leaves</p>
              <p className="stat-value">{dashboardData?.pendingLeaves || 0}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Attendance Overview</h3>
            </div>
            <div className="chart-container">
              <div className="chart-placeholder">
                <TrendingUp size={48} />
                <p>Attendance trend chart</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Recent Leave Requests</h3>
            </div>
            {dashboardData?.recentLeaveRequests?.length > 0 ? (
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Employee</th>
                      <th>Leave Type</th>
                      <th>Dates</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dashboardData.recentLeaveRequests.map((leave) => (
                      <tr key={leave.id}>
                        <td>
                          <div className="flex items-center gap-2">
                            <div className="avatar avatar-sm">
                              {leave.first_name?.charAt(0)}{leave.last_name?.charAt(0)}
                            </div>
                            <span>{leave.first_name} {leave.last_name}</span>
                          </div>
                        </td>
                        <td>{leave.leave_type_name}</td>
                        <td>
                          {format(new Date(leave.start_date), 'MMM dd')} - 
                          {format(new Date(leave.end_date), 'MMM dd, yyyy')}
                        </td>
                        <td>
                          <span className={`badge badge-${
                            leave.status === 'approved' ? 'success' : 
                            leave.status === 'rejected' ? 'danger' : 'warning'
                          }`}>
                            {leave.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="empty-state">
                <div className="empty-state-icon">
                  <FileText size={48} />
                </div>
                <h3 className="empty-state-title">No pending leave requests</h3>
                <p className="empty-state-description">There are currently no pending leave requests to review.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Employee Dashboard
  return (
    <div className="container mx-auto px-4 py-6">
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">Welcome back, {user?.firstName}!</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="card lg:col-span-2">
          <div className="card-header">
            <h3 className="card-title">Today's Attendance</h3>
          </div>
          <div className="flex flex-column items-center justify-center py-8">
            <p className="text-lg font-medium mb-4">
              {format(new Date(), 'EEEE, MMMM dd, yyyy')}
            </p>
            
            {todayStatus?.hasCheckedIn ? (
              <div className="w-full max-w-md">
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <p className="text-sm text-green-700 mb-1">Check In</p>
                    <p className="text-xl font-bold text-green-900">{todayStatus.attendance.check_in}</p>
                  </div>
                  
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <p className="text-sm text-blue-700 mb-1">Check Out</p>
                    <p className="text-xl font-bold text-blue-900">
                      {todayStatus.hasCheckedOut ? todayStatus.attendance.check_out : '--:--:--'}
                    </p>
                  </div>
                </div>
                
                {!todayStatus.hasCheckedOut && (
                  <button onClick={handleCheckOut} className="btn btn-danger w-full">
                    Check Out
                  </button>
                )}
              </div>
            ) : (
              <div className="text-center">
                <button onClick={handleCheckIn} className="btn btn-primary btn-lg">
                  <Clock className="mr-2" size={20} />
                  Check In
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Monthly Summary</h3>
          </div>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
              <span className="text-green-800">Present Days</span>
              <span className="font-bold text-green-900">{dashboardData?.monthlyStats?.present_days || 0}</span>
            </div>
            
            <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
              <span className="text-red-800">Absent Days</span>
              <span className="font-bold text-red-900">{dashboardData?.monthlyStats?.absent_days || 0}</span>
            </div>
            
            <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
              <span className="text-blue-800">Leave Days</span>
              <span className="font-bold text-blue-900">{dashboardData?.monthlyStats?.leave_days || 0}</span>
            </div>
            
            <div className="flex justify-between items-center p-3 bg-yellow-50 rounded-lg">
              <span className="text-yellow-800">Avg Work Hours</span>
              <span className="font-bold text-yellow-900">
                {dashboardData?.monthlyStats?.avg_work_hours 
                  ? parseFloat(dashboardData.monthlyStats.avg_work_hours).toFixed(1) 
                  : '0.0'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Leave Balance</h3>
          </div>
          {dashboardData?.leaveBalance?.length > 0 ? (
            <div className="space-y-4">
              {dashboardData.leaveBalance.map((leave, index) => (
                <div key={index} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div>
                    <p className="font-medium">{leave.leaveTypeName}</p>
                    <p className="text-sm text-gray-600">{leave.usedDays} used of {leave.totalDays} days</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">{leave.remainingDays} days</p>
                    <div className="w-24 bg-gray-200 rounded-full h-2 mt-1">
                      <div 
                        className="bg-blue-600 h-2 rounded-full" 
                        style={{ width: `${(leave.usedDays / leave.totalDays) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-state-icon">
                <FileText size={48} />
              </div>
              <h3 className="empty-state-title">No leave balance</h3>
              <p className="empty-state-description">You don't have any leave types assigned yet.</p>
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Recent Leave Requests</h3>
          </div>
          {dashboardData?.recentLeaveRequests?.length > 0 ? (
            <div className="space-y-3">
              {dashboardData.recentLeaveRequests.slice(0, 5).map((leave) => (
                <div key={leave.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                  <div>
                    <p className="font-medium">
                      {format(new Date(leave.start_date), 'MMM dd')} - 
                      {format(new Date(leave.end_date), 'MMM dd, yyyy')}
                    </p>
                    <p className="text-sm text-gray-600">{leave.leave_type_name}</p>
                  </div>
                  <span className={`badge badge-${
                    leave.status === 'approved' ? 'success' : 
                    leave.status === 'rejected' ? 'danger' : 'warning'
                  }`}>
                    {leave.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-state-icon">
                <FileText size={48} />
              </div>
              <h3 className="empty-state-title">No leave requests</h3>
              <p className="empty-state-description">You haven't submitted any leave requests yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;