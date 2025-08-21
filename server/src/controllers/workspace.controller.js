// server/src/controllers/workspace.controller.js

import asyncHandler from 'express-async-handler';
import Workspace from '../models/Workspace.js';
import User from '../models/User.js';
import Employee from '../models/Employee.js';

// @desc    Create a new workspace
export const createWorkspace = asyncHandler(async (req, res) => {
  const { name, description } = req.body;
  const ownerId = req.user.id;

  if (!name) {
    res.status(400);
    throw new Error('Workspace name is required.');
  }

  const workspaceExists = await Workspace.findOne({ name, parentWorkspace: null });
  if (workspaceExists) {
    res.status(400);
    throw new Error('A workspace with this name already exists.');
  }

  const workspace = await Workspace.create({
    name,
    description,
    owner: ownerId,
    managers: [ownerId],
    members: [ownerId],
  });
  
  const employee = await Employee.findOne({ user: ownerId });
  if (employee) {
      employee.workspaces.push(workspace._id);
      await employee.save();
  }

  if (workspace) {
    const populatedWorkspace = await Workspace.findById(workspace._id)
      .populate('owner', 'fullName email')
      .populate('managers', 'fullName email')
      .populate('members', 'fullName email');

    res.status(201).json({
      success: true,
      message: 'Workspace created successfully.',
      data: populatedWorkspace,
    });
  } else {
    res.status(400);
    throw new Error('Invalid workspace data.');
  }
});

// @desc    Get all workspaces (top-level only)
export const getAllWorkspaces = asyncHandler(async (req, res) => {
  const workspaces = await Workspace.find({ parentWorkspace: null }) 
    .populate('owner', 'fullName email')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: workspaces.length,
    data: workspaces,
  });
});

// @desc    Get a single workspace by ID
export const getWorkspaceById = asyncHandler(async (req, res) => {
  const workspace = await Workspace.findById(req.params.id)
    .populate('owner', 'fullName email profilePicture')
    .populate('managers', 'fullName email profilePicture')
    .populate('members', 'fullName email profilePicture')
    .populate({
      path: 'subWorkspaces',
      select: 'name members'
    });

  if (!workspace) {
    res.status(404);
    throw new Error('Workspace not found.');
  }

  res.status(200).json({
    success: true,
    data: workspace,
  });
});

// @desc    Create a new sub-workspace
export const createSubWorkspace = asyncHandler(async (req, res) => {
    const { name, description } = req.body;
    const { workspaceId } = req.params;
    const creatorId = req.user.id;

    if (!name) {
        res.status(400).json({ message: 'Sub-workspace name is required.' });
        return;
    }

    const parentWorkspace = await Workspace.findById(workspaceId);
    if (!parentWorkspace) {
        res.status(404).json({ message: 'Parent workspace not found.' });
        return;
    }

    if (!parentWorkspace.managers.map(m => m.toString()).includes(creatorId)) {
        res.status(403).json({ message: 'User is not authorized to create a sub-workspace here.' });
        return;
    }
    
    const newManagers = [...new Set([creatorId, ...parentWorkspace.managers.map(m => m.toString())])];
    const newMembers = [...new Set([creatorId, ...parentWorkspace.members.map(m => m.toString())])];

    const subWorkspace = await Workspace.create({
        name,
        description,
        owner: creatorId,
        managers: newManagers,
        members: newMembers,
        parentWorkspace: parentWorkspace._id,
    });

    parentWorkspace.subWorkspaces.push(subWorkspace._id);
    await parentWorkspace.save();
    
    for (const memberId of newMembers) {
        const employee = await Employee.findOne({ user: memberId });
        if (employee) {
            employee.workspaces.push(subWorkspace._id);
            await employee.save();
        }
    }

    const populatedSubWorkspace = await Workspace.findById(subWorkspace._id).populate('owner', 'fullName');
    
    res.status(201).json({
        success: true,
        message: 'Sub-workspace created successfully.',
        data: populatedSubWorkspace,
    });
});

