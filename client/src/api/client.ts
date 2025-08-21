import axios from 'axios';

// Create a new Axios instance with a base URL that points to the Vite proxy
const apiClient = axios.create({
  baseURL: '/api', // Use the proxy instead of the hardcoded backend URL
});

/**
 * A function to set the JWT token on the authorization header for all subsequent requests.
 * @param {string | null} token The JWT token. If null, the header is removed.
 */
export const setAuthToken = (token: string | null) => {
  if (token) {
    // Apply the token to every request if it exists
    apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    // Remove the authorization header if the token is null (e.g., on logout)
    delete apiClient.defaults.headers.common['Authorization'];
  }
};

export default apiClient;
