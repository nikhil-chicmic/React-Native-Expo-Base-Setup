import { useEffect, useRef, useState } from 'react';
import { registerForPushNotificationsAsync } from '@/services/notifications';
import { useAppStore } from '@/store/useAppStore';
import { useToastStore } from '@/store/useToastStore';

let Notifications: typeof import('expo-notifications') | null = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  Notifications = require('expo-notifications');
} catch {
  // Graceful fallback: native module not linked
}

/**
 * Custom React hook that automatically handles push notification registration,
 * persists the generated token to the store, and wires up native event listeners
 * for foreground reception and user tap actions.
 */
export function usePushNotifications() {
  const { setPushToken } = useAppStore();
  const { showToast } = useToastStore();
  const [lastNotification, setLastNotification] = useState<any>(null);

  const notificationListener = useRef<any>(undefined);
  const responseListener = useRef<any>(undefined);

  useEffect(() => {
    if (!Notifications) return;

    // 1. Kick off the asynchronous push registration flow on mount
    registerForPushNotificationsAsync().then((token) => {
      if (token) {
        setPushToken(token);
      }
    });

    // 2. Add listener to capture incoming notifications when the app is in the foreground
    notificationListener.current = Notifications.addNotificationReceivedListener((notification) => {
      setLastNotification(notification);

      // Dynamically display our stunning custom in-app Toast banner for high-fidelity interactive feedback
      const { title, body } = notification.request.content;
      showToast({
        type: 'success',
        title: title || 'New Notification',
        description: body || 'You received a secure push notification payload.',
      });
    });

    // 3. Add listener to handle actions when a user taps/clicks a notification
    responseListener.current = Notifications.addNotificationResponseReceivedListener((response) => {
      const { title, body } = response.notification.request.content;

      // eslint-disable-next-line no-console
      console.log('[Notifications] Notification tap event detected:', { title, body });

      // Automatically trigger a premium interactive snackbar confirming native context sync
      showToast({
        type: 'info',
        style: 'snackbar',
        title: `Opened: ${title || 'Notification'}`,
        description: body || 'Successfully resolved application context from notification tap.',
      });
    });

    // 4. Perform clean tear-down of native subscriptions on unmount to prevent memory leaks
    return () => {
      if (notificationListener.current) {
        notificationListener.current.remove();
      }
      if (responseListener.current) {
        responseListener.current.remove();
      }
    };
  }, [setPushToken, showToast]);

  return {
    lastNotification,
  };
}
