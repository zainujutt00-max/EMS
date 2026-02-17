const express = require('express');
const router = express.Router();
const {
  getAllAttendance,
  getMyAttendance,
  getEmployeeAttendance,
  clockIn,
  clockOut,
  getTodayRecord,
  createAttendance,
  updateAttendance,
  deleteAttendance,
  getAttendanceStats,
  getAttendanceSummary
} = require('../controllers/attendanceController');
const { protect, authorize } = require('../middleware/auth');

// Public routes (require authentication)
router.get('/my', protect, getMyAttendance);
router.get('/today', protect, getTodayRecord);
router.post('/clock-in', protect, clockIn);
router.put('/clock-out/:id', protect, clockOut);

// Admin only routes
router.get('/', protect, authorize('admin'), getAllAttendance);
router.get('/summary', protect, authorize('admin'), getAttendanceSummary);
router.get('/stats', protect, authorize('admin'), getAttendanceStats);
router.get('/employee/:userId', protect, authorize('admin'), getEmployeeAttendance);
router.post('/', protect, authorize('admin'), createAttendance);
router.put('/:id', protect, authorize('admin'), updateAttendance);
router.delete('/:id', protect, authorize('admin'), deleteAttendance);

module.exports = router;
