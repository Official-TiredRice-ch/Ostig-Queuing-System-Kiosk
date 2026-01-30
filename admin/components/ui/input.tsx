import React from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import { ThemedText } from '../themed-text';
import { BorderRadius, FontSize, Spacing } from '@/constants/styles';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
}

export function Input({ label, error, style, ...props }: InputProps) {
  const colorScheme = useColorScheme();
  const theme = colorScheme ?? 'light';

  return (
    <View style={styles.container}>
      {label && (
        <ThemedText style={styles.label}>{label}</ThemedText>
      )}
      <TextInput
        {...props}
        style={[
          styles.input,
          {
            borderColor: error ? Colors[theme].danger : Colors[theme].border,
            color: Colors[theme].text,
            backgroundColor: theme === 'dark' ? '#0B1220' : '#FFFFFF',
          },
          style,
        ]}
        placeholderTextColor={Colors[theme].textMuted}
      />
      {error && (
        <ThemedText style={[styles.error, { color: Colors[theme].danger }]}>
          {error}
        </ThemedText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.xs + 2,
  },
  label: {
    fontSize: FontSize.md,
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    fontSize: FontSize.base,
  },
  error: {
    fontSize: FontSize.sm,
    marginTop: Spacing.xs,
  },
});
