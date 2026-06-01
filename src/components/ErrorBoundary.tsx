import React, { Component, ErrorInfo, ReactNode } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Clipboard,
  Platform,
} from 'react-native';
import { AlertOctagon, RefreshCw, Copy, ChevronDown, ChevronRight } from 'lucide-react-native';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS } from '@/constants/theme';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  showDetails: boolean;
  copied: boolean;
}

export default class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
    showDetails: false,
    copied: false,
  };

  public static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({ errorInfo });
    // Proactively log to console for debugging
    console.error('⚠️ [Global Error Boundary caught exception]:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      showDetails: false,
      copied: false,
    });
  };

  private copyToClipboard = () => {
    const { error, errorInfo } = this.state;
    if (!error) return;

    const diagnosticPayload = `Application Crash Report:
Message: ${error.message}
Stack: ${error.stack}
Component Stack: ${errorInfo?.componentStack || 'N/A'}`;

    Clipboard.setString(diagnosticPayload);
    this.setState({ copied: true });
    setTimeout(() => this.setState({ copied: false }), 2000);
  };

  public render() {
    if (this.state.hasError) {
      const errorTitle = this.state.error?.name || 'Application Error';
      const errorMessage =
        this.state.error?.message || 'An unexpected JavaScript exception occurred.';

      return (
        <SafeAreaView style={styles.safeArea}>
          <ScrollView contentContainerStyle={styles.container}>
            {/* Warning visual indicator */}
            <View style={styles.header}>
              <View style={styles.iconCircle}>
                <AlertOctagon size={44} {...({ color: COLORS.error } as any)} />
              </View>
              <Text style={styles.title}>Something Went Wrong</Text>
              <Text style={styles.subtitle}>
                The application encountered a critical execution crash. Your local state remains
                safe.
              </Text>
            </View>

            {/* Error Message summary card */}
            <View style={styles.errorSummaryCard}>
              <Text style={styles.errorSummaryTitle}>{errorTitle}</Text>
              <Text style={styles.errorSummaryMessage}>{errorMessage}</Text>
            </View>

            {/* Actions triggers */}
            <View style={styles.actionsContainer}>
              <TouchableOpacity
                style={styles.retryButton}
                onPress={this.handleReset}
                activeOpacity={0.85}
              >
                <RefreshCw size={18} {...({ color: '#FFFFFF' } as any)} style={styles.buttonIcon} />
                <Text style={styles.retryButtonText}>Reload Application</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.copyButton}
                onPress={this.copyToClipboard}
                activeOpacity={0.85}
              >
                <Copy
                  size={18}
                  {...({ color: COLORS.slate700 } as any)}
                  style={styles.buttonIcon}
                />
                <Text style={styles.copyButtonText}>
                  {this.state.copied ? 'Copied!' : 'Copy Diagnostics'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Expandable Trace details */}
            <TouchableOpacity
              style={styles.detailsToggle}
              onPress={() => this.setState({ showDetails: !this.state.showDetails })}
              activeOpacity={0.7}
            >
              {this.state.showDetails ? (
                <ChevronDown
                  size={18}
                  {...({ color: COLORS.slate500 } as any)}
                  style={styles.toggleIcon}
                />
              ) : (
                <ChevronRight
                  size={18}
                  {...({ color: COLORS.slate500 } as any)}
                  style={styles.toggleIcon}
                />
              )}
              <Text style={styles.detailsToggleText}>View Diagnostic stack traces</Text>
            </TouchableOpacity>

            {this.state.showDetails && (
              <View style={styles.detailsBox}>
                <ScrollView horizontal style={styles.horizontalScroll}>
                  <Text style={styles.stackTrace}>
                    {this.state.error?.stack || 'No stack trace available.'}
                    {'\n\nComponent Stack:\n'}
                    {this.state.errorInfo?.componentStack || 'No component trace available.'}
                  </Text>
                </ScrollView>
              </View>
            )}
          </ScrollView>
        </SafeAreaView>
      );
    }

    return this.props.children;
  }
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.slate50,
  },
  container: {
    padding: SPACING.xl,
    alignItems: 'center',
    justifyContent: 'center',
    flexGrow: 1,
  },
  header: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
    paddingHorizontal: SPACING.md,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.errorBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.1)',
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.slate900,
    textAlign: 'center',
    marginBottom: SPACING.xs,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.slate500,
    textAlign: 'center',
    lineHeight: 20,
  },
  errorSummaryCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.slate200,
    padding: SPACING.lg,
    marginBottom: SPACING.xl,
    ...SHADOWS.sm,
  },
  errorSummaryTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.error,
    marginBottom: SPACING.xs,
    textTransform: 'uppercase',
  },
  errorSummaryMessage: {
    fontSize: 15,
    fontWeight: '500',
    color: COLORS.slate800,
    lineHeight: 22,
  },
  actionsContainer: {
    width: '100%',
    gap: SPACING.md,
    marginBottom: SPACING.xl,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.lg,
    paddingVertical: SPACING.lg,
    ...SHADOWS.md,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  copyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.slate200,
    borderRadius: BORDER_RADIUS.lg,
    paddingVertical: SPACING.lg,
  },
  copyButtonText: {
    color: COLORS.slate700,
    fontSize: 15,
    fontWeight: '600',
  },
  buttonIcon: {
    marginRight: SPACING.sm,
  },
  detailsToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    marginBottom: SPACING.sm,
  },
  toggleIcon: {
    marginRight: SPACING.xs,
  },
  detailsToggleText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.slate600,
  },
  detailsBox: {
    width: '100%',
    backgroundColor: COLORS.slate900,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.slate800,
  },
  horizontalScroll: {
    width: '100%',
  },
  stackTrace: {
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    fontSize: 11,
    color: COLORS.slate300,
    lineHeight: 16,
  },
});
