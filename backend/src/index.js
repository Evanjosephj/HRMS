const express = require('express');
const cors = require('cors');
require('dotenv').config();

const sequelize = require('./db');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Import models (we'll create these next)
const User = require('./models/user');
const Organisation = require('./models/organisation');
const Employee = require('./models/employee');
const Team = require('./models/team');
const EmployeeTeam = require('./models/employeeTeam');
const Log = require('./models/log');

// Test route
app.get('/', (req, res) => {
  res.json({ message: '🚀 HRMS API is running!' });
});

// Routes (we'll add these later)
const authRoutes = require('./routes/auth');
const employeeRoutes = require('./routes/employees');
const teamRoutes = require('./routes/teams');
const logRoutes = require('./routes/logs');

app.use('/api/auth', authRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/teams', teamRoutes);
app.use('/api/logs', logRoutes);

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, async () => {
  console.log(`🚀 Server running on port ${PORT}`);
  
  // Sync database
  try {
    await sequelize.sync({ alter: true });
    console.log('📊 Database synced');
  } catch (error) {
    console.error('❌ Database sync failed:', error);
  }
});