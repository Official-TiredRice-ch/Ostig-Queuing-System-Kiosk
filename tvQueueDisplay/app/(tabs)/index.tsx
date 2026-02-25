import React from 'react';
import { StyleSheet, View } from 'react-native';
import TVDashboardEnhanced from '@/components/TVDashboardEnhanced';

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <TVDashboardEnhanced />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
