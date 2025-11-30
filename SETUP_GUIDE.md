# Quick Setup Guide

## Prerequisites
- Node.js v16+ installed
- MySQL v8+ installed and running
- npm or yarn package manager

## Quick Start (5 minutes)

### Step 1: Database Setup

Open MySQL command line or MySQL Workbench and run:

```bash
mysql -u root -p < database_schema.sql
```

Or manually:
```sql
CREATE DATABASE employee_attendance;
```

### Step 2: Backend Setup

```bash
# Navigate to backend folder
cd backend

# Install dependencies
npm install

# Create .env file
copy .env.example .env   # Windows
# OR
cp .env.example .env     # Mac/Linux

# Edit .env file with your MySQL credentials:
# - Update DB_PASSWORD with your MySQL password
# - Keep other settings as default for local development

# Run migrations (creates tables)
npm run migrate

# Seed database (adds sample data)
npm run seed

# Start backend server
npm run dev
```

Backend will run on http://localhost:5000

### Step 3: Frontend Setup

Open a new terminal:

```bash
# Navigate to frontend folder
cd frontend

# Install dependencies
npm install

# Start frontend development server
npm run dev
```

Frontend will run on http://localhost:5173

### Step 4: Access the Application

Open your browser and go to: http://localhost:5173

Use these credentials to login:

| Role | Email | Password |
|------|-------|----------|
| **Admin** | admin@company.com | password123 |
| **Manager** | manager@company.com | password123 |
| **Employee** | employee@company.com | password123 |

## Troubleshooting

### MySQL Connection Error
- Verify MySQL is running
- Check DB_PASSWORD in backend/.env matches your MySQL password
- Ensure employee_attendance database exists

### Port Already in Use
- Backend (5000): Change PORT in backend/.env
- Frontend (5173): It will automatically use next available port

### npm install fails
- Clear npm cache: `npm cache clean --force`
- Delete node_modules and package-lock.json, then run npm install again

### Migration Error
- Ensure database exists: `CREATE DATABASE employee_attendance;`
- Drop and recreate database if needed
- Check MySQL user has proper permissions

## Testing the System

### As Employee:
1. Login with employee@company.com / password123
2. Click "Check In" on dashboard
3. Go to Attendance page to view records
4. Go to Leaves page to apply for leave

### As Manager:
1. Login with manager@company.com / password123
2. View team attendance on dashboard
3. Approve/reject leave requests
4. View reports

### As Admin:
1. Login with admin@company.com / password123
2. Manage all users
3. Create departments
4. Mark attendance manually
5. Access all system features

## API Testing (Optional)

Use Postman or curl to test APIs:

```bash
# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@company.com","password":"password123"}'

# Get Profile (use token from login response)
curl -X GET http://localhost:5000/api/auth/profile \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

## Production Deployment

### Backend:
```bash
cd backend
npm start
```

### Frontend:
```bash
cd frontend
npm run build
```

Deploy the `dist` folder to your hosting service.

## Environment Variables Reference

### Backend (.env)
```
PORT=5000                    # Backend server port
NODE_ENV=development         # development or production
DB_HOST=localhost            # MySQL host
DB_PORT=3306                 # MySQL port
DB_USER=root                 # MySQL username
DB_PASSWORD=your_password    # MySQL password
DB_NAME=employee_attendance  # Database name
JWT_SECRET=your_secret       # JWT signing secret
JWT_EXPIRES_IN=24h           # Access token expiry
CORS_ORIGIN=http://localhost:5173  # Frontend URL
```

## Next Steps

1. Change default passwords for all users
2. Update JWT secrets in production
3. Configure email notifications (optional)
4. Set up automated backups
5. Review and customize permissions

## Support

For issues or questions:
- Check README.md for detailed documentation
- Review API documentation in README.md
- Check console logs for error messages

## Features Overview

✅ User Authentication & Authorization
✅ Role-Based Access Control (Admin, Manager, Employee)
✅ Attendance Tracking (Check-in/Check-out)
✅ Leave Management (Apply, Approve, Reject)
✅ Department Management
✅ User Management
✅ Dashboard with Statistics
✅ Reports & Analytics
✅ Responsive UI

Happy coding! 🚀
