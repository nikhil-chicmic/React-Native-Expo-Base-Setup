import * as Device from 'expo-device';
import { Platform } from 'react-native';
import Constants from 'expo-constants';

let Notifications: typeof import('expo-notifications') | null = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  Notifications = require('expo-notifications');
} catch {
  // Graceful fallback: native module not linked or unavailable in this environment
}

// Set up the default global notification behavior for when the app is in the foreground
if (Notifications) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

/**
 * Registers the device for push notifications, requesting permissions if necessary,
 * configuring channel options for Android, and fetching the unique Expo Push Token.
 *
 * @returns The unique Expo Push Token string or null if registration failed.
 */
export async function registerForPushNotificationsAsync(): Promise<string | null> {
  if (!Notifications) {
    console.warn('[Notifications] Native expo-notifications module is not linked/available.');
    return null;
  }

  // Push notifications are only supported on physical devices on iOS (and Android emulators with Play Services)
  if (!Device.isDevice) {
    console.warn('[Notifications] Push notifications require a physical device.');
    return null;
  }

  try {
    // 1. Check existing notification permission status
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    // 2. If not already granted, request explicit user approval
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    // 3. Fail gracefully if permissions are denied
    if (finalStatus !== 'granted') {
      console.warn('[Notifications] Notification permissions were denied.');
      return null;
    }

    // 4. Resolve the EAS Project ID dynamically from Expo Configuration
    const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;

    if (!projectId) {
      console.warn(
        '[Notifications] Warning: No EAS projectId found in app.json. ' +
          'Please ensure you run "eas project:init" or define it manually for production builds.',
      );
    }

    // 5. Retrieve the Expo Push Token using the project ID
    const tokenResponse = await Notifications.getExpoPushTokenAsync({
      projectId,
    });

    const token = tokenResponse.data;

    // 6. Configure the native Android notification channel for heads-up background alerts
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#0077E6', // Sleek theme primary accent
      });
    }

    return token;
  } catch (error) {
    console.error('[Notifications] Failed to register for push notifications:', error);
    return null;
  }
}
