import { Platform } from 'react-native';

export const FontFamily = {
  regular: Platform.select({
    ios: 'System',
    android: 'Roboto',
    default: 'System',
  }),
  medium: Platform.select({
    ios: 'System',
    android: 'Roboto',
    default: 'System',
  }),
  bold: Platform.select({
    ios: 'System',
    android: 'Roboto',
    default: 'System',
  }),
  cjk: Platform.select({
    ios: 'PingFang SC',
    android: 'Noto Sans CJK SC',
    default: 'Noto Sans SC',
  }),
  cjkTraditional: Platform.select({
    ios: 'PingFang TC',
    android: 'Noto Sans CJK TC',
    default: 'Noto Sans TC',
  }),
  arabic: Platform.select({
    ios: 'Geeza Pro',
    android: 'Noto Naskh Arabic',
    default: 'Noto Naskh Arabic',
  }),
} as const;

export const FontSize = {
  xs: 10,
  sm: 12,
  md: 14,
  base: 16,
  lg: 18,
  xl: 20,
  '2xl': 24,
  '3xl': 28,
  '4xl': 32,
  '5xl': 40,
} as const;

export const FontWeight = {
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
  extrabold: '800' as const,
};

export const LineHeight = {
  tight: 1.2,
  normal: 1.4,
  relaxed: 1.6,
  loose: 1.8,
} as const;

export const getCJKFontFamily = (language: string): string => {
  if (language === 'zh-Hans') return FontFamily.cjk;
  if (language === 'zh-Hant') return FontFamily.cjkTraditional;
  if (language === 'ar') return FontFamily.arabic;
  return FontFamily.regular;
};
