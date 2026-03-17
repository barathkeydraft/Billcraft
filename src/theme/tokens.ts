import { Platform } from 'react-native';

export const colors = {
  backgroundCanvas: '#eeeadf',
  backgroundPanel: '#e4dccd',
  backgroundElevated: '#f7f1e7',
  surfaceLight: '#fffaf1',
  surfaceLightAlt: '#f3ecde',
  surfaceDark: '#17151f',
  surfaceDarkAlt: '#24212f',
  accentSaffron: '#f3a712',
  accentSaffronSoft: '#ffd16b',
  accentLime: '#d8f542',
  accentTeal: '#2bc4b3',
  accentTealSoft: '#83ebdd',
  statusPaid: '#1da86d',
  statusIssued: '#f2a60f',
  statusPartial: '#6f4ef6',
  statusOverdue: '#d6483f',
  statusDraft: '#6d7182',
  gstNeutral: '#d3c7b3',
  inkPrimary: '#17151f',
  inkMuted: '#6c6978',
  inkInverse: '#fffaf1',
  borderSoft: '#d2c7b8',
  borderStrong: '#2e2a38',
  white: '#ffffff',
  black: '#000000',
  shadow: '#15131a',
  background: '#eeeadf',
  backgroundMuted: '#e4dccd',
  surface: '#fffaf1',
  surfaceAlt: '#f3ecde',
  text: '#17151f',
  textMuted: '#6c6978',
  border: '#d2c7b8',
  saffron: '#f3a712',
  saffronSoft: '#ffd16b',
  teal: '#2bc4b3',
  tealSoft: '#83ebdd',
  success: '#1da86d',
  danger: '#d6483f',
  warning: '#f2a60f',
};

export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 28,
  xxl: 36,
  xxxl: 48,
};

export const radii = {
  xs: 8,
  sm: 12,
  md: 18,
  lg: 26,
  xl: 34,
  pill: 999,
};

export const typography = {
  display: Platform.select({
    ios: 'System',
    android: 'sans-serif-condensed',
    default: 'System',
  }),
  body: Platform.select({
    ios: 'System',
    android: 'sans-serif',
    default: 'System',
  }),
  mono: Platform.select({
    ios: 'SpaceMono',
    android: 'monospace',
    default: 'monospace',
  }),
};

export const fontSizes = {
  caption: 12,
  label: 13,
  body: 15,
  bodyLarge: 17,
  title: 28,
  hero: 38,
};

export const shadows = {
  card: {
    shadowColor: colors.shadow,
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 10 },
    elevation: 4,
  },
  hero: {
    shadowColor: colors.shadow,
    shadowOpacity: 0.16,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 18 },
    elevation: 10,
  },
};
