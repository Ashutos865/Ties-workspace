// server/src/models/Workspace.js

import mongoose from 'mongoose';

const workspaceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Workspace name is required.'],
      trim: true,
      maxlength: [100, 'Workspace name cannot exceed 100 characters.'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters.'],
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    managers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    
    // --- THIS IS THE FIX (Part 1) ---
    // A list of all sub-workspaces, now correctly referencing the 'Workspace' model itself.
    subWorkspaces: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Workspace', // Corrected from 'SubWorkspace'
      },
    ],

    // --- THIS IS THE FIX (Part 2) ---
    // A new field to link a sub-workspace back to its parent.
    // This will be null if it's a top-level workspace.
    parentWorkspace: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Workspace',
      default: null, // Top-level workspaces have no parent
    },
  },
  {
    timestamps: true,
  }
);

const Workspace = mongoose.model('Workspace', workspaceSchema);

export default Workspace;
