// server/src/models/Employee.js

import mongoose from 'mongoose';

const EmployeeSchema = new mongoose.Schema(
  {
    // Link to the User model
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      trim: true,
    },
    jobTitle: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
    },
    teams: [{
      type: String,
      trim: true,
    }],
    joinDate: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ['ACTIVE', 'INACTIVE', 'ON_LEAVE', 'TERMINATED'],
      default: 'ACTIVE',
    },

    // --- THIS IS THE NEW FIELD ---
    // A list of all workspaces this employee is a member of.
    workspaces: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Workspace'
    }],

    // --- Employee Details ---
    photo: {
      type: String,
      default: '/uploads/default-avatar.png',
    },
    dateOfBirth: {
      type: Date,
    },
    personalContact: {
      type: String,
      trim: true,
    },
    address: {
      street: { type: String, trim: true },
      city: { type: String, trim: true },
      state: { type: String, trim: true },
      zipCode: { type: String, trim: true },
      country: { type: String, trim: true },
    },
    promotionHistory: [
      {
        date: { type: Date, default: Date.now },
        oldJobTitle: { type: String },
        newJobTitle: { type: String },
        reason: { type: String, trim: true },
      },
    ],
    ratings: [
      {
        date: { type: Date, default: Date.now },
        score: { type: Number, min: 1, max: 5 },
        reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        comments: { type: String, trim: true },
      },
    ],
    feedback: [
      {
        date: { type: Date, default: Date.now },
        givenBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        type: { type: String, enum: ['Positive', 'Constructive', 'General'] },
        comment: { type: String, required: true, trim: true },
      },
    ],
    workProgressNotes: {
        type: String,
        trim: true,
        default: '',
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model('Employee', EmployeeSchema);
