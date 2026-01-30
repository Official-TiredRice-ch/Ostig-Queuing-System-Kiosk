/**
 * Color theme configuration for the admin app
 * Provides consistent colors across light and dark modes
 */

import { Platform } from 'react-native';

const tintColorLight = '#0A7EA4';
const tintColorDark = '#7DD3FC';

export const Colors = {
  light: {
    text: '#11181C',
    background: '#FFFFFF',
    tint: tintColorLight,
    icon: '#687076',
    tabIconDefault: '#687076',
    tabIconSelected: tintColorLight,
    
    // Extended colors
    primary: '#0A7EA4',
    primaryHover: '#086B8A',
    secondary: '#6B7280',
    success: '#22C55E',
    successDark: '#15803D',
    danger: '#DC2626',
    dangerDark: '#B91C1C',
    warning: '#F59E0B',
    warningDark: '#B45309',
    
    // Backgrounds
    bgPrimary: '#F4F7FB',
    bgSecondary: '#FFFFFF',
    bgTertiary: '#F8FAFF',
    bgHover: '#E8F0FE',
    
    // Borders
    border: '#DDE6F4',
    borderLight: '#E8F0FE',
    borderHeavy: '#B8C8E4',
    
    // Text variants
    textMuted: '#6B7280',
    textSubtle: '#9CA3AF',
  },
  dark: {
    text: '#ECEDEE',
    background: '#151B23',
    tint: tintColorDark,
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: tintColorDark,
    
    // Extended colors
    primary: '#7DD3FC',
    primaryHover: '#38BDF8',
    secondary: '#9BA1A6',
    success: '#22C55E',
    successDark: '#15803D',
    danger: '#DC2626',
    dangerDark: '#B91C1C',
    warning: '#F59E0B',
    warningDark: '#B45309',
    
    // Backgrounds
    bgPrimary: '#0D1117',
    bgSecondary: '#151B23',
    bgTertiary: '#0B1220',
    bgHover: '#1A2332',
    
    // Borders
    border: '#263040',
    borderLight: '#1A2332',
    borderHeavy: '#3A4556',
    
    // Text variants
    textMuted: '#9BA1A6',
    textSubtle: '#6B7280',
  },
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
