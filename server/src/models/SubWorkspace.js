// server/src/models/SubWorkspace.js

import mongoose from 'mongoose';

const subWorkspaceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Sub-workspace name is required.'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters.'],
    },
    // A reference back to the parent workspace it belongs to
    parentWorkspace: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Workspace',
      required: true,
    },
    // Members of this specific sub-workspace
    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
  },
  {
    timestamps: true,
  }
);

const SubWorkspace = mongoose.model('SubWorkspace', subWorkspaceSchema);

export default SubWorkspace;
