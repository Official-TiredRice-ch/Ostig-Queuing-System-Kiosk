import React from 'react';
import { Pressable, StyleSheet, type PressableProps } from 'react-native';
import { ThemedText } from '../themed-text';
import { BorderRadius, FontSize, FontWeight, Opacity, Spacing } from '@/constants/styles';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends Omit<PressableProps, 'style'> {
  label: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

export function Button({
  label,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  disabled,
  ...props
}: ButtonProps) {
  const colorScheme = useColorScheme();
  const theme = colorScheme ?? 'light';

  const getVariantStyles = () => {
    switch (variant) {
      case 'primary':
        return {
          backgroundColor: Colors[theme].primary,
          borderColor: Colors[theme].primary,
        };
      case 'secondary':
        return {
          backgroundColor: 'transparent',
          borderColor: theme === 'dark' ? '#263040' : '#DDE6F4',
        };
      case 'danger':
        return {
          backgroundColor: Colors[theme].danger,
          borderColor: Colors[theme].danger,
        };
      case 'ghost':
        return {
          backgroundColor: 'transparent',
          borderColor: 'transparent',
        };
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'sm':
        return {
          paddingHorizontal: Spacing.sm,
          paddingVertical: Spacing.xs + 2,
          minWidth: 60,
        };
      case 'md':
        return {
          paddingHorizontal: Spacing.md,
          paddingVertical: Spacing.sm + 1,
          minWidth: 80,
        };
      case 'lg':
        return {
          paddingHorizontal: Spacing.lg,
          paddingVertical: Spacing.md,
          minWidth: 100,
        };
    }
  };

  const textColor =
    variant === 'primary' || variant === 'danger'
      ? '#FFFFFF'
      : Colors[theme].text;

  return (
    <Pressable
      {...props}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        getVariantStyles(),
        getSizeStyles(),
        fullWidth && styles.fullWidth,
        disabled && styles.disabled,
        pressed && !disabled && { opacity: Opacity.hover },
      ]}
      accessibilityRole="button">
      <ThemedText
        style={[
          styles.text,
          { color: textColor },
          disabled && { opacity: Opacity.disabled },
        ]}
        numberOfLines={1}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.black,
  },
  fullWidth: {
    width: '100%',
  },
  disabled: {
    opacity: Opacity.disabled,
  },
});
