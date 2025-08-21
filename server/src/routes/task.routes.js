import express from 'express';
import {
  createTask,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask,
  updateTaskStatus,
  getTasksByEmployeeId,
} from '../controllers/task.controller.js';
// --- CORRECTED IMPORT PATH ---
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .post(protect, authorize('ADMIN', 'MANAGER'), createTask)
  .get(protect, getAllTasks);

router.route('/employee/:employeeId').get(protect, getTasksByEmployeeId);

router.route('/:id')
  .get(protect, getTaskById)
  .put(protect, authorize('ADMIN', 'MANAGER'), updateTask)
  .delete(protect, authorize('ADMIN', 'MANAGER'), deleteTask);

router.route('/:id/status').put(protect, updateTaskStatus);

export default router;
