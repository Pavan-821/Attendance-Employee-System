# API Endpoints Collection

Base URL: `http://localhost:5000/api`

## Authentication Required

Most endpoints require authentication. Include the JWT token in the Authorization header:

```
Authorization: Bearer {access_token}
```

---

## 1. Authentication APIs

### 1.1 Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@company.com",
  "password": "password123"
}

Response:
{
  "message": "Login successful",
  "accessToken": "eyJhbGc...",
  "refreshToken": "eyJhbGc...",
  "user": {
    "id": 1,
    "employeeId": "EMP001",
    "email": "admin@company.com",
    "firstName": "John",
    "lastName": "Admin",
    "role": "admin",
    "departmentId": 1,
    "departmentName": "IT",
    "permissions": ["*"]
  }
}
```

### 1.2 Refresh Token
```http
POST /api/auth/refresh
Content-Type: application/json

{
  "refreshToken": "eyJhbGc..."
}

Response:
{
  "message": "Token refreshed successfully",
  "accessToken": "eyJhbGc...",
  "refreshToken": "eyJhbGc..."
}
```

### 1.3 Logout
```http
POST /api/auth/logout
Content-Type: application/json

{
  "refreshToken": "eyJhbGc..."
}

Response:
{
  "message": "Logout successful"
}
```

### 1.4 Get Profile
```http
GET /api/auth/profile
Authorization: Bearer {token}

Response:
{
  "user": {
    "id": 1,
    "employee_id": "EMP001",
    "email": "admin@company.com",
    "first_name": "John",
    "last_name": "Admin",
    "phone": "+1234567890",
    "date_of_birth": "1985-05-15",
    "date_of_joining": "2020-01-15",
    "address": "123 Main Street",
    "profile_image": null,
    "status": "active",
    "role_name": "admin",
    "permissions": ["*"],
    "department_name": "IT"
  }
}
```

### 1.5 Change Password
```http
POST /api/auth/change-password
Authorization: Bearer {token}
Content-Type: application/json

{
  "currentPassword": "password123",
  "newPassword": "newpassword123"
}

Response:
{
  "message": "Password changed successfully"
}
```

---

## 2. Attendance APIs

### 2.1 Check In
```http
POST /api/attendance/check-in
Authorization: Bearer {token}

Response:
{
  "message": "Checked in successfully",
  "attendance": {
    "id": 1,
    "user_id": 3,
    "date": "2024-01-15",
    "check_in": "09:00:00",
    "check_out": null,
    "status": "present",
    "work_hours": null
  }
}
```

### 2.2 Check Out
```http
POST /api/attendance/check-out
Authorization: Bearer {token}

Response:
{
  "message": "Checked out successfully",
  "attendance": {
    "id": 1,
    "user_id": 3,
    "date": "2024-01-15",
    "check_in": "09:00:00",
    "check_out": "18:00:00",
    "status": "present",
    "work_hours": "9.00"
  }
}
```

### 2.3 Get Today's Status
```http
GET /api/attendance/today
Authorization: Bearer {token}

Response:
{
  "date": "2024-01-15",
  "attendance": {
    "id": 1,
    "check_in": "09:00:00",
    "check_out": "18:00:00",
    "work_hours": "9.00"
  },
  "hasCheckedIn": true,
  "hasCheckedOut": true
}
```

### 2.4 Get Attendance Records
```http
GET /api/attendance/records?startDate=2024-01-01&endDate=2024-01-31&page=1&limit=10
Authorization: Bearer {token}

