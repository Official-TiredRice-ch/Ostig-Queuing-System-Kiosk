import React, { useState, useMemo } from 'react';
import { Alert, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { getThemedColors, getResponsivePadding, isWideScreen, Spacing, BorderRadius, FontSize, FontWeight } from '@/constants/styles';
import { ServiceOverviewCard } from '@/components/dashboard/ServiceOverviewCard';
import { TransactionChart } from '@/components/dashboard/TransactionChart';
import { TransactionTable } from '@/components/dashboard/TransactionTable';
import { StatsCard } from '@/components/dashboard/StatsCard';

type Transaction = {
  id: string;
  service: string;
  ticket: string;
  status: 'called' | 'finished' | 'held';
  time: string;
  startTime: string;
  endTime: string;
  date: string;
};

export default function ImprovedDashboard() {
  const colorScheme = useColorScheme();
  const theme = colorScheme ?? 'light';
  const palette = getThemedColors(theme);
  const { width } = useWindowDimensions();
  const padding = getResponsivePadding(width);
  const isWide = isWideScreen(width);

  const [chartMode, setChartMode] = useState<'Hour' | 'Date' | 'Month'>('Hour');
  const [searchQuery, setSearchQuery] = useState('');

  // Sample data
  const transactions: Transaction[] = useMemo(
    () => [
      {
        id: '1',
        service: 'TELLER',
        ticket: 'T3',
        status: 'called',
        time: '10:43:08',
        startTime: '10:53:30',
        endTime: '',
        date: '2026-01-26',
      },
      {
        id: '2',
        service: 'TELLER',
        ticket: 'RPTEL1',
        status: 'finished',
        time: '10:43:03',
        startTime: '10:45:59',
        endTime: '10:46:10',
        date: '2026-01-26',
      },
      {
        id: '3',
        service: 'TELLER',
        ticket: 'T2',
        status: 'finished',
        time: '10:42:58',
        startTime: '10:46:15',
        endTime: '10:53:30',
        date: '2026-01-26',
      },
      {
        id: '4',
        service: 'TELLER',
        ticket: 'T1',
        status: 'finished',
        time: '09:59:16',
        startTime: '10:05:49',
        endTime: '10:42:29',
        date: '2026-01-26',
      },
    ],
    []
  );

  const filteredTransactions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return transactions;
    return transactions.filter((t) => {
      const searchText = `${t.service} ${t.ticket} ${t.status} ${t.time} ${t.date}`.toLowerCase();
      return searchText.includes(query);
    });
  }, [searchQuery, transactions]);

  const chartData = useMemo(() => {
    if (chartMode === 'Hour') return [0, 1, 1, 2, 4, 3, 1, 0, 0];
    if (chartMode === 'Date') return [1, 3, 4, 2, 2, 5, 4];
    return [10, 14, 8, 16, 11, 13, 9, 6, 7, 15, 12, 10];
  }, [chartMode]);

  const chartLabels = useMemo(() => {
    if (chartMode === 'Hour') return ['9AM', '10AM', '11AM', '12PM', '1PM', '2PM', '3PM', '4PM', '5PM'];
    if (chartMode === 'Date') return ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    return ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  }, [chartMode]);

  const serviceData = [
    { label: 'MDS', value: 0, color: '#8B5CF6' },
    { label: 'NEW ACCOUNTS', value: 0, color: '#EC4899' },
    { label: 'PASSBOOK UPDATING', value: 0, color: '#F59E0B' },
    { label: 'SALARY LOAN', value: 0, color: '#10B981' },
    { label: 'TELLER', value: 4, color: '#0EA5E9' },
    { label: 'VERIFICATION', value: 0, color: '#6366F1' },
  ];

  const maxServiceValue = Math.max(...serviceData.map((s) => s.value), 1);

  const handleExport = (format: string) => {
    Alert.alert('Export', `Exporting as ${format} (demo)`);
  };

  const handleViewHistory = (id: string) => {
    Alert.alert('History', `Viewing history for transaction ${id} (demo)`);
  };

  return (
    <ThemedView style={[styles.screen, { backgroundColor: palette.bg }]}>
      <ScrollView contentContainerStyle={[styles.scrollContent, { padding }]}>
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <View style={{ flex: 1 }}>
              <ThemedText type="title">Dashboard</ThemedText>
              <ThemedText style={[styles.subtitle, { color: palette.muted }]}>
                Overview of services and transactions
              </ThemedText>
            </View>

            <View style={styles.exportButtons}>
              <Button label="CSV" variant="secondary" size="sm" onPress={() => handleExport('CSV')} />
              <Button label="PDF" variant="secondary" size="sm" onPress={() => handleExport('PDF')} />
              <Button label="Excel" variant="primary" size="sm" onPress={() => handleExport('Excel')} />
            </View>
          </View>

          {/* Service Count Chips */}
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.serviceChipsContainer}
          >
            {serviceData.map((service, index) => (
              <View
                key={index}
                style={[
                  styles.serviceChip,
                  {
                    backgroundColor: palette.card,
                    borderColor: palette.border,
                  },
                ]}>
                <ThemedText style={[styles.serviceChipValue, { color: palette.accent }]}>
                  {service.value}
                </ThemedText>
                <ThemedText style={[styles.serviceChipLabel, { color: palette.muted }]} numberOfLines={1}>
                  {service.label}
                </ThemedText>
              </View>
            ))}
          </ScrollView>

          {/* Main Grid */}
          <View style={[styles.grid, { flexDirection: isWide ? 'row' : 'column' }]}>
            {/* Left Column */}
            <View style={[styles.column, { flex: isWide ? 1 : undefined }]}>
              <ServiceOverviewCard services={serviceData} maxValue={maxServiceValue} />

              <StatsCard
                title="Transaction Summary"
                stats={[
                  { label: 'Total Transactions', value: 4 },
                  { label: 'Total Served', value: 4 },
                  { label: 'Total Voided', value: 0 },
                  { label: 'Total Unserved', value: 0 },
                ]}
              />
            </View>

            {/* Right Column */}
            <View style={[styles.column, { flex: isWide ? 1.5 : undefined }]}>
              <TransactionChart
                data={chartData}
                labels={chartLabels}
                mode={chartMode}
                onModeChange={setChartMode}
              />

              <TransactionTable
                transactions={filteredTransactions}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                onViewHistory={handleViewHistory}
              />
            </View>
          </View>
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    paddingTop: 90, // Add padding for top tab bar
  },
  scrollContent: {
    flexGrow: 1,
  },
  container: {
    width: '100%',
    maxWidth: 1400,
    alignSelf: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: Spacing.lg,
    gap: Spacing.md,
    flexWrap: 'wrap',
  },
  subtitle: {
    marginTop: Spacing.xs + 2,
  },
  exportButtons: {
    flexDirection: 'row',
    gap: Spacing.sm,
    flexWrap: 'wrap',
  },
  grid: {
    gap: Spacing.lg,
  },
  column: {
    gap: Spacing.lg,
    minWidth: 0,
  },
  serviceChipsContainer: {
    paddingVertical: Spacing.md,
    gap: Spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexGrow: 1,
  },
  serviceChip: {
    minWidth: 140,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  serviceChipValue: {
    fontSize: FontSize.xxxl,
    fontWeight: FontWeight.black,
    lineHeight: 32,
  },
  serviceChipLabel: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.extrabold,
    textTransform: 'uppercase',
    marginTop: Spacing.xs,
    textAlign: 'center',
    letterSpacing: 0.5,
  },
});
