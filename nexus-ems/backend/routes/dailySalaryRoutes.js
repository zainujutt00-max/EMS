const express = require('express');
const router = express.Router();
const {
  getMyDailySalary,
  getAllDailySalary,
  getEmployeeDailySalary,
  updateSalaryStatus,
  getDailySalarySummary
} = require('../controllers/dailySalaryController');
const { protect, authorize } = require('../middleware/auth');

// Employee routes
router.get('/my', protect, getMyDailySalary);

// Admin routes
router.get('/', protect, authorize('admin'), getAllDailySalary);
router.get('/summary', protect, authorize('admin'), getDailySalarySummary);
router.get('/employee/:userId', protect, authorize('admin'), getEmployeeDailySalary);
router.put('/:id/status', protect, authorize('admin'), updateSalaryStatus);

module.exports = router;
