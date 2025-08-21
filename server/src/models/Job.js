import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Job title is required.'],
      trim: true,
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
    },
    department: {
      type: String,
      required: [true, 'Department is required.'],
    },
    location: {
      type: String,
      required: [true, 'Location is required.'],
    },
    jobType: {
      type: String,
      required: [true, 'Job type is required.'],
      enum: ['Full-time', 'Part-time', 'Internship', 'Contract'],
    },
    reportingTo: {
      type: String,
    },
    description: {
      type: String,
      required: [true, 'A detailed job description is required.'],
    },
    benefits: {
      type: String,
    },
    status: {
      type: String,
      required: true,
      enum: ['Open', 'Closed', 'Archived'],
      default: 'Open',
    },
    createdBy: {
      type: mongoose.Schema.ObjectId,
      ref: 'User', // --- THIS IS THE FIX ---
      required: true,
    },
    // This will hold a list of all candidates who have applied for this job.
    applicants: [
      {
        type: mongoose.Schema.ObjectId,
        ref: 'Candidate',
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Middleware to automatically generate a URL-friendly slug from the title
jobSchema.pre('save', function (next) {
  if (this.isModified('title')) {
    this.slug = `${this.title.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '')}-${Date.now()}`;
  }
  next();
});

const Job = mongoose.model('Job', jobSchema);

export default Job;
