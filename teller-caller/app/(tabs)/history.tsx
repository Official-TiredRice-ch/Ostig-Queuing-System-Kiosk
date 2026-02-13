import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
  PixelRatio,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');

// Cross-platform responsive helper functions
const pixelRatio = PixelRatio.get();
const fontScale = PixelRatio.getFontScale();

// Normalize function for consistent sizing across devices and platforms
const normalize = (size: number) => {
  const scale = width / 320;
  const newSize = size * scale;
  
  if (pixelRatio >= 3.5) {
    return Math.round(newSize * 0.95);
  } else if (pixelRatio >= 3) {
    return Math.round(newSize * 0.98);
  } else if (pixelRatio >= 2) {
    return Math.round(newSize);
  } else {
    return Math.round(newSize * 1.05);
  }
};

// Font size normalization
const normalizeFont = (size: number) => {
  const normalized = normalize(size);
  const scaledSize = normalized * Math.min(fontScale, 1.3);
  return Math.round(scaledSize);
};

// Universal responsive functions
const wp = (percentage: number) => normalize((width * percentage) / 100);
const hp = (percentage: number) => normalize((height * percentage) / 100);

// Device categorization
const isVerySmallDevice = width < 320;
const isSmallDevice = width >= 320 && width < 375;
const isMediumDevice = width >= 375 && width < 414;
const isLargeDevice = width >= 414 && width < 480;
const isTablet = width >= 480;

// Platform-specific considerations
const isAndroid = Platform.OS === 'android';
const hasNotch = height > 800 && !isTablet;
const statusBarHeight = Platform.select({
  ios: hasNotch ? 44 : 20,
  android: 24,
  default: 24,
});

// Adaptive sizing
const adaptiveSize = (verySmall: number, small: number, medium: number, large: number, tablet: number) => {
  if (isVerySmallDevice) return normalize(verySmall);
  if (isSmallDevice) return normalize(small);
  if (isMediumDevice) return normalize(medium);
  if (isLargeDevice) return normalize(large);
  return normalize(tablet);
};

const fontSize = (base: number) => {
  const size = adaptiveSize(base * 0.8, base * 0.9, base, base * 1.1, base * 1.2);
  return normalizeFont(size);
};

const spacing = (base: number) => {
  const size = adaptiveSize(base * 0.7, base * 0.8, base, base * 1.1, base * 1.3);
  return isAndroid ? normalize(size * 1.05) : normalize(size);
};

interface HistoryItem {
  id: string;
  service: string;
  number: string;
  time: string;
  status: 'completed' | 'cancelled' | 'forwarded';
}

export default function HistoryScreen() {
  const [historyData] = React.useState<HistoryItem[]>([
    { id: '1', service: 'CASHIER', number: 'C3', time: '10:30 AM', status: 'completed' },
    { id: '2', service: 'OPD', number: 'O4', time: '10:15 AM', status: 'completed' },
    { id: '3', service: 'LABORATORY', number: 'PL8', time: '10:00 AM', status: 'cancelled' },
    { id: '4', service: 'CASHIER', number: 'C2', time: '09:45 AM', status: 'forwarded' },
    { id: '5', service: 'OPD', number: 'O3', time: '09:30 AM', status: 'completed' },
  ]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return '#10b981';
      case 'cancelled': return '#ef4444';
      case 'forwarded': return '#f59e0b';
      default: return '#6b7280';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return 'checkmark-circle-outline';
      case 'cancelled': return 'close-circle-outline';
      case 'forwarded': return 'arrow-forward-circle-outline';
      default: return 'help-circle-outline';
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <View style={styles.container}>
        {/* History List */}
        <ScrollView style={styles.historyContainer} showsVerticalScrollIndicator={false}>
          <Text style={styles.sectionTitle}>Today's Activity</Text>
          {historyData.map((item) => (
            <View key={item.id} style={styles.historyItem}>
              <View style={styles.historyLeft}>
                <View style={[styles.statusIndicator, { backgroundColor: getStatusColor(item.status) }]}>
                  <Ionicons 
                    name={getStatusIcon(item.status) as any} 
                    size={fontSize(wp(4))} 
                    color="#fff" 
                  />
                </View>
                <View style={styles.historyInfo}>
                  <Text style={styles.serviceName}>{item.service}</Text>
                  <Text style={styles.serviceNumber}>#{item.number}</Text>
                </View>
              </View>
              <View style={styles.historyRight}>
                <Text style={styles.timeText}>{item.time}</Text>
                <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
                  {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                </Text>
              </View>
            </View>
          ))}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  historyContainer: {
    flex: 1,
    paddingHorizontal: spacing(4),
    paddingTop: spacing(3),
  },
  sectionTitle: {
    fontSize: fontSize(wp(4)),
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: spacing(3),
  },
  historyItem: {
    backgroundColor: '#ffffff',
    marginBottom: spacing(2),
    paddingVertical: spacing(3),
    paddingHorizontal: spacing(4),
    borderRadius: spacing(3),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  historyLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  statusIndicator: {
    width: adaptiveSize(wp(10), wp(11), wp(12), wp(13), wp(10)),
    height: adaptiveSize(wp(10), wp(11), wp(12), wp(13), wp(10)),
    borderRadius: spacing(3),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing(3),
  },
  historyInfo: {
    flex: 1,
  },
  serviceName: {
    fontSize: fontSize(wp(3.5)),
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: hp(0.3),
  },
  serviceNumber: {
    fontSize: fontSize(wp(2.8)),
    color: '#6b7280',
    fontWeight: '500',
  },
  historyRight: {
    alignItems: 'flex-end',
  },
  timeText: {
    fontSize: fontSize(wp(2.8)),
    color: '#6b7280',
    marginBottom: hp(0.3),
  },
  statusText: {
    fontSize: fontSize(wp(2.5)),
    fontWeight: '600',
    textTransform: 'capitalize',
  },
});