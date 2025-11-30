import bcrypt from 'bcryptjs';
import { query } from '../connection.js';
import { createPool } from '../connection.js';

const seedDatabase = async () => {
  try {
    console.log('Starting database seeding...');

    // Seed Roles
    const roles = [
      { name: 'admin', description: 'Administrator with full access', permissions: JSON.stringify(['*']) },
      { name: 'manager', description: 'Department manager', permissions: JSON.stringify(['manage_team', 'approve_leaves', 'view_reports']) },
      { name: 'employee', description: 'Regular employee', permissions: JSON.stringify(['mark_attendance', 'apply_leave', 'view_own_records']) },
    ];

    for (const role of roles) {
      await query(
        'INSERT INTO roles (name, description, permissions) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE description = VALUES(description)',
        [role.name, role.description, role.permissions]
      );
    }
    console.log('✓ Roles seeded');

    // Seed Departments
    const departments = [
      { name: 'IT', description: 'Information Technology Department' },
      { name: 'HR', description: 'Human Resources Department' },
      { name: 'Sales', description: 'Sales and Marketing Department' },
      { name: 'Finance', description: 'Finance and Accounting Department' },
      { name: 'Operations', description: 'Operations Department' },
    ];

    for (const dept of departments) {
      await query(
        'INSERT INTO departments (name, description) VALUES (?, ?) ON DUPLICATE KEY UPDATE description = VALUES(description)',
        [dept.name, dept.description]
      );
    }
    console.log('✓ Departments seeded');

    // Seed Leave Types
    const leaveTypes = [
      { name: 'Sick Leave', days_allowed: 12, description: 'Medical and health related leave' },
      { name: 'Casual Leave', days_allowed: 15, description: 'Personal and casual leave' },
      { name: 'Vacation Leave', days_allowed: 20, description: 'Annual vacation leave' },
      { name: 'Maternity Leave', days_allowed: 90, description: 'Maternity leave for female employees' },
      { name: 'Paternity Leave', days_allowed: 7, description: 'Paternity leave for male employees' },
    ];

    for (const leave of leaveTypes) {
      await query(
        'INSERT INTO leave_types (name, days_allowed, description) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE days_allowed = VALUES(days_allowed)',
        [leave.name, leave.days_allowed, leave.description]
      );
    }
    console.log('✓ Leave types seeded');

    // Seed Users
    const hashedPassword = await bcrypt.hash('password123', 10);
    
    const users = [
      {
        employee_id: 'EMP001',
        email: 'admin@company.com',
        password: hashedPassword,
        first_name: 'John',
        last_name: 'Admin',
        phone: '+1234567890',
        role: 'admin',
        department: 'IT',
        date_of_birth: '1985-05-15',
        date_of_joining: '2020-01-15',
        address: '123 Main Street, City, Country',
        status: 'active',
      },
      {
        employee_id: 'EMP002',
        email: 'manager@company.com',
        password: hashedPassword,
        first_name: 'Sarah',
        last_name: 'Manager',
        phone: '+1234567891',
        role: 'manager',
        department: 'HR',
        date_of_birth: '1988-08-20',
        date_of_joining: '2020-03-01',
        address: '456 Oak Avenue, City, Country',
        status: 'active',
      },
      {
        employee_id: 'EMP003',
        email: 'employee@company.com',
        password: hashedPassword,
        first_name: 'Mike',
        last_name: 'Employee',
        phone: '+1234567892',
        role: 'employee',
        department: 'IT',
        date_of_birth: '1992-12-10',
        date_of_joining: '2021-06-15',
        address: '789 Pine Road, City, Country',
        status: 'active',
      },
      {
        employee_id: 'EMP004',
        email: 'jane.smith@company.com',
        password: hashedPassword,
        first_name: 'Jane',
        last_name: 'Smith',
        phone: '+1234567893',
        role: 'employee',
        department: 'Sales',
        date_of_birth: '1990-03-25',
        date_of_joining: '2021-09-01',
        address: '321 Elm Street, City, Country',
        status: 'active',
      },
      {
        employee_id: 'EMP005',
        email: 'robert.jones@company.com',
        password: hashedPassword,
        first_name: 'Robert',
        last_name: 'Jones',
        phone: '+1234567894',
        role: 'employee',
        department: 'Finance',
        date_of_birth: '1987-07-18',
        date_of_joining: '2020-11-10',
        address: '654 Maple Drive, City, Country',
        status: 'active',
      },
    ];

    for (const user of users) {
      const [roleResult] = await query('SELECT id FROM roles WHERE name = ?', [user.role]);
      const [deptResult] = await query('SELECT id FROM departments WHERE name = ?', [user.department]);
      
      await query(
        `INSERT INTO users (employee_id, email, password, first_name, last_name, phone, role_id, department_id, 
         date_of_birth, date_of_joining, address, status) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE email = VALUES(email)`,
        [
          user.employee_id, user.email, user.password, user.first_name, user.last_name,
          user.phone, roleResult.id, deptResult.id, user.date_of_birth, user.date_of_joining,
          user.address, user.status
        ]
      );
    }
    console.log('✓ Users seeded (Default password: password123)');

    // Seed some sample attendance records (last 7 days for employees)
    const allUsers = await query('SELECT id FROM users WHERE id > 2');
    const today = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      
      for (const user of allUsers) {
        const checkIn = `09:${String(Math.floor(Math.random() * 30)).padStart(2, '0')}:00`;
        const checkOut = `18:${String(Math.floor(Math.random() * 30)).padStart(2, '0')}:00`;
        const workHours = 9 + (Math.random() * 0.5);
        
        await query(
          `INSERT INTO attendance (user_id, date, check_in, check_out, status, work_hours) 
           VALUES (?, ?, ?, ?, 'present', ?)
           ON DUPLICATE KEY UPDATE check_in = VALUES(check_in)`,
          [user.id, dateStr, checkIn, checkOut, workHours.toFixed(2)]
        );
      }
    }
    console.log('✓ Sample attendance records seeded (last 7 days)');

    // Seed Holidays
    const currentYear = new Date().getFullYear();
    const holidays = [
      { name: 'New Year', date: `${currentYear}-01-01`, description: 'New Year Day' },
      { name: 'Independence Day', date: `${currentYear}-07-04`, description: 'National Independence Day' },
      { name: 'Christmas', date: `${currentYear}-12-25`, description: 'Christmas Day' },
    ];

    for (const holiday of holidays) {
      await query(
        'INSERT INTO holidays (name, date, description, is_mandatory) VALUES (?, ?, ?, true) ON DUPLICATE KEY UPDATE name = VALUES(name)',
        [holiday.name, holiday.date, holiday.description]
      );
    }
    console.log('✓ Holidays seeded');

    console.log('\n✅ Database seeding completed successfully!');
    console.log('\nDefault Login Credentials:');
    console.log('Admin: admin@company.com / password123');
    console.log('Manager: manager@company.com / password123');
    console.log('Employee: employee@company.com / password123');

  } catch (error) {
    console.error('Error seeding database:', error);
    throw error;
  } finally {
    const pool = createPool();
    await pool.end();
    process.exit(0);
  }
};

seedDatabase();