Response:
{
  "records": [
    {
      "id": 1,
      "user_id": 3,
      "date": "2024-01-15",
      "check_in": "09:00:00",
      "check_out": "18:00:00",
      "status": "present",
      "work_hours": "9.00"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 20,
    "totalPages": 2
  }
}
```

### 2.5 Get Attendance Statistics
```http
GET /api/attendance/stats?startDate=2024-01-01&endDate=2024-01-31
Authorization: Bearer {token}

Response:
{
  "statistics": {
    "total_days": 20,
    "present_days": 18,
    "absent_days": 2,
    "half_days": 0,
    "late_days": 1,
    "leave_days": 0,
    "avg_work_hours": "8.95",
    "total_work_hours": "161.10"
  }
}
```

### 2.6 Get Attendance by Date (Admin/Manager)
```http
GET /api/attendance/date/2024-01-15
Authorization: Bearer {token}

Response:
{
  "records": [
    {
      "id": 1,
      "user_id": 3,
      "employee_id": "EMP003",
      "first_name": "Mike",
      "last_name": "Employee",
      "email": "employee@company.com",
      "department_name": "IT",
      "role_name": "employee",
      "check_in": "09:00:00",
      "check_out": "18:00:00",
      "status": "present",
      "work_hours": "9.00"
    }
  ]
}
```

### 2.7 Mark Attendance (Admin/Manager)
```http
POST /api/attendance/mark
Authorization: Bearer {token}
Content-Type: application/json

{
  "userId": 3,
  "date": "2024-01-15",
  "checkIn": "09:00:00",
  "checkOut": "18:00:00",
  "status": "present",
  "notes": "Marked by admin"
}

Response:
{
  "message": "Attendance marked successfully",
  "attendance": { ... }
}
```

### 2.8 Get Attendance Summary (Admin/Manager)
```http
GET /api/attendance/summary?startDate=2024-01-01&endDate=2024-01-31&departmentId=1
Authorization: Bearer {token}

Response:
{
  "summary": [
    {
      "id": 3,
      "employee_id": "EMP003",
      "first_name": "Mike",
      "last_name": "Employee",
      "email": "employee@company.com",
      "department_name": "IT",
      "total_days": 20,
      "present_days": 18,
      "absent_days": 2,
      "leave_days": 0,
      "avg_work_hours": "8.95"
    }
  ]
}
```

---

## 3. Leave Management APIs

### 3.1 Get Leave Types
```http
GET /api/leaves/types
Authorization: Bearer {token}

Response:
{
  "leaveTypes": [
    {
      "id": 1,
      "name": "Sick Leave",
      "days_allowed": 12,
      "description": "Medical and health related leave"
    },
    {
      "id": 2,
      "name": "Casual Leave",
      "days_allowed": 15,
      "description": "Personal and casual leave"
    }
  ]
}
```

### 3.2 Apply for Leave
```http
POST /api/leaves/apply
Authorization: Bearer {token}
Content-Type: application/json

{
  "leaveTypeId": 1,
  "startDate": "2024-02-01",
  "endDate": "2024-02-05",
  "reason": "Medical appointment and recovery"
}

Response:
{
  "message": "Leave request submitted successfully",
  "leaveRequest": {
    "id": 1,
    "user_id": 3,
    "leave_type_id": 1,
    "leave_type_name": "Sick Leave",
    "start_date": "2024-02-01",
    "end_date": "2024-02-05",
    "days_count": 5,
    "reason": "Medical appointment and recovery",
    "status": "pending"
  }
}
```

### 3.3 Get Leave Requests
```http
GET /api/leaves/requests?status=pending&page=1&limit=10
Authorization: Bearer {token}

Response:
{
  "requests": [
    {
      "id": 1,
      "user_id": 3,
      "first_name": "Mike",
      "last_name": "Employee",
      "employee_id": "EMP003",
      "email": "employee@company.com",
      "department_name": "IT",
      "leave_type_id": 1,
      "leave_type_name": "Sick Leave",
      "start_date": "2024-02-01",
      "end_date": "2024-02-05",
      "days_count": 5,
      "reason": "Medical appointment",
      "status": "pending",
      "created_at": "2024-01-15T10:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPages": 1
  }
}
```

### 3.4 Get Single Leave Request
```http
GET /api/leaves/requests/1
Authorization: Bearer {token}

Response:
{
  "leaveRequest": { ... }
}
```

### 3.5 Approve Leave (Admin/Manager)
```http
PATCH /api/leaves/requests/1/approve
Authorization: Bearer {token}

Response:
{
  "message": "Leave request approved successfully",
  "leaveRequest": {
    "id": 1,
    "status": "approved",
    "approved_by": 1,
    "approval_date": "2024-01-15T11:00:00.000Z"
  }
}
```

### 3.6 Reject Leave (Admin/Manager)
```http
PATCH /api/leaves/requests/1/reject
Authorization: Bearer {token}
Content-Type: application/json

{
  "reason": "Insufficient coverage during this period"
}

Response:
{
  "message": "Leave request rejected successfully",
  "leaveRequest": {
    "id": 1,
    "status": "rejected",
    "rejection_reason": "Insufficient coverage during this period"
  }
}
```

### 3.7 Cancel Leave Request
```http
PATCH /api/leaves/requests/1/cancel
Authorization: Bearer {token}

Response:
{
  "message": "Leave request cancelled successfully"
}
```

### 3.8 Get Leave Balance
```http
GET /api/leaves/balance?userId=3
Authorization: Bearer {token}

Response:
{
  "balance": [
    {
      "leaveTypeId": 1,
      "leaveTypeName": "Sick Leave",
      "totalDays": 12,
      "usedDays": 3,
      "remainingDays": 9
    },
    {
      "leaveTypeId": 2,
      "leaveTypeName": "Casual Leave",
      "totalDays": 15,
      "usedDays": 5,
      "remainingDays": 10
    }
  ]
}
```

---

## 4. User Management APIs (Admin/Manager)

### 4.1 Get All Users
```http
GET /api/users?page=1&limit=10&departmentId=1&roleId=3&status=active&search=john
Authorization: Bearer {token}

Response:
{
  "users": [
    {
      "id": 1,
      "employee_id": "EMP001",
      "email": "admin@company.com",
      "first_name": "John",
      "last_name": "Admin",
      "phone": "+1234567890",
      "date_of_birth": "1985-05-15",
      "date_of_joining": "2020-01-15",
      "address": "123 Main Street",
      "status": "active",
      "role_id": 1,
      "role_name": "admin",
      "department_id": 1,
      "department_name": "IT"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 5,
    "totalPages": 1
  }
}
```

### 4.2 Get User by ID
```http
GET /api/users/3
Authorization: Bearer {token}

Response:
{
  "user": { ... }
}
```

### 4.3 Create User
```http
POST /api/users
Authorization: Bearer {token}
Content-Type: application/json

{
  "employeeId": "EMP006",
  "email": "newuser@company.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+1234567895",
  "roleId": 3,
  "departmentId": 1,
  "dateOfBirth": "1990-01-15",
  "dateOfJoining": "2024-01-15",
  "address": "456 Oak Street",
  "status": "active"
}

Response:
{
  "message": "User created successfully",
  "user": { ... }
}
```

### 4.4 Update User
```http
PUT /api/users/3
Authorization: Bearer {token}
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Smith",
  "phone": "+1234567896",
  "departmentId": 2
}

Response:
{
  "message": "User updated successfully",
  "user": { ... }
}
```

### 4.5 Delete User (Admin)
```http
DELETE /api/users/6
Authorization: Bearer {token}

Response:
{
  "message": "User deleted successfully"
}
```

### 4.6 Update User Status
```http
PATCH /api/users/3/status
Authorization: Bearer {token}
Content-Type: application/json

{
  "status": "inactive"
}

Response:
{
  "message": "User status updated to inactive"
}
```

### 4.7 Reset User Password (Admin)
```http
PATCH /api/users/3/reset-password
Authorization: Bearer {token}
Content-Type: application/json

{
  "newPassword": "newpassword123"
}

Response:
{
  "message": "Password reset successfully"
}
```

### 4.8 Get User Statistics
```http
GET /api/users/stats
Authorization: Bearer {token}

Response:
{
  "overall": {
    "total_users": 5,
    "active_users": 5,
    "inactive_users": 0,
    "suspended_users": 0
  },
  "byRole": [
    { "name": "admin", "count": 1 },
    { "name": "manager", "count": 1 },
    { "name": "employee", "count": 3 }
  ],
  "byDepartment": [
    { "name": "IT", "count": 2 },
    { "name": "HR", "count": 1 },
    { "name": "Sales", "count": 1 },
    { "name": "Finance", "count": 1 }
  ]
}
```

---

## 5. Department & Role APIs

### 5.1 Get All Departments
```http
GET /api/departments
Authorization: Bearer {token}

Response:
{
  "departments": [
    {
      "id": 1,
      "name": "IT",
      "description": "Information Technology Department",
      "employee_count": 2
    }
  ]
}
```

### 5.2 Get Department by ID
```http
GET /api/departments/1
Authorization: Bearer {token}

Response:
{
  "department": { ... }
}
```

### 5.3 Create Department (Admin)
```http
POST /api/departments
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "Engineering",
  "description": "Software Engineering Department"
}

Response:
{
  "message": "Department created successfully",
  "department": { ... }
}
```

### 5.4 Update Department (Admin)
```http
PUT /api/departments/1
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "Information Technology",
  "description": "Updated IT Department"
}

