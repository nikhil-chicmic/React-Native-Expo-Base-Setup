import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Clipboard,
} from 'react-native';
import { useAppStore } from '@/store/useAppStore';
import { useToastStore } from '@/store/useToastStore';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS, TYPOGRAPHY } from '@/constants/theme';

let Notifications: typeof import('expo-notifications') | null = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  Notifications = require('expo-notifications');
} catch {
  // Graceful fallback: native module not linked
}

export default function AppHome() {
  const { user, logout, themePreference, setThemePreference, pushToken } = useAppStore();
  const { showToast } = useToastStore();
  const [triggerCrash, setTriggerCrash] = useState(false);

  if (triggerCrash) {
    throw new Error('Simulated JavaScript exception crash triggered inside AppHome!');
  }

  const handleCopyToken = () => {
    if (pushToken) {
      Clipboard.setString(pushToken);
      showToast({
        type: 'success',
        title: 'Token Copied!',
        description: 'Expo Push Token successfully copied to system clipboard.',
      });
    } else {
      showToast({
        type: 'warning',
        title: 'No Token Found',
        description: 'Please run on a physical device with a valid EAS Project ID config.',
      });
    }
  };

  const handleSendMockNotification = async () => {
    if (!Notifications) {
      showToast({
        type: 'warning',
        title: 'Native Module Missing',
        description:
          'Native push notifications module is not linked or compiled in this environment.',
      });
      return;
    }

    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '🎉 Push Notification Success!',
          body: 'This is a premium, real-time push notification delivered on your device!',
          data: { mockData: 'Antigravity rocks!' },
        },
        trigger: null, // deliver instantly
      });
      showToast({
        type: 'info',
        title: 'Mock Push Scheduled',
        description: 'Scheduling native push notification to deliver instantly...',
      });
    } catch {
      showToast({
        type: 'warning',
        title: 'Failed to Schedule',
        description: 'Ensure notification permissions are granted on your device.',
      });
    }
  };

  const handleSignOut = () => {
    logout();
    showToast({
      type: 'info',
      title: 'Signed out successfully',
      description: 'Your secure session has been cleared from local MMKV storage.',
    });
  };

  const toggleTheme = () => {
    const nextTheme = themePreference === 'light' ? 'dark' : 'light';
    setThemePreference(nextTheme);
    showToast({
      type: 'success',
      title: `Theme changed to ${nextTheme}`,
      description: `Interface layout successfully adapted to your preferences.`,
    });
  };

  const currentThemeLabel = themePreference.charAt(0).toUpperCase() + themePreference.slice(1);
  const isDarkMode = themePreference === 'dark';

  // Dynamic style mappings for high-fidelity dark mode
  const dynamicStyles = {
    safeArea: {
      backgroundColor: isDarkMode ? COLORS.slate950 : COLORS.slate50,
    },
    headerTitle: {
      color: isDarkMode ? '#FFFFFF' : COLORS.slate900,
    },
    sectionHeader: {
      color: isDarkMode ? '#FFFFFF' : COLORS.slate900,
    },
    card: {
      backgroundColor: isDarkMode ? COLORS.slate900 : '#FFFFFF',
      borderColor: isDarkMode ? COLORS.slate800 : COLORS.slate100,
    },
    cardTitle: {
      color: isDarkMode ? '#FFFFFF' : COLORS.slate900,
    },
    profileValue: {
      color: isDarkMode ? COLORS.slate200 : COLORS.slate800,
    },
    divider: {
      backgroundColor: isDarkMode ? COLORS.slate800 : COLORS.slate100,
    },
    themeBadge: {
      backgroundColor: isDarkMode ? COLORS.slate800 : COLORS.slate100,
      borderColor: isDarkMode ? COLORS.slate700 : COLORS.slate200,
    },
    themeText: {
      color: isDarkMode ? COLORS.slate200 : COLORS.slate700,
    },
    statCard: {
      backgroundColor: isDarkMode ? COLORS.slate900 : '#FFFFFF',
      borderColor: isDarkMode ? COLORS.slate800 : COLORS.slate100,
    },
    statValue: {
      color: isDarkMode ? COLORS.primaryLight : COLORS.primary,
    },
    demoButton: {
      backgroundColor: isDarkMode ? COLORS.slate800 : COLORS.slate50,
      borderColor: isDarkMode ? COLORS.slate700 : COLORS.slate200,
    },
    demoButtonText: {
      color: isDarkMode ? '#FFFFFF' : COLORS.slate800,
    },
    crashButton: {
      backgroundColor: isDarkMode ? 'rgba(239, 68, 68, 0.1)' : COLORS.errorBg,
      borderColor: isDarkMode ? 'rgba(239, 68, 68, 0.3)' : 'rgba(239, 68, 68, 0.2)',
    },
    pushTokenContainer: {
      backgroundColor: isDarkMode ? COLORS.slate950 : COLORS.slate50,
      borderColor: isDarkMode ? COLORS.slate800 : COLORS.slate200,
    },
    pushTokenText: {
      color: isDarkMode ? COLORS.slate300 : COLORS.slate600,
    },
  };

  return (
    <SafeAreaView style={[styles.safeArea, dynamicStyles.safeArea]}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Header Block */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerWelcome}>Welcome back 👋</Text>
            <Text style={[styles.headerTitle, dynamicStyles.headerTitle]}>
              {user?.firstName || 'Developer'}
            </Text>
          </View>
          <TouchableOpacity
            style={[styles.themeBadge, dynamicStyles.themeBadge]}
            onPress={toggleTheme}
            activeOpacity={0.8}
          >
            <Text style={[styles.themeText, dynamicStyles.themeText]}>🎨 {currentThemeLabel}</Text>
          </TouchableOpacity>
        </View>

        {/* Profile Card */}
        <View style={[styles.card, dynamicStyles.card]}>
          <Text style={[styles.cardTitle, dynamicStyles.cardTitle]}>Authenticated Profile</Text>
          <Text style={styles.cardSubtitle}>
            Secure session tokens are actively persisted in C++ MMKV Storage.
          </Text>

          <View style={[styles.divider, dynamicStyles.divider]} />

          <View style={styles.profileRow}>
            <Text style={styles.profileLabel}>User ID</Text>
            <Text style={[styles.profileValue, dynamicStyles.profileValue]}>{user?.id}</Text>
          </View>
          <View style={styles.profileRow}>
            <Text style={styles.profileLabel}>Name</Text>
            <Text style={[styles.profileValue, dynamicStyles.profileValue]}>
              {user?.firstName} {user?.lastName}
            </Text>
          </View>
          <View style={styles.profileRow}>
            <Text style={styles.profileLabel}>Email</Text>
            <Text style={[styles.profileValue, dynamicStyles.profileValue]}>{user?.email}</Text>
          </View>
          <View style={styles.profileRow}>
            <Text style={styles.profileLabel}>Created At</Text>
            <Text style={[styles.profileValue, dynamicStyles.profileValue]}>
              {user?.createdAt?.split('T')[0]}
            </Text>
          </View>
        </View>

        {/* Telemetry Grid */}
        <Text style={[styles.sectionHeader, dynamicStyles.sectionHeader]}>
          Boilerplate Diagnostics
        </Text>
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, dynamicStyles.statCard]}>
            <Text style={[styles.statValue, dynamicStyles.statValue]}>🚀 SDK 56</Text>
            <Text style={styles.statLabel}>Expo Version</Text>
          </View>
          <View style={[styles.statCard, dynamicStyles.statCard]}>
            <Text style={[styles.statValue, dynamicStyles.statValue]}>⚡ C++ MMKV</Text>
            <Text style={styles.statLabel}>Zustand Adapter</Text>
          </View>
        </View>

        <View style={[styles.statsGrid, { marginTop: SPACING.md }]}>
          <View style={[styles.statCard, dynamicStyles.statCard]}>
            <Text style={[styles.statValue, dynamicStyles.statValue]}>🛡️ Zod Safe</Text>
            <Text style={styles.statLabel}>Env Configs</Text>
          </View>
          <View style={[styles.statCard, dynamicStyles.statCard]}>
            <Text style={[styles.statValue, dynamicStyles.statValue]}>🧪 Jest OK</Text>
            <Text style={styles.statLabel}>Unit Tests</Text>
          </View>
        </View>

        {/* Interactive Demos */}
        <Text style={[styles.sectionHeader, dynamicStyles.sectionHeader]}>Interactive Demos</Text>
        <View style={[styles.card, dynamicStyles.card]}>
          <Text style={[styles.cardTitle, dynamicStyles.cardTitle]}>Toast & Snackbar Previews</Text>
          <Text style={styles.cardSubtitle}>
            Test our light & dark responsive statuses exactly matching design guidelines.
          </Text>

          <View style={styles.demoButtonGrid}>
            <TouchableOpacity
              style={[styles.demoButton, dynamicStyles.demoButton, { borderLeftColor: '#0077E6' }]}
              onPress={() =>
                showToast({
                  type: 'info',
                  title: 'Info toast message',
                  description: 'Toast message description containing helpful information.',
                })
              }
              activeOpacity={0.8}
            >
              <Text style={[styles.demoButtonText, dynamicStyles.demoButtonText]}>Info Toast</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.demoButton, dynamicStyles.demoButton, { borderLeftColor: '#10B981' }]}
              onPress={() =>
                showToast({
                  type: 'success',
                  title: 'Success toast message',
                  description: 'Toast message description confirming action success.',
                })
              }
              activeOpacity={0.8}
            >
              <Text style={[styles.demoButtonText, dynamicStyles.demoButtonText]}>
                Success Toast
              </Text>
            </TouchableOpacity>
          </View>

          <View style={[styles.demoButtonGrid, { marginTop: SPACING.sm }]}>
            <TouchableOpacity
              style={[styles.demoButton, dynamicStyles.demoButton, { borderLeftColor: '#EF4444' }]}
              onPress={() =>
                showToast({
                  type: 'warning',
                  style: 'snackbar',
                  title: 'Warning snack bar message',
                  description: 'This is a warning notification with responsive action buttons.',
                  primaryAction: {
                    label: 'Primary action',
                    onPress: () =>
                      showToast({
                        type: 'info',
                        title: 'Primary clicked!',
                        description: 'You completed the primary task flow.',
                      }),
                  },
                  secondaryAction: {
                    label: 'Secondary action',
                    onPress: () =>
                      showToast({
                        type: 'info',
                        title: 'Secondary clicked!',
                        description: 'You toggled the fallback task flow.',
                      }),
                  },
                })
              }
              activeOpacity={0.8}
            >
              <Text style={[styles.demoButtonText, dynamicStyles.demoButtonText]}>
                Warning Snackbar
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.demoButton, dynamicStyles.demoButton, { borderLeftColor: '#F59E0B' }]}
              onPress={() =>
                showToast({
                  type: 'important',
                  style: 'snackbar',
                  title: 'Important snack bar message',
                  description: 'This is an important alert that needs developer visibility.',
                  primaryAction: {
                    label: 'Accept',
                    onPress: () =>
                      showToast({
                        type: 'success',
                        title: 'Accepted Important Alert',
                        description: 'Action approved successfully.',
                      }),
                  },
                  secondaryAction: {
                    label: 'Cancel',
                    onPress: () =>
                      showToast({
                        type: 'info',
                        title: 'Cancelled Alert',
                        description: 'Action rejected successfully.',
                      }),
                  },
                })
              }
              activeOpacity={0.8}
            >
              <Text style={[styles.demoButtonText, dynamicStyles.demoButtonText]}>
                Important Snackbar
              </Text>
            </TouchableOpacity>
          </View>

          <View style={[styles.divider, dynamicStyles.divider, { marginVertical: SPACING.lg }]} />

          <Text style={[styles.cardTitle, dynamicStyles.cardTitle]}>Production Crash Testing</Text>
          <Text style={styles.cardSubtitle}>
            Trigger a JavaScript-level exception to test our Global Error Boundary recovery screen.
          </Text>
          <TouchableOpacity
            style={[styles.crashButton, dynamicStyles.crashButton]}
            onPress={() => setTriggerCrash(true)}
            activeOpacity={0.85}
          >
            <Text style={styles.crashButtonText}>Simulate JS Error Exception</Text>
          </TouchableOpacity>
        </View>

        {/* Push Notification Card */}
        <Text style={[styles.sectionHeader, dynamicStyles.sectionHeader]}>Push Notifications</Text>
        <View style={[styles.card, dynamicStyles.card]}>
          <Text style={[styles.cardTitle, dynamicStyles.cardTitle]}>Push Notification Engine</Text>
          <Text style={styles.cardSubtitle}>
            Full permissions flow, automatic token registration, and native system tray delivery.
          </Text>

          <View style={styles.profileRow}>
            <Text style={styles.profileLabel}>Permission Status</Text>
            <View
              style={[
                styles.statusBadge,
                pushToken ? styles.statusBadgeActive : styles.statusBadgeInactive,
              ]}
            >
              <Text
                style={[
                  styles.statusBadgeText,
                  pushToken ? styles.statusBadgeTextActive : styles.statusBadgeTextInactive,
                ]}
              >
                {pushToken ? '🟢 Granted' : '⚪ Undetermined / Simulator'}
              </Text>
            </View>
          </View>

          <View style={[styles.divider, dynamicStyles.divider]} />

          <Text style={[styles.profileLabel, { marginBottom: 6 }]}>Expo Push Token</Text>
          <View style={[styles.pushTokenContainer, dynamicStyles.pushTokenContainer]}>
            <Text
              numberOfLines={1}
              ellipsizeMode="middle"
              style={[styles.pushTokenText, dynamicStyles.pushTokenText]}
            >
              {pushToken || 'No token registered (Requires physical device)'}
            </Text>
            {pushToken && (
              <TouchableOpacity
                style={styles.copyButton}
                onPress={handleCopyToken}
                activeOpacity={0.7}
              >
                <Text style={styles.copyButtonText}>📋 Copy</Text>
              </TouchableOpacity>
            )}
          </View>

          <TouchableOpacity
            style={[
              styles.demoButton,
              dynamicStyles.demoButton,
              { marginTop: SPACING.md, borderLeftColor: COLORS.primary },
            ]}
            onPress={handleSendMockNotification}
            activeOpacity={0.8}
          >
            <Text style={[styles.demoButtonText, dynamicStyles.demoButtonText]}>
              🔔 Trigger Mock Push Notification
            </Text>
          </TouchableOpacity>
        </View>

        {/* Sign Out Button */}
        <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut} activeOpacity={0.85}>
          <Text style={styles.signOutButtonText}>Sign Out Securely</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    padding: SPACING.xl,
    paddingBottom: SPACING.huge,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xxl,
    marginTop: SPACING.sm,
  },
  headerWelcome: {
    fontSize: TYPOGRAPHY?.fontSize?.sm || 14,
    color: COLORS.slate500,
    fontWeight: '500',
  },
  headerTitle: {
    fontSize: TYPOGRAPHY?.fontSize?.xxl || 24,
    fontWeight: '700',
  },
  themeBadge: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.round,
    borderWidth: 1,
  },
  themeText: {
    fontSize: TYPOGRAPHY?.fontSize?.xs || 12,
    fontWeight: '600',
  },
  card: {
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.xl,
    ...SHADOWS.md,
    borderWidth: 1,
  },
  cardTitle: {
    fontSize: TYPOGRAPHY?.fontSize?.lg || 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: TYPOGRAPHY?.fontSize?.xs || 12,
    color: COLORS.slate500,
    lineHeight: 16,
    marginBottom: SPACING.lg,
  },
  divider: {
    height: 1,
    marginBottom: SPACING.md,
  },
  profileRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
  },
  profileLabel: {
    fontSize: TYPOGRAPHY?.fontSize?.sm || 14,
    color: COLORS.slate500,
    fontWeight: '500',
  },
  profileValue: {
    fontSize: TYPOGRAPHY?.fontSize?.sm || 14,
    fontWeight: '600',
  },
  sectionHeader: {
    fontSize: TYPOGRAPHY?.fontSize?.md || 16,
    fontWeight: '700',
    marginTop: SPACING.xxxl,
    marginBottom: SPACING.md,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statCard: {
    flex: 1,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginHorizontal: 4,
    borderWidth: 1,
    ...SHADOWS.sm,
  },
  statValue: {
    fontSize: TYPOGRAPHY?.fontSize?.md || 16,
    fontWeight: '700',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 10,
    color: COLORS.slate400,
    fontWeight: '500',
  },
  demoButtonGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  demoButton: {
    flex: 1,
    borderWidth: 1,
    borderLeftWidth: 4,
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  demoButtonText: {
    fontSize: 11,
    fontWeight: '700',
  },
  crashButton: {
    borderWidth: 1,
    borderRadius: BORDER_RADIUS.lg,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    marginTop: SPACING.sm,
  },
  crashButtonText: {
    color: COLORS.error,
    fontSize: 13,
    fontWeight: '700',
  },
  signOutButton: {
    backgroundColor: COLORS.error,
    borderRadius: BORDER_RADIUS.lg,
    paddingVertical: SPACING.lg,
    alignItems: 'center',
    marginTop: SPACING.huge,
    ...SHADOWS.sm,
  },
  signOutButtonText: {
    color: '#FFFFFF',
    fontSize: TYPOGRAPHY?.fontSize?.md || 16,
    fontWeight: '700',
  },
  statusBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusBadgeActive: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
  },
  statusBadgeInactive: {
    backgroundColor: 'rgba(100, 116, 139, 0.1)',
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  statusBadgeTextActive: {
    color: '#10B981',
  },
  statusBadgeTextInactive: {
    color: COLORS.slate500,
  },
  pushTokenContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    marginTop: 4,
  },
  pushTokenText: {
    fontSize: 12,
    flex: 1,
    marginRight: SPACING.sm,
  },
  copyButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.sm,
  },
  copyButtonText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
});
