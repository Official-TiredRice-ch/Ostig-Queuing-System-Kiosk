import React from 'react';
import { StyleSheet, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { getThemedColors, Spacing, BorderRadius, FontSize, FontWeight } from '@/constants/styles';

interface StatsCardProps {
  title: string;
  stats: Array<{
    label: string;
    value: string | number;
  }>;
}

export function StatsCard({ title, stats }: StatsCardProps) {
  const colorScheme = useColorScheme();
  const theme = colorScheme ?? 'light';
  const palette = getThemedColors(theme);

  return (
    <Card>
      <ThemedText type="subtitle" style={styles.title}>
        {title}
      </ThemedText>

      <View style={styles.statsGrid}>
        {stats.map((stat, index) => (
          <View
            key={index}
            style={[
              styles.statItem,
              {
                backgroundColor: palette.bgSubtle,
                borderColor: palette.border,
              },
            ]}>
            <ThemedText style={[styles.statLabel, { color: palette.muted }]}>
              {stat.label}
            </ThemedText>
            <ThemedText style={[styles.statValue, { color: palette.accent }]}>
              {stat.value}
            </ThemedText>
          </View>
        ))}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  title: {
    marginBottom: Spacing.md,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  statItem: {
    flex: 1,
    minWidth: 140,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    padding: Spacing.md,
  },
  statLabel: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    marginBottom: Spacing.xs,
  },
  statValue: {
    fontSize: FontSize.xxxl,
    fontWeight: FontWeight.black,
  },
});
