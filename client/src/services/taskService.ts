// client/src/services/taskService.ts

import axiosClient from '../api/axiosClient';

// --- STANDARDIZED INTERFACES ---

export interface AssignableEmployee {
  _id: string;
  fullName: string;
  photo?: string;
}

export type TaskStatus = 'Backlog' | 'To Do' | 'In Progress' | 'In Review' | 'Done';
export type TaskPriority = 'Low' | 'Medium' | 'High' | 'Urgent';

export interface Task {
  _id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: string;
  assignee?: AssignableEmployee;
  createdBy: AssignableEmployee;
  team?: string;
  createdAt: string;
  updatedAt: string;
}

// --- THIS IS THE FIX ---
// This interface now includes 'assignedToWorkspace' and marks other fields as optional.
export interface TaskFormData {
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: string;
  assignee?: string;
  team?: string;
  assignedToWorkspace?: string;
}

const API_URL = '/api/tasks';

// --- API FUNCTIONS ---

export const getTasks = async (): Promise<Task[]> => {
  const response = await axiosClient.get(API_URL);
  return response.data;
};

export const createTask = async (taskData: TaskFormData): Promise<Task> => {
  const response = await axiosClient.post(API_URL, taskData);
  return response.data;
};

export const updateTask = async (taskId: string, taskData: Partial<TaskFormData>): Promise<Task> => {
  const response = await axiosClient.put(`${API_URL}/${taskId}`, taskData);
  return response.data;
};

export const updateTaskStatus = async (taskId: string, status: TaskStatus): Promise<Task> => {
  const response = await axiosClient.put(`${API_URL}/${taskId}/status`, { status });
  return response.data;
};

export const deleteTask = async (taskId: string): Promise<void> => {
  await axiosClient.delete(`${API_URL}/${taskId}`);
};
