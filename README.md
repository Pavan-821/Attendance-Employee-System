# Employee Attendance System

A comprehensive full-stack web application for managing employee attendance, leave requests, and HR operations with role-based access control.

## 🚀 Features

### Core Features
- **User Authentication**: JWT-based secure authentication with token refresh
- **Role-Based Access Control**: Admin, Manager, and Employee roles with specific permissions
- **Attendance Management**: Check-in/check-out with automatic work hours calculation
- **Leave Management**: Apply, approve, reject, and track leave requests
- **Dashboard**: Real-time statistics and analytics
- **User Management**: CRUD operations for employees (Admin/Manager only)
- **Department Management**: Organize employees by departments
- **Reports**: Attendance reports and analytics

### User Roles
- **Admin**: Full system access, user management, department management
- **Manager**: Team management, leave approvals, attendance monitoring
- **Employee**: Personal attendance tracking, leave applications, view own records

## 📋 Technology Stack

### Backend
- **Runtime**: Node.js with Express.js
- **Database**: MySQL
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: Express Validator
- **Security**: Helmet, CORS, Bcrypt

### Frontend
- **Framework**: React 18 with Vite
- **Routing**: React Router v6
- **HTTP Client**: Axios
- **UI Icons**: Lucide React
- **Date Handling**: date-fns

## 🛠️ Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- MySQL (v8 or higher)
- npm or yarn

### Backend Setup

1. **Navigate to backend directory**:
```bash
cd backend
```

2. **Install dependencies**:
```bash
npm install
```

3. **Create environment file**:
```bash
cp .env.example .env
```

4. **Configure environment variables in `.env`**:
```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=employee_attendance

# JWT Configuration
JWT_SECRET=your_jwt_secret_key_change_this_in_production
JWT_EXPIRES_IN=24h
JWT_REFRESH_SECRET=your_refresh_token_secret
JWT_REFRESH_EXPIRES_IN=7d

# CORS Configuration
CORS_ORIGIN=http://localhost:5173
```

5. **Create MySQL database**:
```sql
CREATE DATABASE employee_attendance;
```

6. **Run database migrations**:
```bash
npm run migrate
```

7. **Seed the database with sample data**:
```bash
npm run seed
```

8. **Start the backend server**:
```bash
npm run dev
```

The backend server will start on `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend directory**:
```bash
cd frontend
```

2. **Install dependencies**:
```bash
npm install
```

3. **Start the development server**:
```bash
npm run dev
```

The frontend will start on `http://localhost:5173`

## 🔐 Default Login Credentials

After seeding the database, use these credentials:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@company.com | password123 |
| Manager | manager@company.com | password123 |
| Employee | employee@company.com | password123 |

## 📚 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication Endpoints

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@company.com",
  "password": "password123"
}
```

#### Get Profile
```http
GET /api/auth/profile
Authorization: Bearer {token}
```

#### Change Password
```http
POST /api/auth/change-password
Authorization: Bearer {token}
Content-Type: application/json

{
  "currentPassword": "password123",
  "newPassword": "newpassword123"
}
```

#### Refresh Token
```http
POST /api/auth/refresh
Content-Type: application/json

{
  "refreshToken": "{refresh_token}"
}
```

#### Logout
```http
POST /api/auth/logout
Content-Type: application/json

{
  "refreshToken": "{refresh_token}"
}
```

### Attendance Endpoints

#### Check In
```http
POST /api/attendance/check-in
Authorization: Bearer {token}
```

#### Check Out
```http
POST /api/attendance/check-out
Authorization: Bearer {token}
```

#### Get Today's Status
```http
GET /api/attendance/today
Authorization: Bearer {token}
```

#### Get Attendance Records
```http
GET /api/attendance/records?startDate=2024-01-01&endDate=2024-01-31
Authorization: Bearer {token}
```

#### Get Attendance Statistics
```http
GET /api/attendance/stats?startDate=2024-01-01&endDate=2024-01-31
Authorization: Bearer {token}
```

#### Mark Attendance (Admin/Manager)
```http
POST /api/attendance/mark
Authorization: Bearer {token}
Content-Type: application/json

{
  "userId": 1,
  "date": "2024-01-15",
  "checkIn": "09:00:00",
  "checkOut": "18:00:00",
  "status": "present"
}
```

### Leave Endpoints

#### Apply for Leave
```http
POST /api/leaves/apply
Authorization: Bearer {token}
Content-Type: application/json

{
  "leaveTypeId": 1,
  "startDate": "2024-02-01",
  "endDate": "2024-02-05",
  "reason": "Personal leave"
}
```

#### Get Leave Requests
```http
GET /api/leaves/requests?status=pending
Authorization: Bearer {token}
```

#### Get Leave Balance
```http
GET /api/leaves/balance
Authorization: Bearer {token}
```

#### Approve Leave (Admin/Manager)
```http
PATCH /api/leaves/requests/{id}/approve
Authorization: Bearer {token}
```

#### Reject Leave (Admin/Manager)
```http
PATCH /api/leaves/requests/{id}/reject
Authorization: Bearer {token}
Content-Type: application/json

