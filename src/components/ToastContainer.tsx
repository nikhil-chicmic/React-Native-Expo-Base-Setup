import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Platform,
  useColorScheme,
  Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Info, CheckCircle2, AlertOctagon, AlertTriangle, X } from 'lucide-react-native';
import { useToastStore } from '@/store/useToastStore';
import { useAppStore } from '@/store/useAppStore';
import { BORDER_RADIUS, SHADOWS, SPACING } from '@/constants/theme';

const { width } = Dimensions.get('window');
const IS_LARGE_SCREEN = width > 500;

export default function ToastContainer() {
  const insets = useSafeAreaInsets();
  const systemScheme = useColorScheme();
  const { toast, hideToast } = useToastStore();
  const { themePreference } = useAppStore();

  const isDarkMode =
    themePreference === 'dark' || (themePreference === 'system' && systemScheme === 'dark');

  // Persistent animation values created safely using useState lazy initializers
  const [slideAnim] = useState(() => new Animated.Value(-150));
  const [opacityAnim] = useState(() => new Animated.Value(0));
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const dismissToast = useCallback(() => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: -150,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start(() => {
      hideToast();
    });
  }, [slideAnim, opacityAnim, hideToast]);

  useEffect(() => {
    if (toast) {
      // Clear previous timer if any
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }

      // Smooth slide-in and fade-in animation
      Animated.parallel([
        Animated.spring(slideAnim, {
          toValue: 0,
          useNativeDriver: true,
          tension: 80,
          friction: 12,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();

      // Automatically hide the notification if duration is set
      if (toast.duration && toast.duration > 0) {
        timerRef.current = setTimeout(() => {
          dismissToast();
        }, toast.duration);
      }
    } else {
      // Trigger slide out
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: -150,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start();
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [toast, slideAnim, opacityAnim, dismissToast]);

  if (!toast) return null;

  // Status configuration definitions
  const statusConfigs = {
    info: {
      leftBorder: '#0077E6',
      iconColor: '#0077E6',
      icon: Info,
      bgLight: '#FFFFFF',
      bgDark: '#0B1E33',
      titleLight: '#0077E6',
      borderLight: '#E2E8F0',
      borderDark: 'rgba(0, 119, 230, 0.2)',
    },
    success: {
      leftBorder: '#10B981',
      iconColor: '#10B981',
      icon: CheckCircle2,
      bgLight: '#FFFFFF',
      bgDark: '#062E1B',
      titleLight: '#15803D',
      borderLight: '#E2E8F0',
      borderDark: 'rgba(16, 185, 129, 0.2)',
    },
    warning: {
      leftBorder: '#EF4444',
      iconColor: '#EF4444',
      icon: AlertOctagon,
      bgLight: '#FFFFFF',
      bgDark: '#2D0B0F',
      titleLight: '#B91C1C',
      borderLight: '#E2E8F0',
      borderDark: 'rgba(239, 68, 68, 0.2)',
    },
    important: {
      leftBorder: '#F59E0B',
      iconColor: '#F59E0B',
      icon: AlertTriangle,
      bgLight: '#FFFFFF',
      bgDark: '#2A1A04',
      titleLight: '#C2410C',
      borderLight: '#E2E8F0',
      borderDark: 'rgba(245, 158, 11, 0.2)',
    },
  };

  const currentConfig = statusConfigs[toast.type];
  const IconComponent = currentConfig.icon;

  const dynamicStyles = {
    container: {
      backgroundColor: isDarkMode ? currentConfig.bgDark : currentConfig.bgLight,
      borderLeftColor: currentConfig.leftBorder,
      borderColor: isDarkMode ? currentConfig.borderDark : currentConfig.borderLight,
    },
    title: {
      color: isDarkMode ? '#FFFFFF' : currentConfig.titleLight,
    },
    description: {
      color: isDarkMode ? '#94A3B8' : '#64748B',
    },
    closeButton: {
      color: isDarkMode ? '#475569' : '#94A3B8',
    },
    primaryButton: {
      backgroundColor: currentConfig.leftBorder,
    },
    secondaryButton: {
      borderColor: isDarkMode ? 'rgba(255, 255, 255, 0.15)' : '#E2E8F0',
    },
    secondaryButtonText: {
      color: isDarkMode ? '#E2E8F0' : '#475569',
    },
  };

  const handleActionPress = (actionFn: () => void) => {
    actionFn();
    dismissToast();
  };

  return (
    <Animated.View
      style={[
        styles.overlay,
        {
          paddingTop: Math.max(insets.top, SPACING.lg),
          transform: [{ translateY: slideAnim }],
          opacity: opacityAnim,
        },
      ]}
      pointerEvents="box-none"
    >
      <View style={[styles.container, dynamicStyles.container]}>
        {/* Left vertical status border & Icon indicator */}
        <View style={styles.iconContainer}>
          <IconComponent size={22} {...({ color: currentConfig.iconColor } as any)} />
        </View>

        {/* Middle Notification Info */}
        <View style={styles.contentContainer}>
          <Text style={[styles.title, dynamicStyles.title]}>{toast.title}</Text>
          {toast.description && (
            <Text style={[styles.description, dynamicStyles.description]}>{toast.description}</Text>
          )}

          {/* Action buttons (only displayed for Snackbar style variants) */}
          {toast.style === 'snackbar' && (toast.primaryAction || toast.secondaryAction) && (
            <View style={styles.actionsRow}>
              {toast.primaryAction && (
                <TouchableOpacity
                  style={[styles.primaryButton, dynamicStyles.primaryButton]}
                  onPress={() => handleActionPress(toast.primaryAction!.onPress)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.primaryButtonText}>{toast.primaryAction.label}</Text>
                </TouchableOpacity>
              )}
              {toast.secondaryAction && (
                <TouchableOpacity
                  style={[styles.secondaryButton, dynamicStyles.secondaryButton]}
                  onPress={() => handleActionPress(toast.secondaryAction!.onPress)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.secondaryButtonText, dynamicStyles.secondaryButtonText]}>
                    {toast.secondaryAction.label}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>

        {/* Right close button */}
        <TouchableOpacity
          onPress={dismissToast}
          style={styles.closeButtonContainer}
          hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
          activeOpacity={0.7}
        >
          <X size={16} {...({ color: dynamicStyles.closeButton.color } as any)} />
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 9999,
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
  },
  container: {
    width: IS_LARGE_SCREEN ? 450 : '100%',
    flexDirection: 'row',
    borderRadius: BORDER_RADIUS.lg,
    borderLeftWidth: 4,
    borderWidth: 1,
    padding: SPACING.lg,
    ...SHADOWS.lg,
    ...Platform.select({
      web: {
        shadowOpacity: 0.12,
        shadowRadius: 10,
        elevation: 6,
      },
    }),
  },
  iconContainer: {
    justifyContent: 'flex-start',
    paddingTop: 2,
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: SPACING.md,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 18,
    marginBottom: 4,
  },
  description: {
    fontSize: 13,
    fontWeight: '400',
    lineHeight: 16,
  },
  closeButtonContainer: {
    justifyContent: 'flex-start',
    paddingTop: 2,
    paddingLeft: SPACING.xs,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.md,
  },
  primaryButton: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    marginRight: SPACING.sm,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  secondaryButton: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    backgroundColor: 'transparent',
  },
  secondaryButtonText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
