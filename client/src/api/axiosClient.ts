import axios from 'axios';
import { useAuthStore } from '../store/auth.store'; 

const axiosClient = axios.create({
  // Set the base to the root of the server.
  // This is the most flexible approach.
  baseURL: 'http://localhost:5000', 
  headers: {
    'Content-Type': 'application/json',
  },
});

// --- REQUEST INTERCEPTOR (The Definitive Fix) ---
// This function runs before every single request is sent.
axiosClient.interceptors.request.use(
  (config) => {
    // 1. Add the Authentication Token
    const token = useAuthStore.getState().token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // 2. INTELLIGENTLY FIX THE URL
    // Check if the request URL already starts with /api.
    if (config.url && !config.url.startsWith('/api')) {
      // If it doesn't, add /api to the beginning.
      config.url = `/api${config.url}`;
    }
    
    return config;
  },
  (error) => {
    // If an error occurs during the request setup, reject the promise.
    return Promise.reject(error);
  }
);

// --- RESPONSE INTERCEPTOR (Handles Logout on 401 Error) ---
axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      useAuthStore.getState().logout();
      window.location.replace('/login');
    }
    return Promise.reject(error);
  }
);

export default axiosClient;
