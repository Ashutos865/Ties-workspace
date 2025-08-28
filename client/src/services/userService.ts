// client/src/services/userService.ts
import axiosClient from '../api/axiosClient';

// Define the User type to be consistent with our pages
interface User {
  _id: string;
  fullName: string;
  // include other properties like email, role, etc., if needed
}

export const getAllUsers = async (): Promise<User[]> => {
  try {
    // This endpoint should return all users in your system
    const response = await axiosClient.get<User[]>('/users'); 
    return response.data;
  } catch (error) {
    console.error('Error fetching all users:', error);
    throw error;
  }
};
