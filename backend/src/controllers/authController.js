const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/user');
const Organisation = require('../models/organisation');
const Log = require('../models/log');

// Register organisation and admin user
exports.register = async (req, res) => {
  try {
    const { orgName, adminName, email, password } = req.body;

    // Validate input
    if (!orgName || !adminName || !email || !password) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    // Create organisation
    const organisation = await Organisation.create({ name: orgName });

    // Hash password
    const password_hash = await bcrypt.hash(password, 10);

    // Create admin user
    const user = await User.create({
      organisation_id: organisation.id,
      email,
      password_hash,
      name: adminName
    });

    // Log action
    await Log.create({
      organisation_id: organisation.id,
      user_id: user.id,
      action: 'organisation_created',
      meta: { orgName, adminName }
    });

    // Generate JWT
    const token = jwt.sign(
      { userId: user.id, orgId: organisation.id },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    res.status(201).json({
      message: 'Organisation created successfully',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        organisation: organisation.name
      }
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    // Find user
    const user = await User.findOne({ 
      where: { email },
      include: [Organisation]
    });

    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Log action
    await Log.create({
      organisation_id: user.organisation_id,
      user_id: user.id,
      action: 'user_login',
      meta: { email }
    });

    // Generate JWT
    const token = jwt.sign(
      { userId: user.id, orgId: user.organisation_id },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        organisation: user.Organisation.name
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Logout (just logs the action)
exports.logout = async (req, res) => {
  try {
    await Log.create({
      organisation_id: req.user.orgId,
      user_id: req.user.userId,
      action: 'user_logout',
      meta: {}
    });

    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};