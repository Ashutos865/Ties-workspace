import mongoose from 'mongoose';

const BookingSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      required: true,
    },
    // We will create Room and Desk models later. For now, this is a placeholder.
    resourceId: {
      type: String,
      required: true,
    },
    resourceType: {
      type: String,
      enum: ['ROOM', 'DESK'],
      required: true,
    },
    startTime: {
      type: Date,
      required: true,
    },
    endTime: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED'],
      default: 'PENDING',
    },
    purpose: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// This index helps quickly find overlapping bookings for a specific resource
BookingSchema.index({ resourceId: 1, startTime: 1, endTime: 1 });

export default mongoose.model('Booking', BookingSchema);
