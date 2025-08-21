// client/src/services/workspaceService.ts


import axiosClient from '../api/axiosClient';
// --- 1. IMPORT THE STANDARDIZED 'Task' INTERFACE ---
import { Task } from './taskService';


// --- TypeScript Interfaces ---


export interface PopulatedUser {
  _id: string;
  fullName: string;
  email: string;
  profilePicture?: string;
}


export interface SearchedUser {
  _id: string;
  fullName: string;
  email: string;
  profilePicture?: string;
}


export interface SubWorkspace {
  _id: string;
  name: string;
  members: string[];
}


export interface Workspace {
  _id:string;
  name: string;
  description?: string;
  owner: PopulatedUser;
  managers: PopulatedUser[];
  members: PopulatedUser[];
  subWorkspaces: SubWorkspace[];
  createdAt: string;
  updatedAt: string;
}


export interface WorkspaceCreatePayload {
  name: string;
  description?: string;
}


export interface SubWorkspaceCreatePayload {
    name: string;
    description?: string;
}

// --- NEW TYPE DEFINITION for role actions ---
export type RoleAction = 'promote' | 'demote';


// --- API Service Functions ---


export const createWorkspace = async (workspaceData: WorkspaceCreatePayload): Promise<Workspace> => {
  const response = await axiosClient.post('/api/workspaces', workspaceData);
  return response.data.data;
};


export const getWorkspaces = async (): Promise<Workspace[]> => {
  const response = await axiosClient.get('/api/workspaces');
  return response.data.data;
};


export const getWorkspaceById = async (workspaceId: string): Promise<Workspace> => {
  const response = await axiosClient.get(`/api/workspaces/${workspaceId}`);
  return response.data.data;
};


/**
 * Fetches all tasks associated with a specific workspace.
 * @param workspaceId The ID of the workspace.
 * @returns A promise that resolves to an array of tasks.
 */
export const getTasksByWorkspace = async (workspaceId: string): Promise<Task[]> => {
    const response = await axiosClient.get(`/api/workspaces/${workspaceId}/tasks`);
    return response.data;
};


/**
 * Creates a new sub-workspace within a parent workspace.
 * @param parentId The ID of the parent workspace.
 * @param subWorkspaceData The data for the new sub-workspace.
 * @returns The newly created sub-workspace object.
 */
export const createSubWorkspace = async (parentId: string, subWorkspaceData: SubWorkspaceCreatePayload): Promise<SubWorkspace> => {
    const response = await axiosClient.post(`/api/workspaces/${parentId}/subworkspaces`, subWorkspaceData);
    return response.data.data;
};


// --- MEMBER MANAGEMENT FUNCTIONS ---


export const searchUsers = async (query: string): Promise<SearchedUser[]> => {
    if (!query.trim()) {
        return [];
    }
    const response = await axiosClient.get(`/api/users/search?search=${query}`);
    return response.data;
};


// --- THIS IS THE FIX ---
// The function now accepts the 'makeManager' boolean flag and sends it in the request body.
export const addMemberToWorkspace = async (workspaceId: string, userId: string, makeManager: boolean): Promise<PopulatedUser[]> => {
    const response = await axiosClient.post(`/api/workspaces/${workspaceId}/members`, { userId, makeManager });
    return response.data.data;
};


export const removeMemberFromWorkspace = async (workspaceId: string, memberId: string): Promise<PopulatedUser[]> => {
    const response = await axiosClient.delete(`/api/workspaces/${workspaceId}/members/${memberId}`);
    return response.data.data;
};

/**
 * Updates a member's role within a workspace (promotes to manager or demotes to member).
 * @param workspaceId The ID of the workspace.
 * @param memberId The ID of the member whose role is to be updated.
 * @param action The action to perform: 'promote' or 'demote'.
 * @returns A promise that resolves to the updated workspace object.
 */
export const updateMemberRoleInWorkspace = async (workspaceId: string, memberId: string, action: RoleAction): Promise<Workspace> => {
    const response = await axiosClient.put(`/api/workspaces/${workspaceId}/members/${memberId}/role`, { action });
    return response.data.data;
};