{
  "reason": "Insufficient coverage"
}
```

#### Cancel Leave Request
```http
PATCH /api/leaves/requests/{id}/cancel
Authorization: Bearer {token}
```

### User Management Endpoints (Admin/Manager)

#### Get All Users
```http
GET /api/users?page=1&limit=10
Authorization: Bearer {token}
```

#### Get User by ID
```http
GET /api/users/{id}
Authorization: Bearer {token}
```

#### Create User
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
  "roleId": 3,
  "departmentId": 1,
  "dateOfJoining": "2024-01-15"
}
```

#### Update User
```http
PUT /api/users/{id}
Authorization: Bearer {token}
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Smith",
  "departmentId": 2
}
```

#### Update User Status
```http
PATCH /api/users/{id}/status
Authorization: Bearer {token}
Content-Type: application/json

{
  "status": "active"
}
```

### Department Endpoints

#### Get All Departments
```http
GET /api/departments
Authorization: Bearer {token}
```

#### Create Department (Admin)
```http
POST /api/departments
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "Engineering",
  "description": "Software Engineering Department"
}
```

### Dashboard Endpoints

#### Get Admin Dashboard
```http
GET /api/dashboard/admin
Authorization: Bearer {token}
```

#### Get Employee Dashboard
```http
GET /api/dashboard/employee
Authorization: Bearer {token}
```

## 📁 Project Structure

```
employee-attendance-system/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── config.js
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── attendanceController.js
│   │   │   ├── leaveController.js
│   │   │   ├── userController.js
│   │   │   ├── departmentRoleController.js
│   │   │   └── dashboardController.js
│   │   ├── database/
│   │   │   ├── connection.js
│   │   │   ├── migrations/
│   │   │   │   ├── createTables.js
│   │   │   │   └── runMigrations.js
│   │   │   └── seeders/
│   │   │       └── seed.js
│   │   ├── middleware/
│   │   │   ├── auth.js
│   │   │   ├── errorHandler.js
│   │   │   └── validate.js
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── attendanceRoutes.js
│   │   │   ├── leaveRoutes.js
│   │   │   ├── userRoutes.js
│   │   │   ├── departmentRoleRoutes.js
│   │   │   └── dashboardRoutes.js
│   │   └── server.js
│   ├── .env.example
│   ├── .gitignore
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Layout.jsx
│   │   │   ├── Layout.css
│   │   │   └── PrivateRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Login.css
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Dashboard.css
│   │   │   ├── Attendance.jsx
│   │   │   ├── Leaves.jsx
│   │   │   ├── Users.jsx
│   │   │   ├── Departments.jsx
│   │   │   └── Reports.jsx
│   │   ├── services/
│   │   │   └── apiService.js
│   │   ├── utils/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   ├── .gitignore
│   └── package.json
│
└── README.md
```

## 🗄️ Database Schema

### Tables

#### users
- `id` (Primary Key)
- `employee_id` (Unique)
- `email` (Unique)
- `password` (Hashed)
- `first_name`
- `last_name`
- `phone`
- `role_id` (Foreign Key → roles)
- `department_id` (Foreign Key → departments)
- `date_of_birth`
- `date_of_joining`
- `address`
- `profile_image`
- `status` (active/inactive/suspended)
- Timestamps

#### roles
- `id` (Primary Key)
- `name` (Unique)
- `description`
- `permissions` (JSON)
- Timestamps

#### departments
- `id` (Primary Key)
- `name` (Unique)
- `description`
- Timestamps

#### attendance
- `id` (Primary Key)
- `user_id` (Foreign Key → users)
- `date`
- `check_in`
- `check_out`
- `status` (present/absent/half_day/late/on_leave)
- `work_hours`
- `notes`
- Timestamps
- Unique constraint: (user_id, date)

#### leave_types
- `id` (Primary Key)
- `name` (Unique)
- `days_allowed`
- `description`
- Timestamps

#### leave_requests
- `id` (Primary Key)
- `user_id` (Foreign Key → users)
- `leave_type_id` (Foreign Key → leave_types)
- `start_date`
- `end_date`
- `days_count`
- `reason`
- `status` (pending/approved/rejected/cancelled)
- `approved_by` (Foreign Key → users)
- `approval_date`
- `rejection_reason`
- Timestamps

#### holidays
- `id` (Primary Key)
- `name`
- `date` (Unique)
- `description`
- `is_mandatory`
- Timestamps

#### refresh_tokens
- `id` (Primary Key)
- `user_id` (Foreign Key → users)
- `token` (Unique)
- `expires_at`
- `created_at`

## 🔒 Security Features

- Password hashing using bcrypt
- JWT-based authentication
- Refresh token mechanism
- Role-based access control (RBAC)
- Protected routes and API endpoints
- Input validation and sanitization
- SQL injection prevention
- XSS protection
- CORS configuration
- Helmet security headers

## 🎨 UI Features

- Responsive design
- Clean and modern interface
- Role-based menu items
- Real-time attendance tracking
- Interactive dashboards
- Data visualization
- Form validation
- Loading states
- Error handling

## 🚦 Running in Production

### Backend
```bash
cd backend
npm start
```

### Frontend
```bash
cd frontend
npm run build
npm run preview
```

## 📝 License

This project is open source and available under the MIT License.

## 👥 Support

For support, email support@company.com or create an issue in the repository.

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

## ⭐ Acknowledgments

- Express.js team
- React team
- MySQL team
- All open-source contributors
