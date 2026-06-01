import { Stack, useRouter, useSegments } from 'expo-router';
import { useEffect } from 'react';
import { useColorScheme, Platform } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAppStore } from '@/store/useAppStore';
import { usePushNotifications } from '@/hooks/usePushNotifications';
import ErrorBoundary from '@/components/ErrorBoundary';
import ToastContainer from '@/components/ToastContainer';

// Dynamically resolve expo-navigation-bar on Android to prevent startup crashes
// when the native C++ module (ExpoNavigationBar) is not compiled or linked (e.g., in Expo Go or unlinked builds)
let SafeNavigationBar: any = null;
if (Platform.OS === 'android') {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const ExpoNavBar = require('expo-navigation-bar');
    SafeNavigationBar = ExpoNavBar.NavigationBar;
  } catch {
    // Graceful fallback: ignore if the native module is unavailable in this environment
  }
}

// Create a unified QueryClient instance with production-grade defaults
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1, // Retry failed queries exactly once before showing error UI
      staleTime: 1000 * 60 * 5, // Keep cached data fresh for 5 minutes
      refetchOnWindowFocus: false, // Prevent redundant background fetches in mobile environments
    },
  },
});

export default function RootLayout() {
  const router = useRouter();
  const segments = useSegments();
  const isAuthenticated = useAppStore((state) => state.isAuthenticated);
  const themePreference = useAppStore((state) => state.themePreference);
  const systemColorScheme = useColorScheme();

  // Initialize push notification listeners and automatic token registration globally at startup
  usePushNotifications();

  const activeTheme = themePreference === 'system' ? systemColorScheme : themePreference;
  const isDarkMode = activeTheme === 'dark';

  useEffect(() => {
    // Wait for the navigation segment structure to resolve before executing redirects
    if (!segments[0]) return;

    // Check if the current route segment belongs to the (auth) group
    const inAuthGroup = segments[0] === '(auth)';

    if (!isAuthenticated && !inAuthGroup) {
      // User is not logged in -> redirect to Sign In page
      router.replace('/(auth)/login');
    } else if (isAuthenticated && inAuthGroup) {
      // User is already logged in but visiting auth screens -> redirect to protected home
      router.replace('/(app)');
    }
  }, [isAuthenticated, segments, router]);

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <SafeAreaProvider>
          <StatusBar style={isDarkMode ? 'light' : 'dark'} />
          {Platform.OS === 'android' && SafeNavigationBar && (
            <SafeNavigationBar style={isDarkMode ? 'dark' : 'light'} />
          )}
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(auth)" options={{ headerShown: false }} />
            <Stack.Screen name="(app)" options={{ headerShown: false }} />
          </Stack>
          <ToastContainer />
        </SafeAreaProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
