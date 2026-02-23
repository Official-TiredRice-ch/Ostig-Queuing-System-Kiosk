import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
  PixelRatio,
  Platform,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { historyService, HistoryRecord } from '../../services/historyService';
import { useAuth } from '../../contexts/AuthContext';
import { useFocusEffect } from '@react-navigation/native';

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

export default function HistoryScreen() {
  const { teller } = useAuth();
  const [historyData, setHistoryData] = useState<HistoryRecord[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch history data
  const fetchHistory = async () => {
    try {
      const data = await historyService.getHistory(teller?.name);
      setHistoryData(data);
    } catch (error) {
      console.error('Error fetching history:', error);
      Alert.alert('Error', 'Failed to load history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (teller?.name) {
      fetchHistory();
    }
  }, [teller?.name]);

  // Refresh history when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      if (teller?.name) {
        fetchHistory();
      }
    }, [teller?.name])
  );

  // Format date and time
  const formatDateTime = (dateString: string): string => {
    const date = new Date(dateString);
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const year = String(date.getFullYear()).slice(-2);
    const hours = date.getHours();
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    
    return `${month}/${day}/${year} ${displayHours}:${minutes} ${ampm}`;
  };

  const handleCallCustomer = (item: HistoryRecord) => {
    Alert.alert(
      'Call Customer',
      `Do you want to call ${item.service_ticket} again?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Call', 
          onPress: () => {
            // TODO: Implement call functionality
            Alert.alert('Calling', `Calling ${item.service_ticket} from history`);
          }
        }
      ]
    );
  };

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
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#1d4ed8" />
            <Text style={styles.loadingText}>Loading history...</Text>
          </View>
        ) : historyData.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="time-outline" size={fontSize(wp(15))} color="#cbd5e1" />
            <Text style={styles.emptyText}>No history yet</Text>
            <Text style={styles.emptySubText}>Your service history will appear here</Text>
          </View>
        ) : (
          <ScrollView style={styles.historyContainer} showsVerticalScrollIndicator={false}>
            <Text style={styles.sectionTitle}>Service History</Text>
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
                    <Text style={styles.serviceName}>{item.service_type}</Text>
                    <Text style={styles.serviceNumber}>#{item.service_ticket}</Text>
                  </View>
                </View>
                <View style={styles.historyRight}>
                  <Text style={styles.timeText}>{formatDateTime(item.created_at)}</Text>
                  <View style={styles.statusRow}>
                    <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
                      {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                    </Text>
                    <TouchableOpacity 
                      style={styles.callButton}
                      onPress={() => handleCallCustomer(item)}
                    >
                      <Ionicons name="call" size={fontSize(wp(3))} color="#fff" />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            ))}
          </ScrollView>
        )}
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: spacing(2),
    fontSize: fontSize(wp(3.5)),
    color: '#64748b',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing(4),
  },
  emptyText: {
    fontSize: fontSize(wp(5)),
    fontWeight: '600',
    color: '#64748b',
    marginTop: spacing(3),
  },
  emptySubText: {
    fontSize: fontSize(wp(3)),
    color: '#94a3b8',
    marginTop: spacing(1),
    textAlign: 'center',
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
    fontSize: fontSize(wp(2.5)),
    color: '#6b7280',
    marginBottom: hp(0.5),
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(2),
  },
  statusText: {
    fontSize: fontSize(wp(2.5)),
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  callButton: {
    backgroundColor: '#1d4ed8',
    width: adaptiveSize(wp(6), wp(7), wp(7.5), wp(8), wp(6)),
    height: adaptiveSize(wp(6), wp(7), wp(7.5), wp(8), wp(6)),
    borderRadius: spacing(2),
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    elevation: 3,
  },
});