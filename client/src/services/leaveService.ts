// client/src/services/leaveService.ts

import axiosClient from '../api/axiosClient';

// --- INTERFACES (Corrected to be flat and simple) ---

// This is the only reference type we need.
// It represents the populated User object from your backend.
interface UserReference {
  _id: string;
  fullName: string;
  email: string;
}

// This is the correct interface for your LeaveRequest.
// 'employee' and 'reportingTo' are simple UserReference objects, NOT nested.
export interface LeaveRequest {
  _id: string;
  employee: UserReference | null;
  leaveType: 'Vacation' | 'Sick Leave' | 'Personal' | 'Unpaid';
  startDate: string;
  endDate: string;
  reason: string;
  reportingTo: UserReference | null;
  status: 'Pending' | 'Approved' | 'Rejected';
  createdAt: string;
  updatedAt: string;
}

export interface LeaveCreatePayload {
  leaveType: LeaveRequest['leaveType'];
  startDate: string;
  endDate: string;
  reason: string;
  reportingTo: string;
}

// --- API SERVICE FUNCTIONS (These are correct) ---

export const createLeave = async (leaveData: LeaveCreatePayload): Promise<LeaveRequest> => {
  const response = await axiosClient.post('/api/leaves', leaveData);
  return response.data.data;
};

export const getMyLeaves = async (): Promise<LeaveRequest[]> => {
  const response = await axiosClient.get('/api/leaves/my-requests');
  return response.data;
};

export const getAllLeaves = async (): Promise<LeaveRequest[]> => {
  const response = await axiosClient.get('/api/leaves');
  return response.data;
};

export const updateLeaveStatus = async (id: string, status: 'Approved' | 'Rejected'): Promise<LeaveRequest> => {
  const response = await axiosClient.put(`/api/leaves/${id}/status`, { status });
  return response.data;
};

export const deleteLeave = async (id: string): Promise<void> => {
  await axiosClient.delete(`/api/leaves/${id}`);
};
