import asyncHandler from 'express-async-handler';
import Attendance from '../models/Attendance.model.js';
import User from '../models/User.js'; // --- ADD THIS IMPORT ---

// --- THIS IS THE NEW FUNCTION ---
// @desc    Get a daily attendance report for all users
// @route   GET /api/attendance/report/:date
// @access  Private/Admin
export const getDailyReport = asyncHandler(async (req, res) => {
  const { date } = req.params;
  
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    res.status(400).json({ message: 'Invalid date format. Please use YYYY-MM-DD.' });
    return;
  }

  const reportDate = new Date(date);
  const startOfDay = new Date(reportDate);
  startOfDay.setUTCHours(0, 0, 0, 0);
  
  const endOfDay = new Date(reportDate);
  endOfDay.setUTCHours(23, 59, 59, 999);

  // 1. Get all employees (not admins)
  const allEmployees = await User.find({ role: { $in: ['EMPLOYEE', 'MANAGER'] } }).select('fullName email');

  // 2. Get all attendance records for that day
  const attendanceRecords = await Attendance.find({
    date: {
      $gte: startOfDay,
      $lte: endOfDay,
    },
  }).populate('employee', 'fullName email');

  // 3. Create a map for efficient lookup
  const checkedInMap = new Map();
  attendanceRecords.forEach(record => {
    if(record.employee) { // Ensure employee is not null
        checkedInMap.set(record.employee._id.toString(), record);
    }
  });

  // 4. Generate the final report
  const dailyReport = allEmployees.map(employee => {
    const attendanceRecord = checkedInMap.get(employee._id.toString());
    
    if (attendanceRecord) {
      return {
        _id: employee._id,
        fullName: employee.fullName,
        email: employee.email,
        status: 'Present',
        checkInTime: attendanceRecord.checkInTime,
        checkOutTime: attendanceRecord.checkOutTime || null,
      };
    } else {
      return {
        _id: employee._id,
        fullName: employee.fullName,
        email: employee.email,
        status: 'Absent',
        checkInTime: null,
        checkOutTime: null,
      };
    }
  });

  res.status(200).json(dailyReport);
});


// Helper function to get the start and end of the current day
const getTodayDateRange = () => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  return { start, end };
};


export const checkIn = asyncHandler(async (req, res) => {
// ... (your existing checkIn function is unchanged)
  const { start, end } = getTodayDateRange();
  const existingAttendance = await Attendance.findOne({
    employee: req.user._id,
    date: { $gte: start, $lt: end },
  });


  if (existingAttendance) {
    res.status(400);
    throw new Error('You have already checked in today.');
  }


  const attendance = new Attendance({
    employee: req.user._id,
    checkInTime: new Date(),
    date: start,
  });


  const createdAttendance = await attendance.save();
  res.status(201).json(createdAttendance);
});


export const checkOut = asyncHandler(async (req, res) => {
// ... (your existing checkOut function is unchanged)
    const { start, end } = getTodayDateRange();
    const attendance = await Attendance.findOne({
        employee: req.user._id,
        date: { $gte: start, $lt: end },
    });


    if (!attendance) {
        res.status(404);
        throw new Error('You have not checked in today.');
    }
    
    if (attendance.checkOutTime) {
        res.status(400);
        throw new Error('You have already checked out today.');
    }


    attendance.checkOutTime = new Date();
    const updatedAttendance = await attendance.save();
    res.status(200).json(updatedAttendance);
});


export const getAttendanceStatus = asyncHandler(async (req, res) => {
// ... (your existing getAttendanceStatus function is unchanged)
    const { start, end } = getTodayDateRange();
    const attendance = await Attendance.findOne({
        employee: req.user._id,
        date: { $gte: start, $lt: end },
    });


    if (attendance) {
        res.json(attendance);
    } else {
        res.json({ message: "Not checked in today." });
    }
});


export const getMyAttendanceRecords = asyncHandler(async (req, res) => {
// ... (your existing getMyAttendanceRecords function is unchanged)
  const records = await Attendance.find({ employee: req.user._id })
    .sort({ date: -1 });
  res.json(records);
});


export const getAllAttendanceRecords = asyncHandler(async (req, res) => {
// ... (your existing getAllAttendanceRecords function is unchanged)
  const records = await Attendance.find({})
    .populate('employee', 'fullName email role')
    .sort({ date: -1 });
  res.json(records);
});
