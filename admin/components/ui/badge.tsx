import React from 'react';
import { StyleSheet, View, type ViewProps } from 'react-native';
import { ThemedText } from '../themed-text';
import { BorderRadius, FontSize, FontWeight, Spacing } from '@/constants/styles';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';

type BadgeVariant = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

interface BadgeProps extends Omit<ViewProps, 'style'> {
  label: string;
  variant?: BadgeVariant;
}

export function Badge({ label, variant = 'neutral', ...props }: BadgeProps) {
  const colorScheme = useColorScheme();
  const theme = colorScheme ?? 'light';

  const getVariantStyles = () => {
    switch (variant) {
      case 'success':
        return {
          backgroundColor: '#22C55E33',
          borderColor: Colors[theme].successDark,
          textColor: Colors[theme].successDark,
        };
      case 'warning':
        return {
          backgroundColor: '#F59E0B33',
          borderColor: Colors[theme].warningDark,
          textColor: Colors[theme].warningDark,
        };
      case 'danger':
        return {
          backgroundColor: '#DC262633',
          borderColor: Colors[theme].dangerDark,
          textColor: Colors[theme].dangerDark,
        };
      case 'info':
        return {
          backgroundColor: '#0A7EA433',
          borderColor: Colors[theme].primary,
          textColor: Colors[theme].primary,
        };
      case 'neutral':
        return {
          backgroundColor: theme === 'dark' ? '#263040' : '#F3F4F6',
          borderColor: Colors[theme].border,
          textColor: Colors[theme].text,
        };
    }
  };

  const variantStyles = getVariantStyles();

  return (
    <View
      {...props}
      style={[
        styles.badge,
        {
          backgroundColor: variantStyles.backgroundColor,
          borderColor: variantStyles.borderColor,
        },
      ]}>
      <ThemedText
        style={[styles.text, { color: variantStyles.textColor }]}
        numberOfLines={1}>
        {label}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: Spacing.xs + 2,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.black,
    textTransform: 'uppercase',
  },
});
