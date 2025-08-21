// client/src/store/auth.store.ts

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import axiosClient, { setAuthToken } from '../api/axiosClient';

interface User {
  id: string;
  email: string;
  fullName: string;
  role: 'ADMIN' | 'MANAGER' | 'EMPLOYEE';
}

interface AuthState {
  user: User | null;
  token: string | null;
  _hasHydrated: boolean;
  setHasHydrated: (hydrated: boolean) => void;
  login: (token: string, user: User) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      _hasHydrated: false,

      setHasHydrated: (hydrated) => {
        set({ _hasHydrated: hydrated });
      },

      login: (token, user) => {
        set({ user, token });
        setAuthToken(token); // Apply token to axios
      },

      logout: () => {
        set({ user: null, token: null });
        setAuthToken(null); // Clear token from axios
        axiosClient.post('/api/auth/logout').catch(() => {
          console.error("Backend logout call failed.");
        });
      },
    }),
    {
      name: 'userInfo',
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => {
        return (state) => {
          if (state?.token) {
            setAuthToken(state.token); // Re-apply token on hydration
          }
          state?.setHasHydrated(true);
        };
      },
      partialize: (state) => ({ user: state.user, token: state.token }),
    }
  )
);

// *** NEW: Apply token to axios immediately on store initialization if available ***
// This runs once when the module loads, ensuring axios is configured
// even before React fully mounts.
const initialToken = useAuthStore.getState().token;
if (initialToken) {
  setAuthToken(initialToken);
}