// --- THIS FUNCTION IS MODIFIED ---
// @desc    Add a member to a workspace
export const addMemberToWorkspace = asyncHandler(async (req, res) => {
  // We now accept 'makeManager' from the request body
  const { userId, makeManager } = req.body;
  const workspace = await Workspace.findById(req.params.workspaceId);

  if (!workspace) {
    res.status(404).json({ message: 'Workspace not found.' });
    return;
  }

  if (!workspace.managers.map(m => m.toString()).includes(req.user.id)) {
    res.status(403).json({ message: 'User is not authorized to add members to this workspace.' });
    return;
  }
  
  const userToAdd = await User.findById(userId);
  if (!userToAdd) {
    res.status(404).json({ message: 'User to add not found.' });
    return;
  }

  if (workspace.members.map(m => m.toString()).includes(userId)) {
    res.status(400).json({ message: 'User is already a member of this workspace.' });
    return;
  }

  // Add member to workspace and workspace to employee profile
  workspace.members.push(userId);
  
  // If the 'makeManager' flag is true, also add them to the managers array
  if (makeManager === true) {
      workspace.managers.addToSet(userId);
  }

  await workspace.save();

  const employee = await Employee.findOne({ user: userId });
  if (employee) {
      employee.workspaces.push(workspace._id);
      await employee.save();
  }

  const updatedWorkspace = await Workspace.findById(req.params.workspaceId)
    .populate('members', 'fullName email profilePicture');

  res.status(200).json({
    success: true,
    message: 'Member added successfully.',
    data: updatedWorkspace.members,
  });
});

// --- THIS IS A NEW FUNCTION ---
// @desc    Promote or demote a member within a workspace
export const updateMemberRole = asyncHandler(async (req, res) => {
    const { workspaceId, memberId } = req.params;
    const { action } = req.body; // Expects 'promote' or 'demote'

    const workspace = await Workspace.findById(workspaceId);

    if (!workspace) {
        res.status(404).json({ message: 'Workspace not found.' });
        return;
    }
    
    // Authorization: Only a manager of the workspace can change roles
    if (!workspace.managers.map(m => m.toString()).includes(req.user.id)) {
        res.status(403).json({ message: 'You are not authorized to change member roles in this workspace.' });
        return;
    }

    // Business rule: The owner's role cannot be changed
    if (workspace.owner.toString() === memberId) {
        res.status(400).json({ message: 'The workspace owner\'s role cannot be changed.' });
        return;
    }

    if (action === 'promote') {
        workspace.managers.addToSet(memberId);
    } else if (action === 'demote') {
        workspace.managers.pull(memberId);
    } else {
        res.status(400).json({ message: 'Invalid action specified. Use "promote" or "demote".' });
        return;
    }

    await workspace.save();
    
    const fullyPopulatedWorkspace = await Workspace.findById(workspaceId)
        .populate('owner', 'fullName email profilePicture')
        .populate('managers', 'fullName email profilePicture')
        .populate('members', 'fullName email profilePicture');
    
    res.status(200).json({
        success: true,
        message: `User role updated to ${action === 'promote' ? 'Manager' : 'Member'}.`,
        data: fullyPopulatedWorkspace
    });
});


// @desc    Remove a member from a workspace
export const removeMemberFromWorkspace = asyncHandler(async (req, res) => {
  const { workspaceId, memberId } = req.params;
  const workspace = await Workspace.findById(workspaceId);

  if (!workspace) {
    res.status(404).json({ message: 'Workspace not found.' });
    return;
  }

  if (!workspace.managers.map(m => m.toString()).includes(req.user.id)) {
    res.status(403).json({ message: 'User is not authorized to remove members from this workspace.' });
    return;
  }
  
  if (workspace.owner.toString() === memberId) {
    res.status(400).json({ message: 'The workspace owner cannot be removed.' });
    return;
  }

  if (!workspace.members.map(m => m.toString()).includes(memberId)) {
    res.status(400).json({ message: 'This user is not a member of the workspace.' });
    return;
  }

  // Remove member from workspace and workspace from employee profile
  workspace.members.pull(memberId);
  workspace.managers.pull(memberId);
  await workspace.save();
  
  const employee = await Employee.findOne({ user: memberId });
  if (employee) {
      employee.workspaces.pull(workspace._id);
      await employee.save();
  }

  const updatedWorkspace = await Workspace.findById(workspaceId)
    .populate('members', 'fullName email profilePicture');

  res.status(200).json({
    success: true,
    message: 'Member removed successfully.',
    data: updatedWorkspace.members,
  });
});
