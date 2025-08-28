import axiosClient from '../api/axiosClient'; // Assuming you have an axiosClient setup

// --- INTERFACES ---

export interface AttendanceRecord {
  _id: string;
  employee: string | { // It can be just an ID or a populated object
    _id: string;
    fullName: string;
    email: string;
    role: 'ADMIN' | 'MANAGER' | 'EMPLOYEE';
  };
  checkInTime: string;
  checkOutTime?: string;
  status: 'Present' | 'Absent' | 'On Leave';
  notes?: string;
  date: string;
  createdAt: string;
  updatedAt: string;
}

export interface AttendanceStatus {
  _id: string;
  checkInTime: string;
  checkOutTime?: string;
}

const API_URL = '/api/attendance';

// --- API FUNCTIONS ---

/**
 * Marks the current user's attendance for the day.
 */
export const checkIn = async (): Promise<AttendanceRecord> => {
  const response = await axiosClient.post(`${API_URL}/check-in`);
  return response.data;
};

/**
 * Adds a check-out time to the current user's attendance record for the day.
 */
export const checkOut = async (): Promise<AttendanceRecord> => {
  const response = await axiosClient.post(`${API_URL}/check-out`);
  return response.data;
};

/**
 * Gets the attendance status (checked in, checked out, or not present) for the logged-in user for the current day.
 */
export const getMyAttendanceStatus = async (): Promise<AttendanceStatus | { message: string }> => {
  const response = await axiosClient.get(`${API_URL}/status`);
  return response.data;
};

/**
 * Fetches all attendance records for the currently logged-in user.
 */
export const getMyAttendanceRecords = async (): Promise<AttendanceRecord[]> => {
  const response = await axiosClient.get(`${API_URL}/my-records`);
  return response.data;
};

/**
 * Fetches all attendance records for all users. (Admin only)
 */
export const getAllAttendanceRecords = async (): Promise<AttendanceRecord[]> => {
  const response = await axiosClient.get(`${API_URL}/all-records`);
  return response.data;
};
