import React from 'react';
import { StyleSheet, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { getThemedColors, Spacing, BorderRadius, FontSize, FontWeight } from '@/constants/styles';

type ServiceData = {
  label: string;
  value: number;
  color: string;
};

interface ServiceOverviewCardProps {
  services: ServiceData[];
  maxValue: number;
}

export function ServiceOverviewCard({ services, maxValue }: ServiceOverviewCardProps) {
  const colorScheme = useColorScheme();
  const theme = colorScheme ?? 'light';
  const palette = getThemedColors(theme);

  return (
    <Card>
      <ThemedText type="subtitle" style={styles.title}>
        Services Overview
      </ThemedText>

      <View style={styles.servicesContainer}>
        {services.map((service, index) => {
          const percentage = maxValue > 0 ? (service.value / maxValue) * 100 : 0;
          
          return (
            <View key={index} style={[styles.serviceRow, { borderColor: palette.border }]}>
              <View style={styles.serviceInfo}>
                <ThemedText style={styles.serviceLabel}>{service.label}</ThemedText>
                <ThemedText style={[styles.serviceValue, { color: palette.accent }]}>
                  {service.value}
                </ThemedText>
              </View>
              
              <View style={[styles.progressBar, { backgroundColor: palette.bgSubtle, borderColor: palette.border }]}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${percentage}%`,
                      backgroundColor: service.color,
                    },
                  ]}
                />
              </View>
            </View>
          );
        })}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  title: {
    marginBottom: Spacing.md,
  },
  servicesContainer: {
    gap: Spacing.md,
  },
  serviceRow: {
    borderTopWidth: 1,
    paddingTop: Spacing.md,
  },
  serviceInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  serviceLabel: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.semibold,
  },
  serviceValue: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.black,
  },
  progressBar: {
    height: 12,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: BorderRadius.full,
  },
});
