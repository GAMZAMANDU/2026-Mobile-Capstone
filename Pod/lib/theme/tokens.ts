// Pod Design System Tokens
// Black background, amber accent, serif typography

export const colors = {
  background: '#000000',
  surface: '#1a1a1a',
  cardLight: '#2a2a2a',
  cardDark: '#111111',

  // Accent
  amber: '#F5C900',
  amberDark: '#d4a100',
  amberLight: '#ffd940',

  // Status
  success: '#22c55e',
  successDark: '#16a34a',
  error: '#ef4444',
  errorDark: '#dc2626',

  // Neutrals
  gray50: '#f9fafb',
  gray100: '#f3f4f6',
  gray200: '#e5e7eb',
  gray300: '#d1d5db',
  gray400: '#9ca3af',
  gray500: '#6b7280',
  gray600: '#4b5563',
  gray700: '#374151',
  gray800: '#1f2937',
  gray900: '#111827',

  // Text
  textPrimary: '#ffffff',
  textSecondary: '#a0a0a0',
  textTertiary: '#666666',
};

export const typography = {
  // Serif headings: Instrument Serif / New York
  heading: {
    fontFamily: 'Instrument Serif',
    fontSize: 32,
    fontWeight: '400',
    lineHeight: 1.2,
    letterSpacing: -0.5,
  },
  subheading: {
    fontFamily: 'Instrument Serif',
    fontSize: 24,
    fontWeight: '400',
    lineHeight: 1.3,
  },
  body: {
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI"',
    fontSize: 16,
    fontWeight: '400',
    lineHeight: 1.5,
  },
  bodySmall: {
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI"',
    fontSize: 14,
    fontWeight: '400',
    lineHeight: 1.5,
  },
  caption: {
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI"',
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 1.4,
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const radius = {
  sm: 4,
  md: 8,
  lg: 12,
  pill: 24,
  full: 9999,
};

export const shadows = {
  none: 'none',
  // Pod design: minimal shadows, rely on color/tint
  sm: '0 1px 2px rgba(0, 0, 0, 0.1)',
  md: '0 4px 6px rgba(0, 0, 0, 0.15)',
};
