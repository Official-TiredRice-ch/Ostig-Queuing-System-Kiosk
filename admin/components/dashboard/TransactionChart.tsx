import React from 'react';
import { StyleSheet, View, Pressable } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { getThemedColors, Spacing, BorderRadius, FontSize, FontWeight } from '@/constants/styles';

interface TransactionChartProps {
  data: number[];
  labels?: string[];
  mode: 'Hour' | 'Date' | 'Month';
  onModeChange: (mode: 'Hour' | 'Date' | 'Month') => void;
}

export function TransactionChart({ data, labels, mode, onModeChange }: TransactionChartProps) {
  const colorScheme = useColorScheme();
  const theme = colorScheme ?? 'light';
  const palette = getThemedColors(theme);

  const maxValue = Math.max(1, ...data);

  return (
    <Card>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <ThemedText type="subtitle">Hourly Transactions</ThemedText>
          <ThemedText style={[styles.subtitle, { color: palette.muted }]}>
            Transaction activity over time
          </ThemedText>
        </View>

        <View style={[styles.segmentedControl, { borderColor: palette.border }]}>
          {(['Hour', 'Date', 'Month'] as const).map((option) => (
            <Pressable
              key={option}
              onPress={() => onModeChange(option)}
              style={[
                styles.segment,
                option === mode && [styles.segmentActive, { backgroundColor: palette.primary }],
              ]}>
              <ThemedText
                style={[
                  styles.segmentText,
                  option === mode && { color: '#FFFFFF' },
                ]}>
                {option}
              </ThemedText>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={[styles.chartContainer, { backgroundColor: palette.bgSubtle, borderColor: palette.border }]}>
        <View style={styles.chartGrid}>
          {data.map((value, index) => {
            const height = (value / maxValue) * 100;
            return (
              <View key={index} style={styles.barContainer}>
                <View style={styles.barWrapper}>
                  <View
                    style={[
                      styles.bar,
                      {
                        height: `${height}%`,
                        backgroundColor: palette.primary,
                      },
                    ]}
                  />
                </View>
                {labels && labels[index] && (
                  <ThemedText style={[styles.barLabel, { color: palette.muted }]}>
                    {labels[index]}
                  </ThemedText>
                )}
                <ThemedText style={[styles.barValue, { color: palette.accent }]}>
                  {value}
                </ThemedText>
              </View>
            );
          })}
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
    gap: Spacing.md,
    flexWrap: 'wrap',
  },
  subtitle: {
    fontSize: FontSize.sm,
    marginTop: Spacing.xs,
  },
  segmentedControl: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
    backgroundColor: 'transparent',
  },
  segment: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  segmentActive: {
    borderRadius: BorderRadius.full,
  },
  segmentText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.black,
  },
  chartContainer: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.lg,
    minHeight: 240,
  },
  chartGrid: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.sm,
  },
  barContainer: {
    flex: 1,
    alignItems: 'center',
    gap: Spacing.xs,
  },
  barWrapper: {
    flex: 1,
    width: '100%',
    justifyContent: 'flex-end',
  },
  bar: {
    width: '100%',
    borderTopLeftRadius: BorderRadius.sm,
    borderTopRightRadius: BorderRadius.sm,
    minHeight: 4,
  },
  barLabel: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semibold,
  },
  barValue: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.black,
  },
});
