// server/src/controllers/employee.controller.js


import Employee from '../models/Employee.js';
import User from '../models/User.js';
import Task from '../models/Task.js';
import asyncHandler from 'express-async-handler';
import bcrypt from 'bcryptjs';


const getAllEmployees = asyncHandler(async (req, res) => {
    const employees = await Employee.find({})
        .populate('user', 'email fullName role')
        .populate('workspaces', 'name');
    res.status(200).json(employees);
});


const getEmployeeById = asyncHandler(async (req, res) => {
    const employee = await Employee.findById(req.params.id)
        .populate('user', 'email fullName role')
        .populate('feedback.givenBy', 'fullName')
        .populate('ratings.reviewedBy', 'fullName')
        .populate('workspaces', 'name');
    if (!employee) {
        res.status(404);
        throw new Error('Employee not found');
    }
    res.status(200).json(employee);
});


const getMyProfile = asyncHandler(async (req, res) => {
    const employee = await Employee.findOne({ user: req.user._id })
        .populate('user', 'email fullName role')
        .populate('feedback.givenBy', 'fullName')
        .populate('ratings.reviewedBy', 'fullName')
        .populate('workspaces', 'name');
    
    if (!employee) {
        return res.status(404).json({ 
            success: false, 
            message: 'Employee profile not found for the current user. Please contact an admin.' 
        });
    }


    res.status(200).json(employee);
});


const getMyWorkspaces = asyncHandler(async (req, res) => {
    const employee = await Employee.findOne({ user: req.user._id })
        .populate({
            path: 'workspaces',
            populate: [
                { path: 'owner', select: 'fullName' },
                { path: 'members', select: 'fullName' }
            ]
        });


    if (!employee) {
        return res.status(404).json({ message: 'Employee profile not found.' });
    }


    res.status(200).json(employee.workspaces);
});


const updateEmployeeProfile = asyncHandler(async (req, res) => {
    const { fullName, email, role, ...employeeData } = req.body;
    const employee = await Employee.findById(req.params.id);


    if (!employee) {
        res.status(404);
        throw new Error('Employee not found.');
    }


    Object.assign(employee, employeeData);
    await employee.save();


    const user = await User.findById(employee.user);
    if (user) {
        if (fullName) user.fullName = fullName;
        if (email) user.email = email;
        if (role) user.role = role;
        await user.save();
    } else {
        throw new Error('Associated user account not found.');
    }


    const updatedEmployee = await Employee.findById(req.params.id)
        .populate('user', 'email fullName role')
        .populate('workspaces', 'name');


    res.status(200).json(updatedEmployee);
});


const deleteEmployee = asyncHandler(async (req, res) => {
    const employee = await Employee.findById(req.params.id);
    if (!employee) {
        res.status(404);
        throw new Error('Employee not found.');
    }
    await User.findByIdAndDelete(employee.user);
    await employee.deleteOne();
    res.status(200).json({ message: 'Employee and user account deleted.' });
});


export const getManagersAndAdmins = asyncHandler(async (req, res) => {
  const managerUsers = await User.find({ role: { $in: ['ADMIN', 'MANAGER'] } }).select('_id');
  const managerUserIds = managerUsers.map(user => user._id);
  const managers = await Employee.find({ user: { $in: managerUserIds } }).select('_id fullName');
  res.status(200).json(managers);
});


// --- NEW FUNCTION TO GET ONLY ADMINS ---
/**
 * @desc    Get all users who are admins for "Reporting To" dropdowns.
 * @route   GET /api/employees/admins
 * @access  Private
 */
const getAdminsOnly = asyncHandler(async (req, res) => {
  const adminUsers = await User.find({ role: 'ADMIN' }).select('_id');
  const adminUserIds = adminUsers.map(user => user._id);
  const admins = await Employee.find({ user: { $in: adminUserIds } }).select('_id fullName');
  res.status(200).json(admins);
});


const getAssignableEmployees = asyncHandler(async (req, res) => {
  const employees = await Employee.find({ status: 'ACTIVE' }).select('_id fullName');
  res.status(200).json(employees);
});



// Other functions (addFeedback, promoteEmployee, etc.)
const addFeedback = asyncHandler(async (req, res) => { /* ... existing logic ... */ });
const promoteEmployee = asyncHandler(async (req, res) => { /* ... existing logic ... */ });
const rateEmployee = asyncHandler(async (req, res) => { /* ... existing logic ... */ });
const updateTaskProgress = asyncHandler(async (req, res) => { /* ... existing logic ... */ });


export {
    getAllEmployees,
    getEmployeeById,
    getMyProfile,
    getMyWorkspaces,
    updateEmployeeProfile,
    deleteEmployee,
    addFeedback,
    promoteEmployee,
    rateEmployee,
    updateTaskProgress,
    getAssignableEmployees,
    getAdminsOnly // --- EXPORT THE NEW FUNCTION ---
};
