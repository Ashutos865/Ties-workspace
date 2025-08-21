// server/src/models/Leave.js

import mongoose from 'mongoose';

const LeaveSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User', // Correctly references the User model
      required: [true, 'Employee reference is required.'],
    },
    leaveType: {
      type: String,
      enum: ['Vacation', 'Sick Leave', 'Personal', 'Unpaid'],
      required: [true, 'Please specify the type of leave.'],
    },
    startDate: {
      type: Date,
      required: [true, 'Please provide a start date.'],
    },
    endDate: {
      type: Date,
      required: [true, 'Please provide an end date.'],
    },
    reason: {
      type: String,
      trim: true,
      required: [true, 'A reason for the leave is required.'],
    },
    reportingTo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User', // Correctly references the User model
        required: [true, 'Please specify who you are reporting to.'],
    },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected'],
      default: 'Pending',
    },
  },
  {
    timestamps: true,
  }
);

LeaveSchema.pre('save', function (next) {
  if (this.endDate < this.startDate) {
    next(new Error('End date cannot be before the start date.'));
  } else {
    next();
  }
});

const Leave = mongoose.model('Leave', LeaveSchema);

// --- THE DEFINITIVE FIX ---
// This ensures the model is exported correctly for ES Modules.
export default Leave;
