const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
    index: true
  },
  date: {
    type: String, // Format: YYYY-MM-DD
    required: [true, 'Date is required'],
    index: true
  },
  clockIn: {
    type: Date,
    required: [true, 'Clock in time is required']
  },
  clockOut: {
    type: Date,
    default: null
  },
  status: {
    type: String,
    enum: ['PRESENT', 'ABSENT', 'HALF_DAY', 'LATE', 'ON_LEAVE'],
    default: 'PRESENT'
  },
  workHours: {
    type: Number, // in hours
    default: 0
  },
  overtime: {
    type: Number, // in hours
    default: 0
  },
  notes: {
    type: String,
    maxlength: [500, 'Notes cannot exceed 500 characters']
  },
  isManualEntry: {
    type: Boolean,
    default: false
  },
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

// Compound index for efficient queries
attendanceSchema.index({ userId: 1, date: 1 }, { unique: true });
attendanceSchema.index({ date: 1, status: 1 });

// Calculate work hours before saving
attendanceSchema.pre('save', function(next) {
  if (this.clockOut && this.clockIn) {
    const diffMs = new Date(this.clockOut) - new Date(this.clockIn);
    const diffHours = diffMs / (1000 * 60 * 60);
    this.workHours = Math.round(diffHours * 100) / 100; // Round to 2 decimal places
    
    // Calculate overtime (assuming 8 hours is standard)
    if (diffHours > 8) {
      this.overtime = Math.round((diffHours - 8) * 100) / 100;
    }
  }
  next();
});

// Virtual for formatted date
attendanceSchema.virtual('formattedDate').get(function() {
  return new Date(this.date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
});

// Virtual for formatted clock in time
attendanceSchema.virtual('formattedClockIn').get(function() {
  return new Date(this.clockIn).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit'
  });
});

// Virtual for formatted clock out time
attendanceSchema.virtual('formattedClockOut').get(function() {
  if (!this.clockOut) return null;
  return new Date(this.clockOut).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit'
  });
});

// Ensure virtuals are included in JSON
attendanceSchema.set('toJSON', { virtuals: true });
attendanceSchema.set('toObject', { virtuals: true });

// Static method to get attendance statistics
attendanceSchema.statics.getStats = async function(userId, startDate, endDate) {
  const query = { userId };
  
  if (startDate && endDate) {
    query.date = { $gte: startDate, $lte: endDate };
  }
  
  const records = await this.find(query);
  
  const stats = {
    totalDays: records.length,
    present: records.filter(r => r.status === 'PRESENT').length,
    absent: records.filter(r => r.status === 'ABSENT').length,
    halfDay: records.filter(r => r.status === 'HALF_DAY').length,
    late: records.filter(r => r.status === 'LATE').length,
    onLeave: records.filter(r => r.status === 'ON_LEAVE').length,
    totalWorkHours: records.reduce((sum, r) => sum + (r.workHours || 0), 0),
    totalOvertime: records.reduce((sum, r) => sum + (r.overtime || 0), 0),
    averageWorkHours: 0
  };
  
  if (stats.present > 0) {
    stats.averageWorkHours = Math.round((stats.totalWorkHours / stats.present) * 100) / 100;
  }
  
  return stats;
};

// Static method to check if user has clocked in today
attendanceSchema.statics.getTodayRecord = async function(userId) {
  const today = new Date().toISOString().split('T')[0];
  return await this.findOne({ userId, date: today });
};

const Attendance = mongoose.model('Attendance', attendanceSchema);

module.exports = Attendance;
