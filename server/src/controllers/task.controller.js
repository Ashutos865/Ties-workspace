// server/src/controllers/task.controller.js

import Task from '../models/Task.js';
import Employee from '../models/Employee.js';
import Workspace from '../models/Workspace.js';
import asyncHandler from 'express-async-handler';

// @desc    Create a new task
const createTask = asyncHandler(async (req, res) => {
    const { title, description, status, priority, dueDate, assignee, team, assignedToWorkspace, assignedToSubWorkspace } = req.body;
    if (!title) {
        res.status(400).json({ message: 'Task title is required.' });
        return;
    }
    const taskData = {
        title, description, status, priority, dueDate, assignee, team,
        assignedToWorkspace, 
        assignedToSubWorkspace,
        createdBy: req.user._id,
    };
    const task = await Task.create(taskData);
    const populatedTask = await Task.findById(task._id)
        .populate('assignee', 'fullName photo')
        .populate('createdBy', 'fullName photo');
    
    res.status(201).json(populatedTask);
});

// @desc    Get all tasks relevant to the logged-in user (UNIFIED VIEW)
const getAllTasks = asyncHandler(async (req, res) => {
    const loggedInUser = req.user;
    let query = {};

    // --- THIS IS THE FIX ---
    // If the user is an employee, we now build a more complex query.
    if (loggedInUser.role === 'EMPLOYEE') {
        const employeeProfile = await Employee.findOne({ user: loggedInUser._id });
        if (!employeeProfile) {
            return res.status(200).json([]);
        }

        // Find all workspaces the employee is a member of.
        const userWorkspaces = await Workspace.find({ members: employeeProfile._id });
        const workspaceIds = userWorkspaces.map(ws => ws._id);

        // The query now fetches tasks that meet ANY of these conditions:
        // 1. The task is directly assigned to the employee.
        // 2. The task is assigned to a workspace they are in, AND has no specific assignee.
        query = {
            $or: [
                { assignee: employeeProfile._id },
                { 
                    assignedToWorkspace: { $in: workspaceIds },
                    assignee: { $exists: false } // Only get tasks not assigned to a specific person
                }
            ]
        };
    }
    // For Admins/Managers, the query remains empty {}, so they see all tasks.

    const tasks = await Task.find(query)
        .populate('assignee', 'fullName photo')
        .populate('createdBy', 'fullName photo')
        .populate('assignedToWorkspace', 'name') // Also populate workspace name for context
        .sort({ createdAt: -1 });
        
    res.status(200).json(tasks);
});

// @desc    Get all tasks for a specific workspace
const getTasksByWorkspace = asyncHandler(async (req, res) => {
    const { workspaceId } = req.params;
    const workspace = await Workspace.findById(workspaceId);
    if (!workspace) {
        res.status(404);
        throw new Error('Workspace not found.');
    }
    // Security check: only members can view tasks
    if (!workspace.members.map(m => m.toString()).includes(req.user.id)) {
        res.status(403);
        throw new Error('User not authorized to view tasks in this workspace.');
    }

    const tasks = await Task.find({ assignedToWorkspace: workspaceId })
        .populate('assignee', 'fullName photo')
        .populate('createdBy', 'fullName photo')
        .sort({ createdAt: -1 });

    res.status(200).json(tasks);
});


// Other controller functions (getTaskById, updateTask, etc.) remain the same...
const getTaskById = asyncHandler(async (req, res) => { /* ... */ });
const updateTask = asyncHandler(async (req, res) => { /* ... */ });
const updateTaskStatus = asyncHandler(async (req, res) => { /* ... */ });
const deleteTask = asyncHandler(async (req, res) => { /* ... */ });
const getTasksByEmployeeId = asyncHandler(async (req, res) => { /* ... */ });


export {
    createTask,
    getAllTasks,
    getTaskById,
    updateTask,
    deleteTask,
    updateTaskStatus,
    getTasksByEmployeeId,
    getTasksByWorkspace,
};
