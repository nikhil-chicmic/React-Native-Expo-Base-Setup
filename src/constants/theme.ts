// ============================================================================
// Premium Color Tokens & Design System
// ============================================================================

export const COLORS = {
  // Brand Tones (Modern Indigo & Violet)
  primary: '#4F46E5', // Indigo 600
  primaryLight: '#818CF8', // Indigo 400
  primaryDark: '#3730A3', // Indigo 800
  secondary: '#8B5CF6', // Violet 500
  secondaryDark: '#6D28D9', // Violet 700

  // Neutral Grays (Harmonious Slate scale)
  slate50: '#F8FAFC',
  slate100: '#F1F5F9',
  slate200: '#E2E8F0',
  slate300: '#CBD5E1',
  slate400: '#94A3B8',
  slate500: '#64748B',
  slate600: '#475569',
  slate700: '#334155',
  slate800: '#1E293B',
  slate900: '#0F172A',
  slate950: '#020617',

  // Semantic Alerts
  success: '#10B981', // Emerald 500
  successBg: '#D1FAE5',
  error: '#EF4444', // Red 500
  errorBg: '#FEE2E2',
  warning: '#F59E0B', // Amber 500
  warningBg: '#FEF3C7',
  info: '#3B82F6', // Blue 500
  infoBg: '#DBEAFE',

  // Interactive Overlays
  overlay: 'rgba(15, 23, 42, 0.4)',
  cardBgLight: '#FFFFFF',
  cardBgDark: '#1E293B',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 48,
};

export const BORDER_RADIUS = {
  xs: 4,
  sm: 6,
  md: 8,
  lg: 12,
  xl: 16,
  xxl: 24,
  round: 9999,
};

export const TYPOGRAPHY = {
  fontFamily: {
    system: 'System',
  },
  fontSize: {
    tiny: 10,
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
    xxxl: 32,
    huge: 40,
  },
  lineHeight: {
    tight: 1.25,
    normal: 1.5,
    relaxed: 1.75,
  },
};

export const SHADOWS = {
  sm: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  lg: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 6,
  },
};

export const THEME = {
  light: {
    background: COLORS.slate50,
    surface: '#FFFFFF',
    text: COLORS.slate900,
    textSecondary: COLORS.slate500,
    border: COLORS.slate200,
    card: COLORS.cardBgLight,
  },
  dark: {
    background: COLORS.slate950,
    surface: COLORS.slate900,
    text: COLORS.slate50,
    textSecondary: COLORS.slate400,
    border: COLORS.slate800,
    card: COLORS.cardBgDark,
  },
};
