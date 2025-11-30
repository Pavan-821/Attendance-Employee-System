import api from '../utils/api';

export const authService = {
  login: async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },

  logout: async (refreshToken) => {
    const response = await api.post('/auth/logout', { refreshToken });
    return response.data;
  },

  getProfile: async () => {
    const response = await api.get('/auth/profile');
    return response.data;
  },

  changePassword: async (currentPassword, newPassword) => {
    const response = await api.post('/auth/change-password', {
      currentPassword,
      newPassword,
    });
    return response.data;
  },
};

export const attendanceService = {
  checkIn: async () => {
    const response = await api.post('/attendance/check-in');
    return response.data;
  },

  checkOut: async () => {
    const response = await api.post('/attendance/check-out');
    return response.data;
  },

  getTodayStatus: async () => {
    const response = await api.get('/attendance/today');
    return response.data;
  },

  getRecords: async (params) => {
    const response = await api.get('/attendance/records', { params });
    return response.data;
  },

  getStats: async (params) => {
    const response = await api.get('/attendance/stats', { params });
    return response.data;
  },

  getAttendanceByDate: async (date) => {
    const response = await api.get(`/attendance/date/${date}`);
    return response.data;
  },

  markAttendance: async (data) => {
    const response = await api.post('/attendance/mark', data);
    return response.data;
  },

  getSummary: async (params) => {
    const response = await api.get('/attendance/summary', { params });
    return response.data;
  },

  getAllRecords: async (params) => {
    const response = await api.get('/attendance/all', { params });
    return response.data;
  },
};

export const leaveService = {
  applyLeave: async (data) => {
    const response = await api.post('/leaves/apply', data);
    return response.data;
  },

  getLeaveRequests: async (params) => {
    const response = await api.get('/leaves/requests', { params });
    return response.data;
  },

  getLeaveRequest: async (id) => {
    const response = await api.get(`/leaves/requests/${id}`);
    return response.data;
  },

  approveLeave: async (id) => {
    const response = await api.patch(`/leaves/requests/${id}/approve`);
    return response.data;
  },

  rejectLeave: async (id, reason) => {
    const response = await api.patch(`/leaves/requests/${id}/reject`, { reason });
    return response.data;
  },

  cancelLeave: async (id) => {
    const response = await api.patch(`/leaves/requests/${id}/cancel`);
    return response.data;
  },

  getLeaveBalance: async (userId) => {
    const response = await api.get('/leaves/balance', {
      params: userId ? { userId } : {},
    });
    return response.data;
  },

  getLeaveTypes: async () => {
    const response = await api.get('/leaves/types');
    return response.data;
  },
};

export const userService = {
  getAllUsers: async (params) => {
    const response = await api.get('/users', { params });
    return response.data;
  },

  getUserById: async (id) => {
    const response = await api.get(`/users/${id}`);
    return response.data;
  },

  createUser: async (data) => {
    const response = await api.post('/users', data);
    return response.data;
  },

  updateUser: async (id, data) => {
    const response = await api.put(`/users/${id}`, data);
    return response.data;
  },

  deleteUser: async (id) => {
    const response = await api.delete(`/users/${id}`);
    return response.data;
  },

  updateUserStatus: async (id, status) => {
    const response = await api.patch(`/users/${id}/status`, { status });
    return response.data;
  },

  resetUserPassword: async (id, newPassword) => {
    const response = await api.patch(`/users/${id}/reset-password`, { newPassword });
    return response.data;
  },

  getUserStats: async () => {
    const response = await api.get('/users/stats');
    return response.data;
  },
};

export const departmentService = {
  getAllDepartments: async () => {
    const response = await api.get('/departments');
    return response.data;
  },

  getDepartmentById: async (id) => {
    const response = await api.get(`/departments/${id}`);
    return response.data;
  },

  createDepartment: async (data) => {
    const response = await api.post('/departments', data);
    return response.data;
  },

  updateDepartment: async (id, data) => {
    const response = await api.put(`/departments/${id}`, data);
    return response.data;
  },

  deleteDepartment: async (id) => {
    const response = await api.delete(`/departments/${id}`);
    return response.data;
  },
};

export const roleService = {
  getAllRoles: async () => {
    const response = await api.get('/roles');
    return response.data;
  },

  getRoleById: async (id) => {
    const response = await api.get(`/roles/${id}`);
    return response.data;
  },

  createRole: async (data) => {
    const response = await api.post('/roles', data);
    return response.data;
  },

  updateRole: async (id, data) => {
    const response = await api.put(`/roles/${id}`, data);
    return response.data;
  },

  deleteRole: async (id) => {
    const response = await api.delete(`/roles/${id}`);
    return response.data;
  },
};

export const dashboardService = {
  getAdminDashboard: async () => {
    const response = await api.get('/dashboard/admin');
    return response.data;
  },

  getEmployeeDashboard: async () => {
    const response = await api.get('/dashboard/employee');
    return response.data;
  },
  
  getDetailedReports: async (params) => {
    const response = await api.get('/dashboard/detailed', { params });
    return response.data;
  },
};
