import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import axiosClient from '../api/axiosClient';

interface User {
  _id: string;
  email: string;
  fullName: string;
  role: 'ADMIN' | 'MANAGER' | 'EMPLOYEE';
}

interface AuthState {
  user: User | null;
  token: string | null;
  isHydrated: boolean; // Renamed for clarity
  login: (token: string, user: User) => void;
  logout: () => void;
  _setHydrated: () => void; // Internal action to set hydration status
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isHydrated: false, // Start as not hydrated

      _setHydrated: () => {
        set({ isHydrated: true });
      },

      login: (token, user) => {
        set({ user, token });
      },

      logout: () => {
        const token = useAuthStore.getState().token;
        set({ user: null, token: null });
        if (token) {
          axiosClient.post('/auth/logout').catch((err) => {
            console.error("Backend logout call failed, but user is logged out on client.", err);
          });
        }
      },
    }),
    {
      name: 'userInfo',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ user: state.user, token: state.token }),
      // This function runs once rehydration is complete
      onRehydrateStorage: () => (state) => {
        if (state) {
          state._setHydrated(); // Call the action to update the state
        }
      },
    }
  )
);
