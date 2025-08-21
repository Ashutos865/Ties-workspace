// client/src/services/dashboardService.ts

import axiosClient from '../api/axiosClient';

// Define interfaces for the data structure you expect from the backend
export interface EmployeeByDepartment {
    _id: string; // Department name
    count: number;
}

export interface TasksByStatus {
    _id: 'To Do' | 'In Progress' | 'In Review' | 'Done'; // Task status
    count: number;
}

export interface TasksByPriority {
    _id: 'Low' | 'Medium' | 'High' | 'Urgent'; // Task priority
    count: number;
}

export interface EmployeesByStatus {
    _id: string; // Employee status
    count: number;
}

export interface RecentTask {
    _id: string;
    title: string;
    description: string;
    status: string;
    priority: string;
    dueDate: string;
    assignee: {
        fullName: string;
    };
    createdBy: {
        fullName: string;
    };
    createdAt: string;
}

export interface AdminDashboardStats {
    totalEmployees: number;
    employeesByDepartment: EmployeeByDepartment[];
    tasksByStatus: TasksByStatus[];
    tasksByPriority: TasksByPriority[];
    employeesByStatus: EmployeesByStatus[];
    recentTasks: RecentTask[];
    summary: {
        totalTasks: number;
        totalDepartments: number;
        activeEmployees: number;
    };
}

export interface EmployeeDashboardStats {
    employee: {
        fullName: string;
        department: string;
        jobTitle: string;
        status: string;
        joinDate: string;
        photo?: string;
    };
    totalTasks: number;
    myTasksByStatus: TasksByStatus[];
    myTasksByPriority: TasksByPriority[];
    overdueTasks: number;
    recentTasks: RecentTask[];
    taskStats: {
        completed: number;
        inProgress: number;
        pending: number;
        completionRate: number;
    };
}

// Legacy interface for backward compatibility
export interface DashboardStats {
    totalEmployees: number;
    employeesByDepartment: EmployeeByDepartment[];
    tasksByStatus: TasksByStatus[];
    tasksByPriority: TasksByPriority[];
}

// Function to fetch admin dashboard statistics
export const getAdminDashboardStats = async (): Promise<AdminDashboardStats> => {
    try {
        const response = await axiosClient.get('/api/dashboard/admin');
        return response.data.data;
    } catch (error) {
        console.error('Error fetching admin dashboard stats:', error);
        throw error;
    }
};

// Function to fetch employee dashboard statistics
export const getEmployeeDashboardStats = async (): Promise<EmployeeDashboardStats> => {
    try {
        const response = await axiosClient.get('/api/dashboard/employee');
        return response.data.data;
    } catch (error) {
        console.error('Error fetching employee dashboard stats:', error);
        throw error;
    }
};

// Function to fetch dashboard health
export const getDashboardHealth = async () => {
    try {
        const response = await axiosClient.get('/api/dashboard/health');
        return response.data.data;
    } catch (error) {
        console.error('Error fetching dashboard health:', error);
        throw error;
    }
};

// Legacy function for backward compatibility - now uses admin endpoint
export const getDashboardStats = async (): Promise<DashboardStats> => {
    try {
        const response = await axiosClient.get('/api/dashboard/admin');
        const data = response.data.data;
        
        // Transform to legacy format
        return {
            totalEmployees: data.totalEmployees,
            employeesByDepartment: data.employeesByDepartment,
            tasksByStatus: data.tasksByStatus,
            tasksByPriority: data.tasksByPriority
        };
    } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        throw error;
    }
};
