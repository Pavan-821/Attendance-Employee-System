import React, { useState, useEffect } from 'react';
import { leaveService } from '../services/apiService';
import { format } from 'date-fns';
import { Plus, Calendar, FileText, CheckCircle, XCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Leaves = () => {
  const { user, isAdmin, isManager } = useAuth();
  const [requests, setRequests] = useState([]);
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    leaveTypeId: '',
    startDate: '',
    endDate: '',
    reason: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      // Fetch leave types first (most important for the form)
      try {
        const typesData = await leaveService.getLeaveTypes();
        setLeaveTypes(typesData.leaveTypes);
      } catch (error) {
        console.error('Error fetching leave types:', error);
      }
      
      // Then fetch requests (can fail independently)
      try {
        const requestsData = await leaveService.getLeaveRequests({});
        setRequests(requestsData.requests);
      } catch (error) {
        console.error('Error fetching leave requests:', error);
        setRequests([]);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await leaveService.applyLeave(formData);
      alert('Leave request submitted successfully!');
      setShowModal(false);
      setFormData({ leaveTypeId: '', startDate: '', endDate: '', reason: '' });
      fetchData();
    } catch (error) {
      alert(error.response?.data?.error || 'Failed to submit leave request');
    }
  };

  const handleCancel = async (id) => {
    if (window.confirm('Are you sure you want to cancel this leave request?')) {
      try {
        await leaveService.cancelLeave(id);
        alert('Leave request cancelled successfully!');
        fetchData();
      } catch (error) {
        alert(error.response?.data?.error || 'Failed to cancel leave request');
      }
    }
  };

  const handleApprove = async (id) => {
    if (window.confirm('Are you sure you want to approve this leave request?')) {
      try {
        await leaveService.approveLeave(id);
        alert('Leave request approved successfully!');
        fetchData();
      } catch (error) {
        alert(error.response?.data?.error || 'Failed to approve leave request');
      }
    }
  };

  const handleReject = async (id) => {
    const reason = prompt('Please enter rejection reason (optional):');
    if (reason !== null) { // User didn't cancel the prompt
      try {
        await leaveService.rejectLeave(id, reason || 'No reason provided');
        alert('Leave request rejected successfully!');
        fetchData();
      } catch (error) {
        alert(error.response?.data?.error || 'Failed to reject leave request');
      }
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-column items-center gap-3">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-gray-600">Loading leave requests...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="page-header">
        <h1 className="page-title">Leave Requests</h1>
        <p className="page-subtitle">
          {isAdmin || isManager 
            ? 'Manage leave requests for all employees' 
            : 'View and submit your leave requests'}
        </p>
      </div>

      <div className="flex justify-end mb-6">
        <button onClick={() => setShowModal(true)} className="btn btn-primary">
          <Plus size={20} />
          Apply for Leave
        </button>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Leave Requests</h3>
        </div>
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                {isAdmin || isManager ? (
                  <>
                    <th>Employee</th>
                    <th>Department</th>
                  </>
                ) : null}
                <th>Leave Type</th>
                <th>Start Date</th>
                <th>End Date</th>
                <th>Days</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {requests.length > 0 ? (
                requests.map((request) => (
                  <tr key={request.id}>
                    {isAdmin || isManager ? (
                      <>
                        <td>
                          <div className="flex items-center gap-2">
                            <div className="avatar avatar-sm">
                              {request.first_name?.charAt(0)}{request.last_name?.charAt(0)}
                            </div>
                            <div>
                              <div className="font-medium">{request.first_name} {request.last_name}</div>
                              <div className="text-sm text-gray-600">{request.employee_id}</div>
                            </div>
                          </div>
                        </td>
                        <td>{request.department_name || '-'}</td>
                      </>
                    ) : null}
                    <td>{request.leave_type_name}</td>
                    <td>{format(new Date(request.start_date), 'MMM dd, yyyy')}</td>
                    <td>{format(new Date(request.end_date), 'MMM dd, yyyy')}</td>
                    <td>{request.days_count}</td>
                    <td>
                      <span className={`badge badge-${
                        request.status === 'approved' ? 'success' : 
                        request.status === 'rejected' ? 'danger' : 
                        request.status === 'cancelled' ? 'info' : 'warning'
                      }`}>
                        {request.status}
                      </span>
                    </td>
                    <td>
                      {request.status === 'pending' && (
                        <div className="action-buttons">
                          {/* Show Cancel button only for own requests */}
                          {request.user_id === user?.id && (
                            <button 
                              onClick={() => handleCancel(request.id)}
                              className="btn btn-outline btn-sm"
                            >
                              Cancel
                            </button>
                          )}
                          
                          {/* Show Approve/Reject buttons for admins and managers */}
                          {(isAdmin || isManager) && (
                            <>
                              <button 
                                onClick={() => handleApprove(request.id)}
                                className="btn btn-secondary btn-sm"
                              >
                                Approve
                              </button>
                              <button 
                                onClick={() => handleReject(request.id)}
                                className="btn btn-danger btn-sm"
                              >
                                Reject
                              </button>
                            </>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={isAdmin || isManager ? "8" : "6"} className="text-center py-12">
                    <div className="empty-state">
                      <div className="empty-state-icon">
                        <FileText size={48} />
                      </div>
                      <h3 className="empty-state-title">No leave requests found</h3>
                      <p className="empty-state-description">
                        {isAdmin || isManager 
                          ? 'There are no leave requests to display.' 
                          : 'You haven\'t submitted any leave requests yet.'}
                      </p>
                      {!isAdmin && !isManager && (
                        <button 
                          onClick={() => setShowModal(true)} 
                          className="btn btn-primary"
                        >
                          <Plus size={16} className="mr-1" />
                          Apply for Leave
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2 className="modal-title">Apply for Leave</h2>
              <button 
                className="modal-close"
                onClick={() => {
                  setShowModal(false);
                  setFormData({ leaveTypeId: '', startDate: '', endDate: '', reason: '' });
                }}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label className="form-label">Leave Type</label>
                  <select
                    className="form-select"
                    value={formData.leaveTypeId}
                    onChange={(e) => setFormData({ ...formData, leaveTypeId: e.target.value })}
                    required
                  >
                    <option value="">Select leave type</option>
                    {leaveTypes.map((type) => (
                      <option key={type.id} value={type.id}>{type.name}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="form-group">
                    <label className="form-label">Start Date</label>
                    <input
                      type="date"
                      className="form-input"
                      value={formData.startDate}
                      onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">End Date</label>
                    <input
                      type="date"
                      className="form-input"
                      value={formData.endDate}
                      onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Reason</label>
                  <textarea
                    className="form-textarea"
                    value={formData.reason}
                    onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                    required
                    placeholder="Please provide a reason for your leave request"
                  />
                </div>

                <div className="modal-footer">
                  <button 
                    type="button" 
                    onClick={() => {
                      setShowModal(false);
                      setFormData({ leaveTypeId: '', startDate: '', endDate: '', reason: '' });
                    }} 
                    className="btn btn-outline"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Submit Request
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Leaves;