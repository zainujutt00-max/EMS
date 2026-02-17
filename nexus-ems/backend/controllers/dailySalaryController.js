const DailySalary = require('../models/DailySalary');
const User = require('../models/User');
const asyncHandler = require('../middleware/asyncHandler');

// @desc    Get my daily salary records
// @route   GET /api/daily-salary/my
// @access  Private
exports.getMyDailySalary = asyncHandler(async (req, res) => {
  const { startDate, endDate, status, page = 1, limit = 50 } = req.query;
  
  const query = { userId: req.user.id };
  
  // Filter by date range
  if (startDate && endDate) {
    query.date = { $gte: startDate, $lte: endDate };
  } else if (startDate) {
    query.date = { $gte: startDate };
  } else if (endDate) {
    query.date = { $lte: endDate };
  }
  
  // Filter by status
  if (status) {
    query.status = status;
  }
  
  const skip = (parseInt(page) - 1) * parseInt(limit);
  
  const [records, total] = await Promise.all([
    DailySalary.find(query)
      .populate('attendanceId', 'date clockIn clockOut workHours')
      .sort({ date: -1 })
      .skip(skip)
      .limit(parseInt(limit)),
    DailySalary.countDocuments(query)
  ]);
  
  // Calculate totals
  const totals = await DailySalary.aggregate([
    { $match: query },
    {
      $group: {
        _id: null,
        totalEarned: { $sum: '$totalEarned' },
        totalWorkHours: { $sum: '$workHours' },
        totalOvertimeHours: { $sum: '$overtimeHours' },
        totalOvertimePay: { $sum: '$overtimePay' }
      }
    }
  ]);
  
  res.status(200).json({
    success: true,
    count: records.length,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / parseInt(limit)),
    data: records,
    summary: totals.length > 0 ? totals[0] : {
      totalEarned: 0,
      totalWorkHours: 0,
      totalOvertimeHours: 0,
      totalOvertimePay: 0
    }
  });
});

// @desc    Get all daily salary records (Admin only)
// @route   GET /api/daily-salary
// @access  Private/Admin
exports.getAllDailySalary = asyncHandler(async (req, res) => {
  const { startDate, endDate, userId, status, page = 1, limit = 50 } = req.query;
  
  const query = {};
  
  // Filter by date range
  if (startDate && endDate) {
    query.date = { $gte: startDate, $lte: endDate };
  } else if (startDate) {
    query.date = { $gte: startDate };
  } else if (endDate) {
    query.date = { $lte: endDate };
  }
  
  // Filter by user
  if (userId) {
    query.userId = userId;
  }
  
  // Filter by status
  if (status) {
    query.status = status;
  }
  
  const skip = (parseInt(page) - 1) * parseInt(limit);
  
  const [records, total] = await Promise.all([
    DailySalary.find(query)
      .populate('userId', 'name email role salary')
      .populate('attendanceId', 'date clockIn clockOut workHours')
      .sort({ date: -1 })
      .skip(skip)
      .limit(parseInt(limit)),
    DailySalary.countDocuments(query)
  ]);
  
  res.status(200).json({
    success: true,
    count: records.length,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / parseInt(limit)),
    data: records
  });
});

// @desc    Get employee's daily salary records (Admin only)
// @route   GET /api/daily-salary/employee/:userId
// @access  Private/Admin
exports.getEmployeeDailySalary = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const { startDate, endDate, status, page = 1, limit = 50 } = req.query;
  
  // Verify user exists
  const user = await User.findById(userId);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  
  const query = { userId };
  
  // Filter by date range
  if (startDate && endDate) {
    query.date = { $gte: startDate, $lte: endDate };
  }
  
  // Filter by status
  if (status) {
    query.status = status;
  }
  
  const skip = (parseInt(page) - 1) * parseInt(limit);
  
  const [records, total] = await Promise.all([
    DailySalary.find(query)
      .populate('attendanceId', 'date clockIn clockOut workHours')
      .sort({ date: -1 })
      .skip(skip)
      .limit(parseInt(limit)),
    DailySalary.countDocuments(query)
  ]);
  
  // Calculate totals
  const totals = await DailySalary.aggregate([
    { $match: query },
    {
      $group: {
        _id: null,
        totalEarned: { $sum: '$totalEarned' },
        totalWorkHours: { $sum: '$workHours' },
        totalOvertimeHours: { $sum: '$overtimeHours' },
        totalOvertimePay: { $sum: '$overtimePay' }
      }
    }
  ]);
  
  res.status(200).json({
    success: true,
    count: records.length,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / parseInt(limit)),
    data: records,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      salary: user.salary
    },
    summary: totals.length > 0 ? totals[0] : {
      totalEarned: 0,
      totalWorkHours: 0,
      totalOvertimeHours: 0,
      totalOvertimePay: 0
    }
  });
});

// @desc    Update daily salary status (Admin only)
// @route   PUT /api/daily-salary/:id/status
// @access  Private/Admin
exports.updateSalaryStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  
  if (!['PENDING', 'APPROVED', 'PAID'].includes(status)) {
    res.status(400);
    throw new Error('Invalid status. Must be PENDING, APPROVED, or PAID');
  }
  
  const dailySalary = await DailySalary.findById(req.params.id);
  
  if (!dailySalary) {
    res.status(404);
    throw new Error('Daily salary record not found');
  }
  
  dailySalary.status = status;
  dailySalary.updatedBy = req.user.id;
  await dailySalary.save();
  
  res.status(200).json({
    success: true,
    message: `Salary status updated to ${status}`,
    data: dailySalary
  });
});

// @desc    Get daily salary summary (Admin only)
// @route   GET /api/daily-salary/summary
// @access  Private/Admin
exports.getDailySalarySummary = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;
  
  const query = {};
  
  if (startDate && endDate) {
    query.date = { $gte: startDate, $lte: endDate };
  }
  
  const summary = await DailySalary.aggregate([
    { $match: query },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        totalAmount: { $sum: '$totalEarned' }
      }
    }
  ]);
  
  const totalSummary = await DailySalary.aggregate([
    { $match: query },
    {
      $group: {
        _id: null,
        totalRecords: { $sum: 1 },
        totalEarned: { $sum: '$totalEarned' },
        totalWorkHours: { $sum: '$workHours' },
        totalOvertimeHours: { $sum: '$overtimeHours' },
        totalOvertimePay: { $sum: '$overtimePay' }
      }
    }
  ]);
  
  res.status(200).json({
    success: true,
    data: {
      byStatus: summary,
      overall: totalSummary.length > 0 ? totalSummary[0] : {
        totalRecords: 0,
        totalEarned: 0,
        totalWorkHours: 0,
        totalOvertimeHours: 0,
        totalOvertimePay: 0
      }
    }
  });
});

module.exports = exports;
