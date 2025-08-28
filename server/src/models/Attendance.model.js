import mongoose from 'mongoose';
const { Schema } = mongoose;

const attendanceSchema = new Schema(
  {
    employee: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    checkInTime: {
      type: Date,
      required: true,
    },
    checkOutTime: {
      type: Date,
    },
    status: {
      type: String,
      enum: ['Present', 'Absent', 'On Leave'],
      default: 'Present',
    },
    notes: {
      type: String,
      trim: true,
    },
    date: {
        type: Date,
        required: true,
    }
  },
  {
    timestamps: true,
  }
);

attendanceSchema.index({ employee: 1, date: 1 }, { unique: true });

const Attendance = mongoose.model('Attendance', attendanceSchema);

export default Attendance; // Changed from module.exports
