import React, { useState, useEffect } from 'react';
import { userService } from '../services/apiService';
import { Users as UsersIcon, User, Mail, Building, Shield, CheckCircle, XCircle } from 'lucide-react';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const data = await userService.getAllUsers({});
      setUsers(data.users);
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-column items-center gap-3">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-gray-600">Loading users...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="page-header">
        <h1 className="page-title">User Management</h1>
        <p className="page-subtitle">Manage employee accounts and permissions</p>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Employee Directory</h3>
        </div>
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Email</th>
                <th>Department</th>
                <th>Role</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {users.length > 0 ? (
                users.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="avatar">
                          {user.first_name?.charAt(0)}{user.last_name?.charAt(0)}
                        </div>
                        <div>
                          <div className="font-medium">{user.first_name} {user.last_name}</div>
                          <div className="text-sm text-gray-600">{user.employee_id}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <Mail size={16} className="text-gray-500" />
                        {user.email}
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <Building size={16} className="text-gray-500" />
                        {user.department_name || '-'}
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <Shield size={16} className="text-gray-500" />
                        {user.role_name}
                      </div>
                    </td>
                    <td>
                      <span className={`badge badge-${
                        user.status === 'active' ? 'success' : 'danger'
                      }`}>
                        {user.status === 'active' ? (
                          <div className="flex items-center gap-1">
                            <CheckCircle size={12} />
                            Active
                          </div>
                        ) : (
                          <div className="flex items-center gap-1">
                            <XCircle size={12} />
                            Inactive
                          </div>
                        )}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="text-center py-12">
                    <div className="empty-state">
                      <div className="empty-state-icon">
                        <UsersIcon size={48} />
                      </div>
                      <h3 className="empty-state-title">No users found</h3>
                      <p className="empty-state-description">There are no employees in the system yet.</p>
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

export default Users;