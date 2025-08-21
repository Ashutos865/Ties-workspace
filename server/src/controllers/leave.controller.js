// server/src/controllers/leave.controller.js

import Leave from '../models/Leave.js';
import asyncHandler from 'express-async-handler';

// --- THE FINAL, CORRECTED HELPER ---
// This helper correctly populates the 'User' model directly, as defined in your schema.
const populateLeaveDetails = (query) => {
  return query
    .populate('employee', 'fullName email') // Directly populates the User referenced in the 'employee' field
    .populate('reportingTo', 'fullName');  // Directly populates the User referenced in the 'reportingTo' field
};

// @desc    Create a new leave request
export const createLeaveRequest = asyncHandler(async (req, res) => {
    const { leaveType, startDate, endDate, reason, reportingTo } = req.body;
    const employeeId = req.user.id; // This is the User ID from the token

    const leave = await Leave.create({
        employee: employeeId, // Save the User's ID directly
        leaveType, startDate, endDate, reason, reportingTo,
    });
    const populatedLeave = await populateLeaveDetails(Leave.findById(leave._id));
    res.status(201).json({
        success: true,
        message: 'Leave request submitted successfully.',
        data: populatedLeave,
    });
});

// @desc    Get all leave requests
export const getAllLeaveRequests = asyncHandler(async (req, res) => {
    const leaves = await populateLeaveDetails(Leave.find({})).sort({ createdAt: -1 });
    res.status(200).json(leaves);
});

// @desc    Get logged-in user's leave requests
export const getMyLeaveRequests = asyncHandler(async (req, res) => {
    const leaves = await populateLeaveDetails(Leave.find({ employee: req.user.id })).sort({ createdAt: -1 });
    res.status(200).json(leaves);
});

// @desc    Update a leave request status
export const updateLeaveStatus = asyncHandler(async (req, res) => {
    const { status } = req.body;
    if (!['Approved', 'Rejected'].includes(status)) {
        res.status(400);
        throw new Error('Invalid status provided.');
    }
    const leave = await Leave.findById(req.params.id);
    if (!leave) {
        res.status(404);
        throw new Error('Leave request not found.');
    }
    if (req.user.role !== 'ADMIN') {
        res.status(403);
        throw new Error('You are not authorized to perform this action.');
    }
    leave.status = status;
    await leave.save();
    const populatedLeave = await populateLeaveDetails(Leave.findById(leave._id));
    res.status(200).json(populatedLeave);
});

// @desc    Delete a leave request
export const deleteLeaveRequest = asyncHandler(async (req, res) => {
    const leave = await Leave.findById(req.params.id);
    if (!leave) {
        res.status(404);
        throw new Error('Leave request not found.');
    }
    if (req.user.role !== 'ADMIN') {
        res.status(403);
        throw new Error('You are not authorized to delete this request.');
    }
    await leave.deleteOne();
    res.status(200).json({ success: true, message: 'Leave request deleted successfully.' });
});
