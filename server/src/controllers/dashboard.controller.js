// server/src/controllers/dashboard.controller.js

import asyncHandler from 'express-async-handler';
import Employee from '../models/Employee.js';
import Task from '../models/Task.js';

// @desc    Get admin dashboard statistics
// @route   GET /api/dashboard/admin
// @access  Private (Admin, Manager)
const getAdminDashboard = asyncHandler(async (req, res) => {
    try {
        // Check if user has admin/manager role
        if (!['ADMIN', 'MANAGER'].includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: 'Access denied. Admin or Manager role required.'
            });
        }

        // 1. Total Employees
        const totalEmployees = await Employee.countDocuments();

        // 2. Employees by Department
        const employeesByDepartment = await Employee.aggregate([
            {
                $group: {
                    _id: '$department',
                    count: { $sum: 1 }
                }
            },
            { $sort: { count: -1 } }
        ]);

        // 3. Tasks by Status
        const tasksByStatus = await Task.aggregate([
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 }
                }
            },
            { $sort: { count: -1 } }
        ]);

        // 4. Tasks by Priority
        const tasksByPriority = await Task.aggregate([
            {
                $group: {
                    _id: '$priority',
                    count: { $sum: 1 }
                }
            },
            { $sort: { count: -1 } }
        ]);

        // 5. Recent Tasks (last 10)
        const recentTasks = await Task.find()
            .populate('assignee', 'fullName')
            .populate('createdBy', 'fullName')
            .sort({ createdAt: -1 })
            .limit(10)
            .lean(); // Use lean() for better performance

        // 6. Employee Status Distribution
        const employeesByStatus = await Employee.aggregate([
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 }
                }
            },
            { $sort: { count: -1 } }
        ]);

        res.status(200).json({
            success: true,
            data: {
                totalEmployees: totalEmployees || 0,
                employeesByDepartment: employeesByDepartment || [],
                tasksByStatus: tasksByStatus || [],
                tasksByPriority: tasksByPriority || [],
                employeesByStatus: employeesByStatus || [],
                recentTasks: recentTasks || [],
                // Add summary statistics
                summary: {
                    totalTasks: tasksByStatus.reduce((sum, item) => sum + item.count, 0),
                    totalDepartments: employeesByDepartment.length,
                    activeEmployees: employeesByStatus.find(item => item._id === 'ACTIVE')?.count || 0
                }
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching admin dashboard data',
            error: error.message
        });
    }
});

// @desc    Get employee dashboard statistics
// @route   GET /api/dashboard/employee
// @access  Private (Employee)
const getEmployeeDashboard = asyncHandler(async (req, res) => {
    try {
        const userId = req.user._id;

        // Find the employee record for this user
        const employee = await Employee.findOne({ user: userId });
        
        if (!employee) {
            return res.status(404).json({
                success: false,
                message: 'Employee profile not found'
            });
        }

        // 1. Tasks assigned to this employee
        const myTasks = await Task.find({ assignee: employee._id })
            .populate('createdBy', 'fullName')
            .sort({ createdAt: -1 })
            .lean();

        // 2. Tasks by status for this employee
        const myTasksByStatus = await Task.aggregate([
            { $match: { assignee: employee._id } },
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 }
                }
            },
            { $sort: { count: -1 } }
        ]);

        // 3. Tasks by priority for this employee
        const myTasksByPriority = await Task.aggregate([
            { $match: { assignee: employee._id } },
            {
                $group: {
                    _id: '$priority',
                    count: { $sum: 1 }
                }
            },
            { $sort: { count: -1 } }
        ]);

        // 4. Overdue tasks
        const overdueTasks = await Task.find({
            assignee: employee._id,
            dueDate: { $lt: new Date() },
            status: { $nin: ['Done'] }
        }).countDocuments();

        res.status(200).json({
            success: true,
            data: {
                employee: {
                    fullName: employee.fullName,
                    department: employee.department,
                    jobTitle: employee.jobTitle,
                    status: employee.status,
                    joinDate: employee.joinDate,
                    photo: employee.photo
                },
                totalTasks: myTasks.length,
                myTasksByStatus: myTasksByStatus || [],
                myTasksByPriority: myTasksByPriority || [],
                overdueTasks: overdueTasks || 0,
                recentTasks: myTasks.slice(0, 10),
                // Add task completion statistics
                taskStats: {
                    completed: myTasksByStatus.find(item => item._id === 'Done')?.count || 0,
                    inProgress: myTasksByStatus.find(item => item._id === 'In Progress')?.count || 0,
                    pending: myTasksByStatus.find(item => item._id === 'To Do')?.count || 0,
                    completionRate: myTasks.length > 0 ? 
                        Math.round(((myTasksByStatus.find(item => item._id === 'Done')?.count || 0) / myTasks.length) * 100) : 0
                }
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching employee dashboard data',
            error: error.message
        });
    }
});

// @desc    Dashboard health check
// @route   GET /api/dashboard/health
// @access  Private
const getDashboardHealth = asyncHandler(async (req, res) => {
    try {
        const employeeCount = await Employee.countDocuments();
        const taskCount = await Task.countDocuments();
        
        res.status(200).json({
            success: true,
            message: 'Dashboard service is healthy',
            data: {
                timestamp: new Date().toISOString(),
                employeeCount,
                taskCount,
                user: {
                    id: req.user._id,
                    role: req.user.role,
                    fullName: req.user.fullName
                }
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Dashboard health check failed',
            error: error.message
        });
    }
});

export { getAdminDashboard, getEmployeeDashboard, getDashboardHealth };
