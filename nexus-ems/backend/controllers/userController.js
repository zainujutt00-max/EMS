const User = require('../models/User');
const asyncHandler = require('../middleware/asyncHandler');

// @desc    Create new employee (admin)
// @route   POST /api/users
// @access  Private/Admin
exports.createUser = asyncHandler(async (req, res) => {
  const { firstName, lastName, email, password, role, designation, departmentId, salary, dateOfJoining, dob, gender, maritalStatus } = req.body;

  // Validation
  if (!firstName || !lastName || !email || !password) {
    res.status(400);
    throw new Error('Please provide firstName, lastName, email and password');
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

  // Check if user already exists
  const userExists = await User.findOne({ email: email.toLowerCase() });
  if (userExists) {
    res.status(400);
    throw new Error('User already exists with this email');
  }

  // Map frontend role to backend role
  // Frontend uses: ADMIN, EMPLOYEE, MANAGER
  // Backend uses: admin, employee, manager (lowercase)
  let backendRole = 'employee'; // Default to employee
  if (role === 'ADMIN' || role === 'admin') backendRole = 'admin';
  else if (role === 'EMPLOYEE' || role === 'employee') backendRole = 'employee';
  else if (role === 'MANAGER' || role === 'manager') backendRole = 'manager';

  // Validate role
  if (!['admin', 'employee', 'manager'].includes(backendRole)) {
    res.status(400);
    throw new Error('Invalid role. Must be admin, employee, or manager');
  }

  // Create user with full name and all employee fields
  const fullName = `${firstName} ${lastName}`.trim();
  const user = await User.create({
    name: fullName,
    email: email.toLowerCase().trim(),
    password: password,
    role: backendRole,
    designation: designation || '',
    departmentId: departmentId || '',
    salary: salary || 0,
    dateOfJoining: dateOfJoining || new Date(),
    dob: dob || null,
    gender: gender || '',
    maritalStatus: maritalStatus || '',
    avatar: req.body.avatar || ''
  });

  // Return user data (excluding password)
  res.status(201).json({
    id: user._id,
    _id: user._id,
    firstName: firstName,
    lastName: lastName,
    name: user.name,
    email: user.email,
    role: role || 'EMPLOYEE', // Return frontend role format
    designation: user.designation,
    departmentId: user.departmentId,
    salary: user.salary,
    dateOfJoining: user.dateOfJoining ? user.dateOfJoining.toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
    dob: user.dob ? user.dob.toISOString().split('T')[0] : '',
    gender: user.gender,
    maritalStatus: user.maritalStatus,
    avatar: user.avatar
  });
});

// @desc    Get all users (admin)
// @route   GET /api/users
// @access  Private/Admin
exports.getUsers = asyncHandler(async (req, res) => {
  const users = await User.find().select('-password');
  // Transform to match frontend format
  const transformedUsers = users.map(user => {
    const nameParts = user.name.split(' ');
    // Map backend role (admin, employee, manager) to frontend role (ADMIN, EMPLOYEE, MANAGER)
    let frontendRole = 'EMPLOYEE';
    if (user.role === 'admin') frontendRole = 'ADMIN';
    else if (user.role === 'employee') frontendRole = 'EMPLOYEE';
    else if (user.role === 'manager') frontendRole = 'MANAGER';
    
    return {
      _id: user._id,
      id: user._id,
      firstName: nameParts[0] || '',
      lastName: nameParts.slice(1).join(' ') || '',
      name: user.name,
      email: user.email,
      role: frontendRole,
      designation: user.designation || '',
      departmentId: user.departmentId || '',
      salary: user.salary || 0,
      dateOfJoining: user.dateOfJoining ? user.dateOfJoining.toISOString().split('T')[0] : (user.createdAt ? user.createdAt.toISOString().split('T')[0] : new Date().toISOString().split('T')[0]),
      dob: user.dob ? user.dob.toISOString().split('T')[0] : '',
      gender: user.gender || '',
      maritalStatus: user.maritalStatus || '',
      avatar: user.avatar || '',
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };
  });
  res.json(transformedUsers);
});

// @desc    Get user by id (admin)
// @route   GET /api/users/:id
// @access  Private/Admin
exports.getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('-password');
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  
  // Transform to match frontend format
  const nameParts = user.name.split(' ');
  // Map backend role (admin, employee, manager) to frontend role (ADMIN, EMPLOYEE, MANAGER)
  let frontendRole = 'EMPLOYEE';
  if (user.role === 'admin') frontendRole = 'ADMIN';
  else if (user.role === 'employee') frontendRole = 'EMPLOYEE';
  else if (user.role === 'manager') frontendRole = 'MANAGER';
  
  const transformedUser = {
    _id: user._id,
    id: user._id,
    firstName: nameParts[0] || '',
    lastName: nameParts.slice(1).join(' ') || '',
    name: user.name,
    email: user.email,
    role: frontendRole,
    designation: user.designation || '',
    departmentId: user.departmentId || '',
    salary: user.salary || 0,
    dateOfJoining: user.dateOfJoining ? user.dateOfJoining.toISOString().split('T')[0] : (user.createdAt ? user.createdAt.toISOString().split('T')[0] : new Date().toISOString().split('T')[0]),
    dob: user.dob ? user.dob.toISOString().split('T')[0] : '',
    gender: user.gender || '',
    maritalStatus: user.maritalStatus || '',
    avatar: user.avatar || '',
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
  };
  
  res.json(transformedUser);
});

