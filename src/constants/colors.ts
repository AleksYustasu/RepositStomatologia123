export const Colors = {
  primary: '#2563EB',
  primaryLight: '#3B82F6',
  primaryDark: '#1D4ED8',
  primarySurface: '#EFF6FF',

  secondary: '#10B981',
  secondaryLight: '#34D399',
  secondaryDark: '#059669',
  secondarySurface: '#ECFDF5',

  accent: '#F59E0B',
  accentLight: '#FBBF24',
  accentDark: '#D97706',
  accentSurface: '#FFFBEB',

  background: '#FFFFFF',
  surface: '#F8FAFC',
  surfaceSecondary: '#F1F5F9',
  border: '#E2E8F0',
  borderLight: '#F1F5F9',

  text: '#1E293B',
  textSecondary: '#64748B',
  textTertiary: '#94A3B8',
  textInverse: '#FFFFFF',

  error: '#EF4444',
  errorLight: '#FEE2E2',
  success: '#22C55E',
  successLight: '#DCFCE7',
  warning: '#F59E0B',
  warningLight: '#FEF3C7',
  info: '#3B82F6',
  infoLight: '#DBEAFE',

  overlay: 'rgba(0, 0, 0, 0.5)',
  shadow: 'rgba(0, 0, 0, 0.08)',
  shadowDark: 'rgba(0, 0, 0, 0.16)',

  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',

  statusOnline: '#22C55E',
  statusBusy: '#F59E0B',
  statusOffline: '#94A3B8',

  star: '#F59E0B',
  starEmpty: '#E2E8F0',

  tabBarActive: '#2563EB',
  tabBarInactive: '#94A3B8',
  tabBarBackground: '#FFFFFF',

  cardShadow: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },

  cardShadowLarge: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 6,
  },
} as const;
