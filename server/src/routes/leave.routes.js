// server/src/routes/leave.routes.js

import express from 'express';
import {
  createLeaveRequest,
  getAllLeaveRequests,
  getMyLeaveRequests,
  updateLeaveStatus,
  deleteLeaveRequest
} from '../controllers/leave.controller.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// This is the route for the HR dashboard.
// This is the CRITICAL FIX: It now correctly authorizes 'ADMIN' and 'MANAGER' roles.
router.route('/')
  .get(protect, authorize('ADMIN', 'MANAGER'), getAllLeaveRequests)
  .post(protect, createLeaveRequest); // Any logged-in user can create a request

// This route allows an employee to get only their own leave requests.
router.route('/my-requests')
  .get(protect, getMyLeaveRequests);

// This route allows Admins and Managers to approve or reject requests.
router.route('/:id/status')
  .put(protect, authorize('ADMIN', 'MANAGER'), updateLeaveStatus);

// This route allows Admins to delete a leave request.
router.route('/:id')
  .delete(protect, authorize('ADMIN'), deleteLeaveRequest);

export default router;
