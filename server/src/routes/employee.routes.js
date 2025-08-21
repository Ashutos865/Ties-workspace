// server/src/routes/employee.routes.js



import express from 'express';
import {
  getAllEmployees,
  getEmployeeById,
  updateEmployeeProfile,
  deleteEmployee,
  addFeedback,
  updateTaskProgress,
  promoteEmployee,
  rateEmployee,
  getMyProfile,
  getManagersAndAdmins,
  getAssignableEmployees,
  getMyWorkspaces,
  getAdminsOnly // --- 1. IMPORT THE NEW CONTROLLER FUNCTION ---
} from '../controllers/employee.controller.js';
import { protect, authorize } from '../middleware/auth.js';



const router = express.Router();



// --- ROUTE ORDER IS CRITICAL ---



router.route('/me').get(protect, getMyProfile);
router.route('/my-workspaces').get(protect, getMyWorkspaces);

// --- 2. ADD THE NEW ROUTE ---
// This dedicated route will supply the list of only Admins for the leave request form.
router.route('/admins').get(protect, getAdminsOnly);


router.route('/managers').get(protect, getManagersAndAdmins);



// This route supplies the "Assign To" dropdown and still correctly requires a manager/admin
router.route('/assignable').get(protect, authorize('ADMIN', 'MANAGER'), getAssignableEmployees);



// This route is also used for fetching employee lists
router.route('/').get(protect, authorize('ADMIN', 'MANAGER'), getAllEmployees);



router.route('/:id')
  .get(protect, authorize('ADMIN', 'MANAGER'), getEmployeeById)
  .put(protect, authorize('ADMIN'), updateEmployeeProfile)
  .delete(protect, authorize('ADMIN'), deleteEmployee);



// --- Other specific routes ---
router.route('/:id/feedback').post(protect, authorize('ADMIN', 'MANAGER'), addFeedback);
router.route('/:id/promote').put(protect, authorize('ADMIN'), promoteEmployee);
router.route('/:id/rate').post(protect, authorize('ADMIN', 'MANAGER'), rateEmployee);
router.route('/tasks/:taskId/progress').put(protect, updateTaskProgress);



export default router;
