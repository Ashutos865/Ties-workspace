import express from 'express';
import {
  checkIn,
  checkOut,
  getAttendanceStatus,
  getMyAttendanceRecords,
  getAllAttendanceRecords,
  getDailyReport, // --- ADD THIS IMPORT ---
} from '../controllers/attendance.controller.js';
import { protect, admin } from '../controllers/auth.controller.js';

const router = express.Router();

// --- ADD THIS NEW ROUTE ---
router.get('/report/:date', protect, admin, getDailyReport);

router.post('/check-in', protect, checkIn);
router.post('/check-out', protect, checkOut);
router.get('/status', protect, getAttendanceStatus);
router.get('/my-records', protect, getMyAttendanceRecords);
router.get('/all-records', protect, admin, getAllAttendanceRecords);

export default router;
