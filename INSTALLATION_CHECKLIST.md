# Installation Checklist ✓

Use this checklist to verify your installation is complete and working.

## Prerequisites Check

- [ ] Node.js v16+ installed (`node --version`)
- [ ] MySQL v8+ installed and running
- [ ] npm or yarn installed (`npm --version`)
- [ ] Git installed (optional)

## Backend Setup

- [ ] Navigate to `backend` folder
- [ ] Run `npm install` successfully
- [ ] `.env` file exists with correct database credentials
- [ ] Database `employee_attendance` created in MySQL
- [ ] Run `npm run migrate` successfully (creates tables)
- [ ] Run `npm run seed` successfully (adds sample data)
- [ ] Run `npm run dev` - server starts on port 5000
- [ ] Visit `http://localhost:5000/health` - shows OK status

## Frontend Setup

- [ ] Navigate to `frontend` folder
- [ ] Run `npm install` successfully
- [ ] Run `npm run dev` - dev server starts on port 5173
- [ ] Visit `http://localhost:5173` - login page appears

## Functionality Test

### Login Test
- [ ] Login with `admin@company.com` / `password123` - works
- [ ] Login with `manager@company.com` / `password123` - works
- [ ] Login with `employee@company.com` / `password123` - works

### Employee Dashboard Test (Login as Employee)
- [ ] Dashboard loads with statistics
- [ ] Can see "Check In" button
- [ ] Can click "Check In" successfully
- [ ] Check-in time is displayed
- [ ] Can click "Check Out" successfully
- [ ] Work hours are calculated
- [ ] Monthly statistics are displayed
- [ ] Leave balance is shown

### Attendance Test
- [ ] Click on "Attendance" in sidebar
- [ ] Attendance records are displayed
- [ ] Statistics cards show correct data
- [ ] Can filter by date range
- [ ] Table shows check-in/check-out times

### Leave Management Test
- [ ] Click on "Leave Requests" in sidebar
- [ ] Can click "Apply for Leave"
- [ ] Modal opens with form
- [ ] Can select leave type
- [ ] Can select start and end dates
- [ ] Can enter reason
- [ ] Can submit leave request successfully
- [ ] Leave request appears in table with "pending" status

### Manager Dashboard Test (Login as Manager)
- [ ] Dashboard shows admin/manager view
- [ ] Total employees count is displayed
- [ ] Today's attendance statistics shown
- [ ] Pending leave requests displayed
- [ ] Department-wise attendance visible
- [ ] Recent leave requests list shown

### User Management Test (Login as Admin/Manager)
- [ ] "Users" menu item is visible
- [ ] Click on "Users"
- [ ] All users are listed in table
- [ ] User details are displayed correctly
- [ ] Employee IDs, emails, departments, roles shown

### Department Test (Login as Admin)
- [ ] "Departments" menu item is visible
- [ ] Click on "Departments"
- [ ] All departments displayed in cards
- [ ] Employee count per department shown

## API Test (Optional)

### Using curl or Postman:

```bash
# Test login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@company.com","password":"password123"}'
```

- [ ] API returns access token and user data
- [ ] Status code is 200

```bash
# Test health check
curl http://localhost:5000/health
```

- [ ] Returns `{"status":"OK"}`

## Database Verification

### Check in MySQL:

```sql
USE employee_attendance;

-- Check if all tables exist
SHOW TABLES;
```

- [ ] 8 tables exist: departments, roles, users, attendance, leave_types, leave_requests, holidays, refresh_tokens

```sql
-- Check sample data
SELECT COUNT(*) FROM users;
SELECT COUNT(*) FROM departments;
SELECT COUNT(*) FROM roles;
SELECT COUNT(*) FROM leave_types;
```

- [ ] Users table has 5 records
- [ ] Departments table has 5 records
- [ ] Roles table has 3 records
- [ ] Leave types table has 5 records

## Security Test

- [ ] Cannot access `/dashboard` without login (redirects to login)
- [ ] Cannot access `/users` as employee (redirects to dashboard)
- [ ] Cannot access `/departments` as employee or manager (redirects)
- [ ] Logout works correctly
- [ ] Login required after logout

## UI/UX Test

- [ ] Sidebar navigation works
- [ ] Active menu item is highlighted
- [ ] User avatar shows initials
- [ ] User name and role displayed in sidebar
- [ ] Logout button works
- [ ] All pages are responsive (try resizing browser)
- [ ] Tables are scrollable on small screens
- [ ] Forms have proper validation
- [ ] Error messages are displayed correctly
- [ ] Success messages appear after actions

## Error Handling Test

- [ ] Wrong password shows error message
- [ ] Non-existent email shows error message
- [ ] Duplicate check-in shows error message
- [ ] Check-out without check-in shows error message
- [ ] Network error is handled gracefully

## Performance Test

- [ ] Dashboard loads within 2 seconds
- [ ] Attendance records load quickly
- [ ] Leave requests load without delay
- [ ] No console errors in browser
- [ ] No console errors in backend terminal

## Browser Compatibility (Optional)

- [ ] Works in Chrome
- [ ] Works in Firefox
- [ ] Works in Edge
- [ ] Works in Safari (if available)

## Final Verification

- [ ] All 17 tasks in task list are COMPLETE
- [ ] Backend is running without errors
- [ ] Frontend is running without errors
- [ ] Can perform all CRUD operations
- [ ] All roles work as expected
- [ ] Database has correct data
- [ ] APIs respond correctly
- [ ] UI is functional and responsive

## Common Issues & Solutions

### Issue: MySQL connection failed
**Solution:** 
- Check if MySQL is running
- Verify DB_PASSWORD in `.env`
- Ensure database exists

### Issue: npm install fails
**Solution:**
- Delete `node_modules` and `package-lock.json`
- Run `npm cache clean --force`
- Run `npm install` again

### Issue: Port already in use
**Solution:**
- Backend: Change PORT in `.env`
- Frontend: Vite will use next available port

### Issue: Migration fails
**Solution:**
- Drop and recreate database:
```sql
DROP DATABASE IF EXISTS employee_attendance;
CREATE DATABASE employee_attendance;
```
- Run migration again

### Issue: Seed data not loading
**Solution:**
- Ensure migrations ran successfully first
- Check if tables exist
- Run seed command again

## Success Indicators ✓

If all items above are checked:
- ✅ Installation is complete
- ✅ System is working correctly
- ✅ Ready for use/development
- ✅ Ready for customization
- ✅ Ready for deployment preparation

## Next Steps After Installation

1. **Customize:** Update company name, logo, colors
2. **Configure:** Set production environment variables
3. **Secure:** Change all default passwords and JWT secrets
4. **Enhance:** Add additional features as needed
5. **Deploy:** Prepare for production deployment

---

**Installation Complete!** 🎉

If you've checked all items, your Employee Attendance System is fully operational!

For detailed information, refer to:
- `README.md` - Complete documentation
- `SETUP_GUIDE.md` - Quick setup guide
- `API_DOCUMENTATION.md` - API reference
- `PROJECT_SUMMARY.md` - Project overview
