const dotenv = require('dotenv');
dotenv.config();

const connectDB = require('./config/db');
const User = require('./models/User');
const Visitor = require('./models/Visitor');
const Visit = require('./models/Visit');
const Activity = require('./models/Activity');
const visitService = require('./services/visitService');

const seedData = async () => {
  try {
    await connectDB();

    console.log('Clearing existing database collections...');
    await User.deleteMany();
    await Visitor.deleteMany();
    await Visit.deleteMany();
    await Activity.deleteMany();

    console.log('Seeding demo User accounts...');
    
    // Admin
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'Admin@123',
      role: 'admin',
      employeeId: 'EMP-001',
      department: 'Administration',
      phone: '9876543210',
      isActive: true,
    });

    // Receptionist
    const receptionist = await User.create({
      name: 'FrontDesk Receptionist',
      email: 'receptionist@example.com',
      password: 'Receptionist@123',
      role: 'receptionist',
      employeeId: 'EMP-002',
      department: 'Front Desk',
      phone: '9876543211',
      isActive: true,
    });

    // Employees
    const employee1 = await User.create({
      name: 'John Doe',
      email: 'employee@example.com',
      password: 'Employee@123',
      role: 'employee',
      employeeId: 'EMP-003',
      department: 'Engineering',
      phone: '9876543212',
      isActive: true,
    });

    const employee2 = await User.create({
      name: 'Sarah Smith',
      email: 'sarah@example.com',
      password: 'Employee@123',
      role: 'employee',
      employeeId: 'EMP-004',
      department: 'Human Resources',
      phone: '9876543213',
      isActive: true,
    });

    console.log('Created Users:');
    console.log('- Admin: admin@example.com / Admin@123');
    console.log('- Receptionist: receptionist@example.com / Receptionist@123');
    console.log('- Employee: employee@example.com / Employee@123');

    console.log('Seeding demo Visitors...');
    const visitor1 = await Visitor.create({
      name: 'Ramesh Kumar',
      phone: '9123456789',
      email: 'ramesh@techcorp.com',
      company: 'TechCorp Solutions',
      idType: 'Aadhaar',
      idNumber: '1234-5678-9012',
    });

    const visitor2 = await Visitor.create({
      name: 'Anita Verma',
      phone: '9812345678',
      email: 'anita@innovate.org',
      company: 'Innovate Labs',
      idType: 'PAN Card',
      idNumber: 'ABCDE1234F',
    });

    const visitor3 = await Visitor.create({
      name: 'Robert Brown',
      phone: '9765432109',
      email: 'robert@globalmedia.com',
      company: 'Global Media',
      idType: 'Passport',
      idNumber: 'Z9876543',
    });

    const todayStr = visitService.getTodayDateString();

    console.log('Seeding demo Visits & Activity logs...');
    
    // Visit 1: Approved & Checked-In
    const v1 = await Visit.create({
      visitor: visitor1._id,
      employee: employee1._id,
      visitDate: todayStr,
      expectedArrivalTime: '10:00',
      purpose: 'Quarterly Technical Project Discussion',
      status: 'Checked-In',
      remarks: 'Approved by lead developer',
      checkInTime: new Date(Date.now() - 3600000), // 1 hour ago
      createdBy: receptionist._id,
      approvedBy: employee1._id,
      approvedAt: new Date(Date.now() - 7200000),
    });
    await visitService.logActivity(v1._id, 'Created', receptionist._id, 'Initial registration at reception');
    await visitService.logActivity(v1._id, 'Approved', employee1._id, 'Approved by John Doe');
    await visitService.logActivity(v1._id, 'Checked In', receptionist._id, 'Checked in at main entrance');

    // Visit 2: Pending Approval
    const v2 = await Visit.create({
      visitor: visitor2._id,
      employee: employee1._id,
      visitDate: todayStr,
      expectedArrivalTime: '18:00',
      purpose: 'Vendor Vendor Selection Interview',
      status: 'Pending',
      createdBy: receptionist._id,
    });
    await visitService.logActivity(v2._id, 'Created', receptionist._id, 'Visitor request created by receptionist');

    // Visit 3: Checked-Out (Completed)
    const v3 = await Visit.create({
      visitor: visitor3._id,
      employee: employee2._id,
      visitDate: todayStr,
      expectedArrivalTime: '09:00',
      purpose: 'HR Candidate Interview',
      status: 'Checked-Out',
      checkInTime: new Date(Date.now() - 14400000),
      checkOutTime: new Date(Date.now() - 7200000),
      createdBy: receptionist._id,
      approvedBy: employee2._id,
      approvedAt: new Date(Date.now() - 18000000),
    });
    await visitService.logActivity(v3._id, 'Created', receptionist._id, 'Visitor request created');
    await visitService.logActivity(v3._id, 'Approved', employee2._id, 'Approved by HR Manager');
    await visitService.logActivity(v3._id, 'Checked In', receptionist._id, 'Checked in');
    await visitService.logActivity(v3._id, 'Checked Out', receptionist._id, 'Checked out safely');

    console.log('✅ Seed process completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
};

seedData();
