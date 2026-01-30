import React from 'react';
import { StyleSheet, View, type ViewProps } from 'react-native';
import { BorderRadius, Spacing } from '@/constants/styles';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';

interface CardProps extends ViewProps {
  children: React.ReactNode;
  padding?: keyof typeof Spacing;
}

export function Card({ children, padding = 'md', style, ...props }: CardProps) {
  const colorScheme = useColorScheme();
  const theme = colorScheme ?? 'light';

  return (
    <View
      {...props}
      style={[
        styles.card,
        {
          backgroundColor: theme === 'dark' ? '#151B23' : '#FFFFFF',
          borderColor: Colors[theme].border,
          padding: Spacing[padding],
        },
        style,
      ]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: BorderRadius.lg,
  },
});
