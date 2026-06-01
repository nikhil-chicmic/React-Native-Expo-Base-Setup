import { create } from 'zustand';
import { persist, createJSONStorage, StateStorage } from 'zustand/middleware';
import { Platform } from 'react-native';
import { createMMKV } from 'react-native-mmkv';

// ============================================================================
// Types & Interfaces
// ============================================================================

export interface UserProfile {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  avatarUrl?: string;
  createdAt?: string;
}

export type ThemePreference = 'light' | 'dark' | 'system';

interface AuthSlice {
  user: UserProfile | null;
  authToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  login: (user: UserProfile, token: string, refreshToken?: string | null) => void;
  logout: () => void;
  updateUser: (updates: Partial<UserProfile>) => void;
  setAuthToken: (token: string) => void;
}

interface PreferencesSlice {
  themePreference: ThemePreference;
  setThemePreference: (theme: ThemePreference) => void;
}

interface AppStateSlice {
  isInitialized: boolean;
  isNetworkConnected: boolean;
  pushToken: string | null;
  setInitialized: (initialized: boolean) => void;
  setNetworkConnected: (connected: boolean) => void;
  setPushToken: (token: string | null) => void;
}

type GlobalStoreState = AuthSlice & PreferencesSlice & AppStateSlice;

// ============================================================================
// High-Performance Synchronous Storage Adapter (Universal MMKV / LocalStorage)
// ============================================================================

const storage = Platform.OS !== 'web' ? createMMKV({ id: 'app-storage' }) : null;

const mmkvStorage: StateStorage = {
  setItem: (name, value) => {
    if (Platform.OS === 'web') {
      try {
        localStorage.setItem(name, value);
      } catch (e) {
        console.warn('localStorage is not available', e);
      }
    } else {
      storage?.set(name, value);
    }
  },
  getItem: (name) => {
    if (Platform.OS === 'web') {
      try {
        return localStorage.getItem(name);
      } catch {
        return null;
      }
    } else {
      const value = storage?.getString(name);
      return value ?? null;
    }
  },
  removeItem: (name) => {
    if (Platform.OS === 'web') {
      try {
        localStorage.removeItem(name);
      } catch {
        // ignore
      }
    } else {
      storage?.remove(name);
    }
  },
};

// ============================================================================
// Zustand Core Store with Persistence
// ============================================================================

export const useAppStore = create<GlobalStoreState>()(
  persist(
    (set) => ({
      // --- Auth State & Actions ---
      user: null,
      authToken: null,
      refreshToken: null,
      isAuthenticated: false,

      login: (user, token, refreshToken = null) =>
        set({
          user,
          authToken: token,
          refreshToken,
          isAuthenticated: true,
        }),

      logout: () =>
        set({
          user: null,
          authToken: null,
          refreshToken: null,
          isAuthenticated: false,
        }),

      updateUser: (updates) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...updates } : null,
        })),

      setAuthToken: (authToken) => set({ authToken }),

      // --- Preferences State & Actions ---
      themePreference: 'system',

      setThemePreference: (themePreference) => set({ themePreference }),

      // --- App Initialization & Network State (Volatile / In-Memory) ---
      isInitialized: false,
      isNetworkConnected: true,
      pushToken: null,

      setInitialized: (isInitialized) => set({ isInitialized }),

      setNetworkConnected: (isNetworkConnected) => set({ isNetworkConnected }),

      setPushToken: (pushToken) => set({ pushToken }),
    }),
    {
      name: 'app-storage',
      storage: createJSONStorage(() => mmkvStorage),
      // Only persist critical, non-volatile state fields
      partialize: (state) => ({
        user: state.user,
        authToken: state.authToken,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
        themePreference: state.themePreference,
        pushToken: state.pushToken,
      }),
    },
  ),
);
