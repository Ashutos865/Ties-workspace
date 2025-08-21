// client/src/api/axiosClient.ts

import axios from 'axios';

const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// NEW: Function to set or remove the authorization token
export const setAuthToken = (token: string | null) => {
  if (token) {
    axiosClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete axiosClient.defaults.headers.common['Authorization'];
  }
};

// Request Interceptor: Automatically add the authorization token to headers (redundant but safe if setAuthToken isn't always called)
// Keeping this for robustness in case setAuthToken is missed somewhere.
axiosClient.interceptors.request.use(
  (config) => {
    // Check if Authorization header is already set by setAuthToken
    if (!config.headers.Authorization) {
      const userInfoString = localStorage.getItem('userInfo'); 
      if (userInfoString) {
        const userInfo = JSON.parse(userInfoString);
        if (userInfo.token) {
          config.headers.Authorization = `Bearer ${userInfo.token}`;
        }
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: Handle 401 Unauthorized errors globally
axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Check if the error is due to 401 Unauthorized
    if (error.response && error.response.status === 401) {
      // Clear user data from local storage
      localStorage.removeItem('userInfo');
      // Redirect to login page
      window.location.href = '/login'; 
    }
    return Promise.reject(error);
  }
);

export default axiosClient;
