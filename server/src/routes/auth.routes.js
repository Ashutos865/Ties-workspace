// server/src/routes/auth.routes.js

import express from 'express';
import {
  registerUser,
  loginUser,
  getUserProfile,
  getAllUsers,
  // --- 1. IMPORT THE EMPLOYEE REGISTRATION FUNCTION ---
  registerEmployeeByAdmin, 
} from '../controllers/auth.controller.js';

import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/me', protect, getUserProfile);
router.get('/users', protect, authorize('ADMIN'), getAllUsers);

// --- 2. ADD THE MISSING ROUTE FOR REGISTERING AN EMPLOYEE ---
// This route will be protected, so only Admins can create new employees.
router.post(
  '/register-employee',
  protect,
  authorize('ADMIN', 'MANAGER'), // Allow both Admins and Managers
  registerEmployeeByAdmin
);

export default router;
