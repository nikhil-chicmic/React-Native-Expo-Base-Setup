import { create } from 'zustand';

interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
}

interface AppState {
  // Authentication State
  isAuthenticated: boolean;
  user: UserProfile | null;
  authToken: string | null;
  
  // App UI/UX State
  isAppReady: boolean;
  themePreference: 'system' | 'light' | 'dark';
  
  // Actions
  login: (user: UserProfile, token: string) => void;
  logout: () => void;
  setAppReady: (ready: boolean) => void;
  setThemePreference: (theme: 'system' | 'light' | 'dark') => void;
  updateUserProfile: (profile: Partial<UserProfile>) => void;
}

export const useAppStore = create<AppState>((set) => ({
  // Initial States
  isAuthenticated: false,
  user: null,
  authToken: null,
  isAppReady: false,
  themePreference: 'system',

  // Actions
  login: (user, token) =>
    set({
      isAuthenticated: true,
      user,
      authToken: token,
    }),

  logout: () =>
    set({
      isAuthenticated: false,
      user: null,
      authToken: null,
    }),

  setAppReady: (ready) =>
    set({
      isAppReady: ready,
    }),

  setThemePreference: (theme) =>
    set({
      themePreference: theme,
    }),

  updateUserProfile: (profile) =>
    set((state) => ({
      user: state.user ? { ...state.user, ...profile } : null,
    })),
}));
