const mongoose = require('mongoose');

const dailySalarySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  attendanceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Attendance',
    required: true
  },
  date: {
    type: String,
    required: true
  },
  workHours: {
    type: Number,
    required: true
  },
  hourlyRate: {
    type: Number,
    required: true
  },
  baseDailySalary: {
    type: Number,
    required: true
  },
  overtimeHours: {
    type: Number,
    default: 0
  },
  overtimePay: {
    type: Number,
    default: 0
  },
  totalEarned: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['PENDING', 'APPROVED', 'PAID'],
    default: 'PENDING'
  },
  notes: String,
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

// Index for faster queries
dailySalarySchema.index({ userId: 1, date: 1 });
dailySalarySchema.index({ status: 1 });

// Static method to calculate daily salary
dailySalarySchema.statics.calculateDailySalary = function(annualSalary, workHours) {
  const monthlySalary = annualSalary / 12;
  const dailyRate = monthlySalary / 22; // Assuming 22 working days per month
  const hourlyRate = dailyRate / 8; // Assuming 8 hours per day
  
  let baseDailySalary = 0;
  let overtimeHours = 0;
  let overtimePay = 0;
  
  if (workHours <= 8) {
    // Regular hours
    baseDailySalary = hourlyRate * workHours;
  } else {
    // Regular hours + overtime
    baseDailySalary = dailyRate;
    overtimeHours = workHours - 8;
    overtimePay = overtimeHours * hourlyRate * 1.5; // 1.5x for overtime
  }
  
  const totalEarned = baseDailySalary + overtimePay;
  
  return {
    hourlyRate,
    baseDailySalary,
    overtimeHours,
    overtimePay,
    totalEarned
  };
};

module.exports = mongoose.model('DailySalary', dailySalarySchema);
