// client/src/services/employeeService.ts


import axiosClient from '../api/axiosClient';


// --- INTERFACES ---


export interface UserForEmployee {
  _id: string;
  fullName: string;
  email: string;
  role: 'ADMIN' | 'MANAGER' | 'EMPLOYEE';
}


export interface EmployeeAddress {
  street?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  country?: string;
}


export interface Promotion {
  date: string;
  oldJobTitle: string;
  newJobTitle: string;
  reason?: string;
}


export interface Rating {
  date: string;
  score: number;
  reviewedBy: UserForEmployee | string;
  comments?: string;
}


export interface Feedback {
  date: string;
  givenBy: UserForEmployee | string;
  type: 'Positive' | 'Constructive' | 'General';
  comment: string;
}


export interface MyWorkspace {
  _id: string;
  name: string;
  description?: string;
  owner: { _id: string; fullName: string; };
  members: string[];
  createdAt: string;
}


export interface Employee {
  _id: string;
  user: UserForEmployee;
  fullName: string;
  email: string;
  department: string;
  jobTitle: string;
  teams?: string[];
  joinDate: string;
  status: 'ACTIVE' | 'INACTIVE' | 'ON_LEAVE' | 'TERMINATED';
  createdAt: string;
  updatedAt: string;
  photo?: string;
  dateOfBirth?: string;
  personalContact?: string;
  address?: EmployeeAddress;
  promotionHistory?: Promotion[];
  ratings?: Rating[];
  feedback?: Feedback[];
  workProgressNotes?: string;
  workspaces?: MyWorkspace[];
}


export interface EmployeeProfileFormData {
  fullName: string;
  email: string;
  department: string;
  jobTitle: string;
  teams?: string[];
  status: 'ACTIVE' | 'INACTIVE' | 'ON_LEAVE' | 'TERMINATED';
  joinDate?: string;
  photo?: string;
  dateOfBirth?: string;
  personalContact?: string;
  address?: EmployeeAddress;
  promotionHistory?: Promotion[];
  ratings?: Rating[];
  feedback?: Feedback[];
  workProgressNotes?: string;
}


export interface EmployeeRegistrationData extends EmployeeProfileFormData {
  password: string;
  confirmPassword: string;
  role: 'ADMIN' | 'MANAGER' | 'EMPLOYEE';
}


export interface EmployeeUpdateData {
  _id: string;
  fullName: string;
  email: string;
  department: string;
  jobTitle: string;
  status: 'ACTIVE' | 'INACTIVE' | 'ON_LEAVE' | 'TERMINATED';
  teams?: string[];
  joinDate?: string;
  photo?: string;
  dateOfBirth?: string;
  personalContact?: string;
  address?: EmployeeAddress;
  workProgressNotes?: string;
}


export interface AssignableEmployee {
  _id: string;
  fullName: string;
}


export interface Manager {
  _id: string;
  fullName: string;
}

// --- NEW INTERFACE FOR ADMINS ---
export interface Admin {
  _id: string;
  fullName: string;
}


// --- API URLs ---
const API_URL = '/api/employees/';
const AUTH_API_URL = '/api/auth/';


// --- API FUNCTIONS ---
export const getEmployees = async (): Promise<Employee[]> => {
  const response = await axiosClient.get(API_URL);
  return response.data;
};


export const getMyProfile = async (): Promise<Employee> => {
  const response = await axiosClient.get(`${API_URL}me`);
  return response.data;
};


export const getEmployeeById = async (id: string): Promise<Employee> => {
  const response = await axiosClient.get(`${API_URL}${id}`);
  return response.data;
};


export const getAssignableEmployees = async (): Promise<AssignableEmployee[]> => {
  const response = await axiosClient.get(`${API_URL}assignable`);
  return response.data;
};


export const getMyWorkspaces = async (): Promise<MyWorkspace[]> => {
  const response = await axiosClient.get(`${API_URL}my-workspaces`);
  return response.data;
};


export const registerEmployee = async (data: EmployeeRegistrationData): Promise<{ user: UserForEmployee; employee: Employee; message: string }> => {
  const { confirmPassword: _, ...registrationData } = data;
  const response = await axiosClient.post(`${AUTH_API_URL}register-employee`, registrationData);
  return response.data;
};


export const updateEmployee = async (id: string, employeeData: Partial<EmployeeProfileFormData>): Promise<Employee> => {
  const response = await axiosClient.put(`${API_URL}${id}`, employeeData);
  return response.data;
};


export const deleteEmployee = async (id: string): Promise<{ message: string }> => {
  const response = await axiosClient.delete(`${API_URL}${id}`);
  return response.data;
};


export const resetEmployeePassword = async (employeeId: string, newPassword: string): Promise<{ message: string }> => {
  const response = await axiosClient.put(`${API_URL}${employeeId}/reset-password`, { newPassword });
  return response.data;
};


export const addFeedback = async (
  employeeId: string,
  feedbackData: { type: 'PRAISE' | 'CONCERN' | 'SUGGESTION'; comment: string }
): Promise<Employee> => {
  const { data } = await axiosClient.post(`${API_URL}${employeeId}/feedback`, feedbackData);
  return data;
};


export const addRating = async (
  employeeId: string,
  ratingData: { score: number; comments: string }
): Promise<Employee> => {
  const { data } = await axiosClient.post(`${API_URL}${employeeId}/ratings`, ratingData);
  return data;
};


export const addPromotion = async (
  employeeId: string,
  promotionData: { newJobTitle: string; oldJobTitle: string; reason: string }
): Promise<Employee> => {
  const { data } = await axiosClient.post(`${API_URL}${employeeId}/promotions`, promotionData);
  return data;
};


export const getManagers = async (): Promise<Manager[]> => {
  const response = await axiosClient.get('/api/employees/managers');
  return response.data;
};

// --- NEW FUNCTION TO FETCH ONLY ADMINS ---
export const getAdmins = async (): Promise<Admin[]> => {
  const response = await axiosClient.get('/api/employees/admins');
  return response.data;
};
