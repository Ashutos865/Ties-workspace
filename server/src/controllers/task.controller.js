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

    if (loggedInUser.role === 'EMPLOYEE' || loggedInUser.role === 'MANAGER') {
        const employeeProfile = await Employee.findOne({ user: loggedInUser._id });
        if (!employeeProfile) {
            return res.status(200).json([]);
        }

        const userWorkspaces = await Workspace.find({ members: employeeProfile._id });
        const workspaceIds = userWorkspaces.map(ws => ws._id);

        query = {
            $or: [
                { assignee: employeeProfile._id },
                {
                    assignedToWorkspace: { $in: workspaceIds },
                    assignee: { $exists: false }
                }
            ]
        };
    }

    const tasks = await Task.find(query)
        .populate('assignee', 'fullName photo')
        .populate('createdBy', 'fullName photo')
        .populate('assignedToWorkspace', 'name')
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
    
    // In your original code, this was req.user.id, which could cause bugs.
    // Standardizing to req.user._id is safer.
    if (!workspace.members.map(m => m.toString()).includes(req.user._id.toString())) {
        res.status(403);
        throw new Error('User not authorized to view tasks in this workspace.');
    }

    const tasks = await Task.find({ assignedToWorkspace: workspaceId })
        .populate('assignee', 'fullName photo')
        .populate('createdBy', 'fullName photo')
        .sort({ createdAt: -1 });

    res.status(200).json(tasks);
});

// @desc    Get a single task by its ID
const getTaskById = asyncHandler(async (req, res) => {
    const task = await Task.findById(req.params.id)
        .populate('assignee', 'fullName photo')
        .populate('createdBy', 'fullName photo');

    if (task) {
        res.json(task);
    } else {
        res.status(404);
        throw new Error('Task not found');
    }
});

// --- NEWLY IMPLEMENTED ---
// @desc    Update an existing task
const updateTask = asyncHandler(async (req, res) => {
    const task = await Task.findById(req.params.id);

    if (!task) {
        res.status(404);
        throw new Error('Task not found');
    }

    // Authorization check: allow update if user created the task or is an admin.
    // You can add 'MANAGER' to this logic if needed.
    const isCreator = task.createdBy.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'ADMIN';

    if (!isCreator && !isAdmin) {
        res.status(401);
        throw new Error('User not authorized to update this task');
    }

    const updatedTask = await Task.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true
    }).populate('assignee', 'fullName photo').populate('createdBy', 'fullName photo');

    res.status(200).json(updatedTask);
});

// --- NEWLY IMPLEMENTED ---
// @desc    Delete a task
const deleteTask = asyncHandler(async (req, res) => {
    const task = await Task.findById(req.params.id);

    if (!task) {
        res.status(404);
        throw new Error('Task not found');
    }

    // Authorization check
    const isCreator = task.createdBy.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'ADMIN';

    if (!isCreator && !isAdmin) {
        res.status(401);
        throw new Error('User not authorized to delete this task');
    }

    await task.deleteOne();
    res.status(200).json({ message: 'Task removed successfully' });
});


// (The other functions can be kept or removed if not used elsewhere)
const updateTaskStatus = asyncHandler(async (req, res) => { /* ... */ });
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
