import React from 'react';
import { StyleSheet, View, ScrollView, TextInput, Pressable } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { getThemedColors, Spacing, BorderRadius, FontSize, FontWeight } from '@/constants/styles';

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

interface TransactionTableProps {
  transactions: Transaction[];
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onViewHistory: (id: string) => void;
}

export function TransactionTable({
  transactions,
  searchQuery,
  onSearchChange,
  onViewHistory,
}: TransactionTableProps) {
  const colorScheme = useColorScheme();
  const theme = colorScheme ?? 'light';
  const palette = getThemedColors(theme);

  const getStatusVariant = (status: Transaction['status']) => {
    switch (status) {
      case 'finished':
        return 'success';
      case 'called':
        return 'info';
      case 'held':
        return 'warning';
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: palette.bgSubtle, borderColor: palette.border }]}>
      <View style={styles.toolbar}>
        <ThemedText style={styles.title}>TRANSACTIONS</ThemedText>
        <TextInput
          value={searchQuery}
          onChangeText={onSearchChange}
          placeholder="Search (service, ticket, status, date...)"
          placeholderTextColor={palette.muted}
          style={[
            styles.searchInput,
            {
              backgroundColor: theme === 'dark' ? palette.card : '#FFFFFF',
              borderColor: palette.border,
              color: palette.ink,
            },
          ]}
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.table}>
          {/* Table Header */}
          <View style={[styles.tableHeader, { borderColor: palette.border }]}>
            <ThemedText style={[styles.headerCell, { width: 140 }]}>SERVICE</ThemedText>
            <ThemedText style={[styles.headerCell, { width: 110 }]}>TICKET</ThemedText>
            <ThemedText style={[styles.headerCell, { width: 140 }]}>STATUS</ThemedText>
            <ThemedText style={[styles.headerCell, { width: 110 }]}>TIME</ThemedText>
            <ThemedText style={[styles.headerCell, { width: 120 }]}>START TIME</ThemedText>
            <ThemedText style={[styles.headerCell, { width: 120 }]}>END TIME</ThemedText>
            <ThemedText style={[styles.headerCell, { width: 130 }]}>DATE</ThemedText>
            <ThemedText style={[styles.headerCell, { width: 100 }]}>HISTORY</ThemedText>
          </View>

          {/* Table Rows */}
          {transactions.map((transaction, index) => (
            <View
              key={transaction.id}
              style={[
                styles.tableRow,
                {
                  borderColor: palette.border,
                  backgroundColor: index % 2 === 0 ? 'transparent' : palette.bgHover,
                },
              ]}>
              <ThemedText style={[styles.cell, { width: 140 }]} numberOfLines={1}>
                {transaction.service}
              </ThemedText>
              <ThemedText style={[styles.cell, { width: 110, fontWeight: FontWeight.black }]}>
                {transaction.ticket}
              </ThemedText>
              <View style={[styles.cell, { width: 140 }]}>
                <Badge label={transaction.status.toUpperCase()} variant={getStatusVariant(transaction.status)} />
              </View>
              <ThemedText style={[styles.cell, { width: 110 }]}>{transaction.time}</ThemedText>
              <ThemedText style={[styles.cell, { width: 120 }]}>{transaction.startTime}</ThemedText>
              <ThemedText style={[styles.cell, { width: 120 }]}>{transaction.endTime || '-'}</ThemedText>
              <ThemedText style={[styles.cell, { width: 130 }]}>{transaction.date}</ThemedText>
              <View style={[styles.cell, { width: 100 }]}>
                <Button
                  label="View"
                  variant="secondary"
                  size="sm"
                  onPress={() => onViewHistory(transaction.id)}
                />
              </View>
            </View>
          ))}

          {transactions.length === 0 && (
            <View style={styles.emptyState}>
              <ThemedText style={{ color: palette.muted }}>No transactions found</ThemedText>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.md,
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
    gap: Spacing.md,
    flexWrap: 'wrap',
  },
  title: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.black,
    letterSpacing: 0.5,
  },
  searchInput: {
    flex: 1,
    minWidth: 240,
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    fontSize: FontSize.sm,
  },
  table: {
    minWidth: 960,
  },
  tableHeader: {
    flexDirection: 'row',
    borderBottomWidth: 2,
    paddingBottom: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  headerCell: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.black,
    letterSpacing: 0.5,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    paddingVertical: Spacing.md,
    alignItems: 'center',
  },
  cell: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    justifyContent: 'center',
  },
  emptyState: {
    paddingVertical: Spacing.xxl,
    alignItems: 'center',
  },
});