// @desc    Update a user (admin)
// @route   PUT /api/users/:id
// @access  Private/Admin
exports.updateUser = asyncHandler(async (req, res) => {
  console.log("updating user");
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  
  // Update name from firstName/lastName or name
  if (req.body.firstName && req.body.lastName) {
    user.name = `${req.body.firstName} ${req.body.lastName}`.trim();
  } else if (req.body.name) {
    user.name = req.body.name;
  }
  
  // Update email if provided
  if (req.body.email) {
    // Check if email is already taken by another user
    const emailExists = await User.findOne({ 
      email: req.body.email.toLowerCase(),
      _id: { $ne: req.params.id }
    });
    if (emailExists) {
      res.status(400);
      throw new Error('Email already in use');
    }
    user.email = req.body.email.toLowerCase();
  }
  
  // Update password if provided
  if (req.body.password) {
    if (req.body.password.length < 6) {
      res.status(400);
      throw new Error('Password must be at least 6 characters long');
    }
    user.password = req.body.password; // Will be hashed by pre-save hook
  }
  
  // Map frontend role to backend role
  if (req.body.role) {
    let backendRole = 'employee'; // Default to employee
    if (req.body.role === 'ADMIN' || req.body.role === 'admin') backendRole = 'admin';
    else if (req.body.role === 'EMPLOYEE' || req.body.role === 'employee') backendRole = 'employee';
    else if (req.body.role === 'MANAGER' || req.body.role === 'manager') backendRole = 'manager';
    
    // Validate role
    if (!['admin', 'employee', 'manager'].includes(backendRole)) {
      res.status(400);
      throw new Error('Invalid role. Must be admin, employee, or manager');
    }
    
    user.role = backendRole;
  }
  
  // Update employee-specific fields
  if (req.body.designation !== undefined) user.designation = req.body.designation;
  if (req.body.departmentId !== undefined) user.departmentId = req.body.departmentId;
  if (req.body.salary !== undefined) user.salary = req.body.salary;
  if (req.body.dateOfJoining !== undefined) user.dateOfJoining = req.body.dateOfJoining;
  if (req.body.dob !== undefined) user.dob = req.body.dob;
  if (req.body.gender !== undefined) user.gender = req.body.gender;
  if (req.body.maritalStatus !== undefined) user.maritalStatus = req.body.maritalStatus;
  if (req.body.avatar !== undefined) user.avatar = req.body.avatar;
  
  await user.save();
  
  // Return updated user data
  const nameParts = user.name.split(' ');
  
  // Map backend role to frontend role
  let frontendRole = 'EMPLOYEE';
  if (user.role === 'admin') frontendRole = 'ADMIN';
  else if (user.role === 'employee') frontendRole = 'EMPLOYEE';
  else if (user.role === 'manager') frontendRole = 'MANAGER';
  
  res.json({
    id: user._id,
    _id: user._id,
    firstName: nameParts[0] || '',
    lastName: nameParts.slice(1).join(' ') || '',
    name: user.name,
    email: user.email,
    role: frontendRole,
    designation: user.designation || '',
    departmentId: user.departmentId || '',
    salary: user.salary || 0,
    dateOfJoining: user.dateOfJoining ? user.dateOfJoining.toISOString().split('T')[0] : '',
    dob: user.dob ? user.dob.toISOString().split('T')[0] : '',
    gender: user.gender || '',
    maritalStatus: user.maritalStatus || '',
    avatar: user.avatar || '',
    message: 'User updated'
  });
});

// @desc    Delete user (admin)
// @route   DELETE /api/users/:id
// @access  Private/Admin
exports.deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  await User.findByIdAndDelete(req.params.id);
  res.json({ message: 'User removed' });
});
