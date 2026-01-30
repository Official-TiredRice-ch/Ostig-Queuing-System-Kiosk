/**
 * Centralized style constants for the admin app
 * Provides consistent spacing, sizing, colors, and typography
 */

import { StyleSheet } from 'react-native';
import { Colors } from './theme';

// Spacing scale
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

// Border radius scale
export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 999,
} as const;

// Font sizes
export const FontSize = {
  xs: 11,
  sm: 12,
  md: 13,
  base: 14,
  lg: 16,
  xl: 18,
  xxl: 20,
  xxxl: 24,
  title: 26,
  hero: 32,
} as const;

// Font weights
export const FontWeight = {
  normal: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
  extrabold: '800',
  black: '900',
} as const;

// Opacity values
export const Opacity = {
  disabled: 0.5,
  hover: 0.85,
  subtle: 0.75,
} as const;

// Common shadow styles
export const Shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
  },
} as const;

// Get themed colors helper
export const getThemedColors = (theme: 'light' | 'dark') => ({
  // Base colors
  bg: theme === 'dark' ? '#0D1117' : '#F4F7FB',
  card: theme === 'dark' ? '#151B23' : '#FFFFFF',
  border: theme === 'dark' ? '#263040' : '#DDE6F4',
  ink: Colors[theme].text,
  muted: theme === 'dark' ? '#9BA1A6' : '#6B7280',
  accent: theme === 'dark' ? '#7DD3FC' : '#0A7EA4',
  
  // Semantic colors
  primary: '#0A7EA4',
  primaryDark: '#086B8A',
  success: '#22C55E',
  successDark: '#15803D',
  danger: '#DC2626',
  dangerDark: '#B91C1C',
  warning: '#F59E0B',
  warningDark: '#B45309',
  
  // Background variants
  bgSubtle: theme === 'dark' ? '#0B1220' : '#F8FAFF',
  bgHover: theme === 'dark' ? '#1A2332' : '#E8F0FE',
  
  // Border variants
  borderLight: theme === 'dark' ? '#1A2332' : '#E8F0FE',
  borderHeavy: theme === 'dark' ? '#3A4556' : '#B8C8E4',
  
  // Overlay colors
  overlay: theme === 'dark' ? 'rgba(0, 0, 0, 0.7)' : 'rgba(0, 0, 0, 0.3)',
  overlayLight: theme === 'dark' ? 'rgba(0, 0, 0, 0.3)' : 'rgba(0, 0, 0, 0.1)',
});

// Common component styles
export const CommonStyles = StyleSheet.create({
  // Containers
  container: {
    width: '100%',
    maxWidth: 1400,
    alignSelf: 'center',
  },
  
  // Cards
  card: {
    borderWidth: 1,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
  },
  
  // Buttons
  button: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 1,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    minWidth: 80,
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  buttonText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.black,
  },
  
  // Pills
  pill: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 1,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
  },
  
  // Inputs
  input: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    fontSize: FontSize.base,
  },
  
  // Typography
  title: {
    fontSize: FontSize.title,
    lineHeight: 30,
    fontWeight: FontWeight.bold,
  },
  
  subtitle: {
    fontSize: FontSize.base,
    marginTop: 6,
  },
  
  label: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
  },
  
  // Layout
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  
  column: {
    flexDirection: 'column',
    gap: Spacing.sm,
  },
  
  // Spacing
  mt: {
    marginTop: Spacing.md,
  },
  
  mb: {
    marginBottom: Spacing.md,
  },
  
  mv: {
    marginVertical: Spacing.md,
  },
  
  mh: {
    marginHorizontal: Spacing.md,
  },
  
  pt: {
    paddingTop: Spacing.md,
  },
  
  pb: {
    paddingBottom: Spacing.md,
  },
  
  pv: {
    paddingVertical: Spacing.md,
  },
  
  ph: {
    paddingHorizontal: Spacing.md,
  },
});

// Responsive breakpoints
export const Breakpoints = {
  mobile: 420,
  tablet: 720,
  desktop: 980,
  wide: 1100,
} as const;

// Helper to get responsive padding
export const getResponsivePadding = (width: number) => {
  if (width < Breakpoints.mobile) return Spacing.md;
  return Spacing.lg;
};

// Helper to check if screen is wide
export const isWideScreen = (width: number) => width >= Breakpoints.wide;

// Helper to check if screen is narrow
export const isNarrowScreen = (width: number) => width < Breakpoints.tablet;
