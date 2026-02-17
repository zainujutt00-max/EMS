const express = require('express');
const { registerUser, loginUser, getProfile, requestPasswordReset, getPasswordResetRequests, approvePasswordReset, rejectPasswordReset } = require('../controllers/authController');
const { protect, authorize } = require('../middleware/auth');
const router = express.Router();

// Public routes
router.post('/login', loginUser);

// Admin-only registration
router.post('/register', protect, authorize('admin'), registerUser);

// Protected routes
router.get('/profile', protect, getProfile);

// Password reset request (employee can submit)
router.post('/password-reset/request', requestPasswordReset);

// Admin password reset management
router.get('/password-reset/requests', protect, authorize('admin'), getPasswordResetRequests);
router.post('/password-reset/approve/:id', protect, authorize('admin'), approvePasswordReset);
router.post('/password-reset/reject/:id', protect, authorize('admin'), rejectPasswordReset);

module.exports = router;
