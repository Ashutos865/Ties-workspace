import apiClient from './client';
import { z } from 'zod';

// Use Zod to define the shape and validation rules for our login form data.
export const loginSchema = z.object({
  email: z.string().email({ message: 'A valid email is required.' }),
  password: z.string().min(1, { message: 'Password cannot be empty.' }),
});

// Create a TypeScript type automatically from the Zod schema.
// This ensures our form data and API function are always in sync.
export type LoginData = z.infer<typeof loginSchema>;

/**
 * Calls the /auth/login API endpoint on the backend.
 * @param {LoginData} data The user's email and password.
 * @returns The response data from the server (token and user object).
 */
export const loginUser = async (data: LoginData) => {
  const response = await apiClient.post('/auth/login', data);
  return response.data;
};
