import mongoose from 'mongoose';

/**
 * Mongoose Schema for Leave Requests
 *
 * This schema defines the structure for documents that store leave requests
 * made by employees. It links to the User model to identify the employee.
 */
const LeaveSchema = new mongoose.Schema(
  {
    // Reference to the employee who submitted the request.
    // This connects each leave request to a specific user in the 'User' collection.
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User', // This should match the model name you use for users
      required: [true, 'Employee reference is required.'],
    },

    // The type of leave being requested.
    // We use an enum to restrict the value to a predefined set of options.
    leaveType: {
      type: String,
      enum: ['Vacation', 'Sick Leave', 'Personal', 'Unpaid'],
      required: [true, 'Please specify the type of leave.'],
    },

    // The start and end dates for the leave period.
    startDate: {
      type: Date,
      required: [true, 'Please provide a start date.'],
    },
    endDate: {
      type: Date,
      required: [true, 'Please provide an end date.'],
    },

    // A brief explanation for the leave request provided by the employee.
    reason: {
      type: String,
      trim: true,
      required: [true, 'A reason for the leave is required.'],
    },

    // The current status of the leave request.
    // It defaults to 'Pending' when a new request is created.
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected'],
      default: 'Pending',
    },
  },
  {
    // Automatically adds `createdAt` and `updatedAt` fields to the document.
    timestamps: true,
  }
);

// Before saving, ensure the end date is not before the start date.
LeaveSchema.pre('save', function (next) {
  if (this.endDate < this.startDate) {
    next(new Error('End date cannot be before the start date.'));
  } else {
    next();
  }
});

const Leave = mongoose.model('Leave', LeaveSchema);

export default Leave;
