const Attendance = require('../models/Attendance');
const User = require('../models/User');
const DailySalary = require('../models/DailySalary');
const asyncHandler = require('../middleware/asyncHandler');

// @desc    Get all attendance records (Admin only)
// @route   GET /api/attendance
// @access  Private/Admin
exports.getAllAttendance = asyncHandler(async (req, res) => {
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
    Attendance.find(query)
      .populate('userId', 'name email role')
      .sort({ date: -1, clockIn: -1 })
      .skip(skip)
      .limit(parseInt(limit)),
    Attendance.countDocuments(query)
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

// @desc    Get my attendance records
// @route   GET /api/attendance/my
// @access  Private
exports.getMyAttendance = asyncHandler(async (req, res) => {
  const { startDate, endDate, page = 1, limit = 50 } = req.query;
  
  const query = { userId: req.user.id };
  
  // Filter by date range
  if (startDate && endDate) {
    query.date = { $gte: startDate, $lte: endDate };
  } else if (startDate) {
    query.date = { $gte: startDate };
  } else if (endDate) {
    query.date = { $lte: endDate };
  }
  
  const skip = (parseInt(page) - 1) * parseInt(limit);
  
  const [records, total] = await Promise.all([
    Attendance.find(query)
      .sort({ date: -1, clockIn: -1 })
      .skip(skip)
      .limit(parseInt(limit)),
    Attendance.countDocuments(query)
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

// @desc    Get specific employee's attendance (Admin only)
// @route   GET /api/attendance/employee/:userId
// @access  Private/Admin
exports.getEmployeeAttendance = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const { startDate, endDate, page = 1, limit = 50 } = req.query;
  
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
  
  const skip = (parseInt(page) - 1) * parseInt(limit);
  
  const [records, total] = await Promise.all([
    Attendance.find(query)
      .sort({ date: -1, clockIn: -1 })
      .skip(skip)
      .limit(parseInt(limit)),
    Attendance.countDocuments(query)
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
      email: user.email
    }
  });
});

// @desc    Clock in
// @route   POST /api/attendance/clock-in
// @access  Private
exports.clockIn = asyncHandler(async (req, res) => {
  const today = new Date().toISOString().split('T')[0];
  
  // Check if already clocked in today
  const existingRecord = await Attendance.findOne({
    userId: req.user.id,
    date: today
  });
  
  if (existingRecord) {
    res.status(400);
    throw new Error('You have already clocked in today');
  }
  
  const attendance = await Attendance.create({
    userId: req.user.id,
    date: today,
    clockIn: new Date(),
    status: 'PRESENT',
    createdBy: req.user.id
  });
  
  res.status(201).json({
    success: true,
    message: 'Clocked in successfully',
    data: attendance
  });
});

// @desc    Clock out
// @route   PUT /api/attendance/clock-out/:id
// @access  Private
exports.clockOut = asyncHandler(async (req, res) => {
  const attendance = await Attendance.findById(req.params.id);
  
  if (!attendance) {
    res.status(404);
    throw new Error('Attendance record not found');
  }
  
  // Verify ownership (users can only clock out their own records)
  if (attendance.userId.toString() !== req.user.id && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to update this record');
  }
  
  if (attendance.clockOut) {
    res.status(400);
    throw new Error('Already clocked out');
  }
  
  attendance.clockOut = new Date();
  attendance.updatedBy = req.user.id;
  await attendance.save();
  
  // Reload attendance to get calculated workHours from pre-save hook
  await attendance.populate('userId');
  const updatedAttendance = await Attendance.findById(attendance._id);
  
  // Calculate and save daily salary
  try {
    // Get user details for salary calculation
    const user = await User.findById(updatedAttendance.userId);
    
    if (user && user.salary && updatedAttendance.workHours) {
      // Check if daily salary already exists
      const existingSalary = await DailySalary.findOne({
        userId: updatedAttendance.userId,
        date: updatedAttendance.date
      });
      
      if (!existingSalary) {
        // Calculate salary breakdown
        const salaryBreakdown = DailySalary.calculateDailySalary(
          user.salary,
          updatedAttendance.workHours
        );
        
        // Create daily salary record
        const dailySalary = await DailySalary.create({
          userId: updatedAttendance.userId,
          attendanceId: updatedAttendance._id,
          date: updatedAttendance.date,
          workHours: updatedAttendance.workHours,
          hourlyRate: salaryBreakdown.hourlyRate,
          baseDailySalary: salaryBreakdown.baseDailySalary,
          overtimeHours: salaryBreakdown.overtimeHours,
          overtimePay: salaryBreakdown.overtimePay,
          totalEarned: salaryBreakdown.totalEarned,
          status: 'PENDING',
          createdBy: req.user.id
        });
        
        res.status(200).json({
          success: true,
          message: 'Clocked out successfully. Daily salary calculated!',
          data: {
            attendance: updatedAttendance,
            dailySalary
          }
        });
        return;
      }
    }
  } catch (salaryError) {
    console.error('Error calculating daily salary:', salaryError);
    // Continue even if salary calculation fails
  }
  
  res.status(200).json({
    success: true,
    message: 'Clocked out successfully',
    data: updatedAttendance
  });
});

// @desc    Get today's attendance record
// @route   GET /api/attendance/today
// @access  Private
exports.getTodayRecord = asyncHandler(async (req, res) => {
  const today = new Date().toISOString().split('T')[0];
  
  const record = await Attendance.findOne({
    userId: req.user.id,
    date: today
  });
  
  res.status(200).json({
    success: true,
    data: record
  });
});

// @desc    Create attendance record (Admin only - manual entry)
// @route   POST /api/attendance
// @access  Private/Admin
exports.createAttendance = asyncHandler(async (req, res) => {
  const { userId, date, clockIn, clockOut, status, notes } = req.body;
  
  // Validate required fields
  if (!userId || !date || !clockIn) {
    res.status(400);
    throw new Error('Please provide userId, date, and clockIn time');
  }
  
  // Verify user exists
  const user = await User.findById(userId);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  
  // Check if record already exists for this date
  const existingRecord = await Attendance.findOne({ userId, date });
  if (existingRecord) {
    res.status(400);
    throw new Error('Attendance record already exists for this date');
  }
  
  const attendance = await Attendance.create({
    userId,
    date,
    clockIn: new Date(clockIn),
    clockOut: clockOut ? new Date(clockOut) : null,
    status: status || 'PRESENT',
    notes,
    isManualEntry: true,
    createdBy: req.user.id
  });
  
  res.status(201).json({
    success: true,
    message: 'Attendance record created successfully',
    data: attendance
  });
});

// @desc    Update attendance record (Admin only)
// @route   PUT /api/attendance/:id
// @access  Private/Admin
exports.updateAttendance = asyncHandler(async (req, res) => {
  const { clockIn, clockOut, status, notes } = req.body;
  
  const attendance = await Attendance.findById(req.params.id);
  
  if (!attendance) {
    res.status(404);
    throw new Error('Attendance record not found');
  }
  
  // Update fields
  if (clockIn) attendance.clockIn = new Date(clockIn);
  if (clockOut !== undefined) attendance.clockOut = clockOut ? new Date(clockOut) : null;
  if (status) attendance.status = status;
  if (notes !== undefined) attendance.notes = notes;
  attendance.updatedBy = req.user.id;
  
  await attendance.save();
  
  res.status(200).json({
    success: true,
    message: 'Attendance record updated successfully',
    data: attendance
  });
});

// @desc    Delete attendance record (Admin only)
// @route   DELETE /api/attendance/:id
// @access  Private/Admin
exports.deleteAttendance = asyncHandler(async (req, res) => {
  const attendance = await Attendance.findById(req.params.id);
  
  if (!attendance) {
    res.status(404);
    throw new Error('Attendance record not found');
  }
  
  await attendance.deleteOne();
  
  res.status(200).json({
    success: true,
    message: 'Attendance record deleted successfully'
  });
});

// @desc    Get attendance statistics
// @route   GET /api/attendance/stats
// @access  Private/Admin
exports.getAttendanceStats = asyncHandler(async (req, res) => {
  const { userId, startDate, endDate } = req.query;
  
  if (!userId) {
    res.status(400);
    throw new Error('Please provide userId');
  }
  
  // Verify user exists
  const user = await User.findById(userId);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  
  const stats = await Attendance.getStats(userId, startDate, endDate);
  
  res.status(200).json({
    success: true,
    data: {
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      },
      period: {
        startDate: startDate || 'All time',
        endDate: endDate || 'Present'
      },
      stats
    }
  });
});

// @desc    Get attendance summary for all employees (Admin only)
// @route   GET /api/attendance/summary
// @access  Private/Admin
exports.getAttendanceSummary = asyncHandler(async (req, res) => {
  const { date } = req.query;
  const targetDate = date || new Date().toISOString().split('T')[0];
  
  const records = await Attendance.find({ date: targetDate })
    .populate('userId', 'name email role');
  
  const allUsers = await User.find({ role: { $ne: 'admin' } }).select('name email role');
  
  const summary = {
    date: targetDate,
    totalEmployees: allUsers.length,
    present: records.filter(r => r.status === 'PRESENT').length,
    absent: allUsers.length - records.length,
    halfDay: records.filter(r => r.status === 'HALF_DAY').length,
    late: records.filter(r => r.status === 'LATE').length,
    onLeave: records.filter(r => r.status === 'ON_LEAVE').length,
    records: records
  };
  
  res.status(200).json({
    success: true,
    data: summary
  });
});
