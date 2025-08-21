import express from 'express';
import { getAdminDashboard, getEmployeeDashboard, getDashboardHealth } from '../controllers/dashboard.controller.js';
// --- CORRECTED IMPORT PATH ---
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Admin dashboard - restricted to ADMIN and MANAGER roles
router.get('/admin', protect, authorize('ADMIN', 'MANAGER'), getAdminDashboard);

// Employee dashboard - accessible to all authenticated users
router.get('/employee', protect, getEmployeeDashboard);

// Dashboard health check
router.get('/health', protect, getDashboardHealth);

export default router;
