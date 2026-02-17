const User = require('../models/User');
const asyncHandler = require('../middleware/asyncHandler');
const generateToken = require('../utils/generateToken');

// @desc    Register new user (Admin only)
// @route   POST /api/auth/register
// @access  Private/Admin
exports.registerUser = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  // Validation
  if (!name || !email || !password) {
    res.status(400);
    throw new Error('Please provide name, email and password');
  }

  // Email format validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    res.status(400);
    throw new Error('Please provide a valid email address');
  }

  // Password length validation
  if (password.length < 6) {
    res.status(400);
    throw new Error('Password must be at least 6 characters long');
  }

  // Name length validation
  if (name.trim().length < 2) {
    res.status(400);
    throw new Error('Name must be at least 2 characters long');
  }

  // Check if user already exists
  const userExists = await User.findOne({ email: email.toLowerCase() });
  if (userExists) {
    res.status(400);
    throw new Error('User already exists with this email');
  }

  // Create user (role defaults to 'employee' if not provided)
  const role = req.body.role?.toLowerCase() || 'employee';
  
  // Validate role
  if (!['admin', 'employee', 'manager'].includes(role)) {
    res.status(400);
    throw new Error('Invalid role. Must be admin, employee, or manager');
  }

  const user = await User.create({ 
    name: name.trim(), 
    email: email.toLowerCase().trim(), 
    password,
    role
  });
  
  res.status(201).json({
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    token: generateToken(user._id)
  });
});

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
exports.loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Validation
  if (!email || !password) {
    res.status(400);
    throw new Error('Please provide email and password');
  }

  // Find user by email (case-insensitive)
  const user = await User.findOne({ email: email.toLowerCase().trim() });
  
  if (!user) {
    res.status(401);
    throw new Error('Invalid email or password');
  }

  // Check password
  const isPasswordMatch = await user.matchPassword(password);
  if (!isPasswordMatch) {
    res.status(401);
    throw new Error('Invalid email or password');
  }
  
  // Return user data with role as stored in database (admin, employee, manager)
  res.json({
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role, // Return role as-is from database
    createdAt: user.createdAt,
    token: generateToken(user._id)
  });
});

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
exports.getProfile = asyncHandler(async (req, res) => {
  const user = req.user; // set by protect middleware
  res.json({ 
    id: user._id, 
    name: user.name, 
    email: user.email, 
    role: user.role,
    createdAt: user.createdAt
  });
});

// @desc    Request password reset (employee)
// @route   POST /api/auth/password-reset/request
// @access  Public
exports.requestPasswordReset = asyncHandler(async (req, res) => {
  const { email, message } = req.body;

  if (!email || !message) {
    res.status(400);
    throw new Error('Please provide email and message');
  }

  // Check if user exists
  const user = await User.findOne({ email: email.toLowerCase().trim() });
  if (!user) {
    res.status(404);
    throw new Error('No account found with this email');
  }

  // Prevent admin from requesting password reset through this route
  if (user.role === 'admin') {
    res.status(403);
    throw new Error('Admin password reset must be handled directly by system administrator');
  }

  const PasswordResetRequest = require('../models/PasswordResetRequest');
  
  // Check if there's already a pending request
  const existingRequest = await PasswordResetRequest.findOne({
    employeeEmail: email.toLowerCase().trim(),
    status: 'pending'
  });

  if (existingRequest) {
    res.status(400);
    throw new Error('You already have a pending password reset request. Please wait for admin approval.');
  }

  // Create password reset request
  const resetRequest = await PasswordResetRequest.create({
    employeeEmail: email.toLowerCase().trim(),
    employeeName: user.name,
    message: message.trim(),
    status: 'pending'
  });

  res.status(201).json({
    message: 'Password reset request submitted successfully. Admin will review your request.',
    requestId: resetRequest._id
  });
});

// @desc    Get all password reset requests (admin)
// @route   GET /api/auth/password-reset/requests
// @access  Private/Admin
exports.getPasswordResetRequests = asyncHandler(async (req, res) => {
  const PasswordResetRequest = require('../models/PasswordResetRequest');
  
  const requests = await PasswordResetRequest.find()
    .sort({ createdAt: -1 })
    .populate('handledBy', 'name email');

  res.json(requests);
});

// @desc    Approve password reset request (admin)
// @route   POST /api/auth/password-reset/approve/:id
// @access  Private/Admin
exports.approvePasswordReset = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { newPassword, adminNotes } = req.body;

  if (!newPassword || newPassword.length < 6) {
    res.status(400);
    throw new Error('New password must be at least 6 characters long');
  }

  const PasswordResetRequest = require('../models/PasswordResetRequest');
  const resetRequest = await PasswordResetRequest.findById(id);

  if (!resetRequest) {
    res.status(404);
    throw new Error('Password reset request not found');
  }

  if (resetRequest.status !== 'pending') {
    res.status(400);
    throw new Error('This request has already been processed');
  }

  // Find the user and update password
  const user = await User.findOne({ email: resetRequest.employeeEmail });
  if (!user) {
    res.status(404);
    throw new Error('Employee not found');
  }

  // Update user password (will be hashed by pre-save hook)
  user.password = newPassword;
  await user.save();

  // Update reset request
  resetRequest.status = 'completed';
  resetRequest.newPassword = null; // Don't store password in request
  resetRequest.adminNotes = adminNotes || '';
  resetRequest.handledBy = req.user._id;
  resetRequest.handledAt = new Date();
  await resetRequest.save();

  res.json({
    message: 'Password reset approved and completed successfully',
    request: resetRequest
  });
});

// @desc    Reject password reset request (admin)
// @route   POST /api/auth/password-reset/reject/:id
// @access  Private/Admin
exports.rejectPasswordReset = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { adminNotes } = req.body;

  const PasswordResetRequest = require('../models/PasswordResetRequest');
  const resetRequest = await PasswordResetRequest.findById(id);

  if (!resetRequest) {
    res.status(404);
    throw new Error('Password reset request not found');
  }

  if (resetRequest.status !== 'pending') {
    res.status(400);
    throw new Error('This request has already been processed');
  }

  // Update reset request
  resetRequest.status = 'rejected';
  resetRequest.adminNotes = adminNotes || '';
  resetRequest.handledBy = req.user._id;
  resetRequest.handledAt = new Date();
  await resetRequest.save();

  res.json({
    message: 'Password reset request rejected',
    request: resetRequest
  });
});