Response:
{
  "message": "Department updated successfully",
  "department": { ... }
}
```

### 5.5 Delete Department (Admin)
```http
DELETE /api/departments/6
Authorization: Bearer {token}

Response:
{
  "message": "Department deleted successfully"
}
```

### 5.6 Get All Roles
```http
GET /api/roles
Authorization: Bearer {token}

Response:
{
  "roles": [
    {
      "id": 1,
      "name": "admin",
      "description": "Administrator with full access",
      "permissions": ["*"],
      "user_count": 1
    }
  ]
}
```

---

## 6. Dashboard APIs

### 6.1 Get Admin Dashboard
```http
GET /api/dashboard/admin
Authorization: Bearer {token}

Response:
{
  "totalEmployees": 5,
  "todayAttendance": {
    "total": 3,
    "present": 2,
    "absent": 1,
    "late": 0,
    "on_leave": 0
  },
  "pendingLeaves": 2,
  "monthlyAttendanceRate": 92.5,
  "departmentAttendance": [ ... ],
  "recentLeaveRequests": [ ... ],
  "attendanceTrend": [ ... ]
}
```

### 6.2 Get Employee Dashboard
```http
GET /api/dashboard/employee
Authorization: Bearer {token}

Response:
{
  "todayAttendance": { ... },
  "monthlyStats": {
    "total_days": 15,
    "present_days": 14,
    "absent_days": 1,
    "late_days": 0,
    "leave_days": 0,
    "avg_work_hours": "8.95"
  },
  "leaveBalance": [ ... ],
  "recentLeaveRequests": [ ... ],
  "recentAttendance": [ ... ]
}
```

---

## Error Responses

All endpoints may return these error responses:

### 400 Bad Request
```json
{
  "error": "Validation failed",
  "details": [
    {
      "field": "email",
      "message": "Valid email is required"
    }
  ]
}
```

### 401 Unauthorized
```json
{
  "error": "Access token required"
}
```

### 403 Forbidden
```json
{
  "error": "Access denied. Insufficient permissions."
}
```

### 404 Not Found
```json
{
  "error": "User not found"
}
```

### 409 Conflict
```json
{
  "error": "Email or Employee ID already exists"
}
```

### 500 Internal Server Error
```json
{
  "error": "Internal server error"
}
```

---

## Rate Limiting

Currently no rate limiting is implemented. Consider adding rate limiting in production.

## CORS

The API supports CORS with the origin configured in the environment variables.

## Health Check

```http
GET /health

Response:
{
  "status": "OK",
  "message": "Employee Attendance System API is running",
  "timestamp": "2024-01-15T10:00:00.000Z"
}
```
