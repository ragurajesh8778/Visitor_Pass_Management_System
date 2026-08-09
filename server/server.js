const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

// Load env vars
dotenv.config();

// Connect to Database then auto-seed if empty
connectDB().then(() => autoSeedDemoData());

const app = express();

// Body Parser Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Enable CORS
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);

// Route Files
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const visitorRoutes = require('./routes/visitorRoutes');
const visitRoutes = require('./routes/visitRoutes');
const reportRoutes = require('./routes/reportRoutes');
const activityRoutes = require('./routes/activityRoutes');

// Mount Routers
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/visitors', visitorRoutes);
app.use('/api/visits', visitRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/activities', activityRoutes);

// Base Health Route
app.get('/', (req, res) => {
  res.json({
    status: 'online',
    message: 'MERN Visitor Pass Management System API Running',
    version: '1.0.0',
  });
});

// Error Handler Middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error(`Error: ${err.message}`);
});

// ─── Auto-seed demo accounts if DB is empty ────────────────────────────────
async function autoSeedDemoData() {
  try {
    const User = require('./models/User');
    const count = await User.countDocuments();
    if (count > 0) {
      console.log(`✅ DB already has ${count} users — skipping demo seed.`);
      return;
    }

    console.log('🌱 No users found — seeding demo accounts...');

    await User.create([
      {
        name: 'Admin User',
        email: 'admin@example.com',
        password: 'Admin@123',
        role: 'admin',
        employeeId: 'EMP-001',
        department: 'Administration',
        phone: '9876543210',
        isActive: true,
      },
      {
        name: 'FrontDesk Receptionist',
        email: 'receptionist@example.com',
        password: 'Receptionist@123',
        role: 'receptionist',
        employeeId: 'EMP-002',
        department: 'Front Desk',
        phone: '9876543211',
        isActive: true,
      },
      {
        name: 'John Doe',
        email: 'employee@example.com',
        password: 'Employee@123',
        role: 'employee',
        employeeId: 'EMP-003',
        department: 'Engineering',
        phone: '9876543212',
        isActive: true,
      },
    ]);

    console.log('✅ Demo accounts seeded:');
    console.log('   admin@example.com       / Admin@123');
    console.log('   receptionist@example.com / Receptionist@123');
    console.log('   employee@example.com    / Employee@123');
  } catch (err) {
    console.error('❌ Auto-seed failed:', err.message);
  }
}

module.exports = app;
