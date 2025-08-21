import mongoose from 'mongoose';

const candidateSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required.'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required.'],
      trim: true,
      lowercase: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        'Please fill a valid email address',
      ],
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required.'],
    },
    // We will store the path to the uploaded resume file
    resume: {
      type: String,
      required: true,
    },
    // A simple text field for a cover letter or additional notes
    coverLetter: {
      type: String,
    },
    // Links this candidate to the specific job they applied for
    job: {
      type: mongoose.Schema.ObjectId,
      ref: 'Job',
      required: true,
    },
    // This field will track the candidate's progress in the hiring pipeline
    stage: {
      type: String,
      enum: ['Applied', 'Screening', 'Interview', 'Offer', 'Hired', 'Rejected'],
      default: 'Applied',
    },
    // For internal notes by the recruitment team
    notes: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

const Candidate = mongoose.model('Candidate', candidateSchema);

export default Candidate;
