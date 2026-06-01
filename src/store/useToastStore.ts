import { create } from 'zustand';

export type ToastType = 'info' | 'success' | 'warning' | 'important';
export type ToastStyleType = 'toast' | 'snackbar';

export interface ToastAction {
  label: string;
  onPress: () => void;
}

export interface ToastConfig {
  type: ToastType;
  style?: ToastStyleType; // 'toast' (no buttons) or 'snackbar' (has action buttons)
  title: string;
  description?: string;
  duration?: number; // duration in ms, defaults to 4000. Set to 0 to keep active until dismissed.
  primaryAction?: ToastAction;
  secondaryAction?: ToastAction;
}

interface ToastState {
  toast: (ToastConfig & { id: string }) | null;
  showToast: (config: ToastConfig) => void;
  hideToast: () => void;
}

export const useToastStore = create<ToastState>((set) => ({
  toast: null,

  showToast: (config) => {
    const id = 'toast_' + Math.random().toString(36).substring(2, 9);
    set({
      toast: {
        ...config,
        style: config.style || 'toast',
        duration: config.duration !== undefined ? config.duration : 4000,
        id,
      },
    });
  },

  hideToast: () => {
    set({ toast: null });
  },
}));
