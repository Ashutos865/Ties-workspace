// server/src/models/Task.js

import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please add a task title'],
      trim: true,
      maxlength: [100, 'Title cannot be more than 100 characters'],
    },
    description: {
      type: String,
      required: false,
    },
    status: {
      type: String,
      required: true,
      enum: ['To Do', 'In Progress', 'In Review', 'Done'],
      default: 'To Do',
    },
    priority: {
      type: String,
      required: true,
      enum: ['Low', 'Medium', 'High', 'Urgent'],
      default: 'Medium',
    },
    dueDate: {
      type: Date,
    },
    
    // --- THIS IS THE FIX ---
    // The 'assignee' field now correctly references the 'Employee' model.
    assignee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee', // Corrected from 'User' to 'Employee'
      required: false, 
    },
    
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    
    // Workspace-related fields
    assignedToWorkspace: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Workspace',
      required: false,
    },
    assignedToSubWorkspace: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SubWorkspace',
      required: false,
    },

    // Deprecated field
    team: {
      type: String,
      trim: true,
      required: false,
    },
  },
  {
    timestamps: true,
  }
);

taskSchema.pre('validate', function(next) {
  if (!this.assignee && !this.assignedToWorkspace && !this.assignedToSubWorkspace) {
    next(new Error('A task must be assigned to an individual, a workspace, or a sub-workspace.'));
  } else {
    next();
  }
});

const Task = mongoose.model('Task', taskSchema);

export default Task;
