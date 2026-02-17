const jwt = require('jsonwebtoken');
const asyncHandler = require('./asyncHandler');
const User = require('../models/User');

exports.protect = asyncHandler(async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    res.status(401);
    throw new Error('Not authorized, token missing');
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      res.status(401);
      throw new Error('User not found');
    }
    req.user = user;
    next();
  } catch (err) {
    res.status(401);
    throw new Error('Not authorized, token invalid');
  }
});

exports.authorize = (...roles) => {
  return (req, res, next) => {
    try {
      if (!req.user) {
        res.status(401);
        return next(new Error('Not authenticated'));
      }
      // Normalize role for comparison
      const userRole = req.user.role?.toLowerCase();
      const allowedRoles = roles.map(r => r.toLowerCase());
      
      if (!allowedRoles.includes(userRole)) {
        res.status(403);
        return next(new Error(`User role (${req.user.role}) is not authorized to access this resource`));
      }
      next();
    } catch (err) {
      next(err);
    }
  };
};
