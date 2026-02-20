import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Alert,
  PixelRatio,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { queueService, QueueItem } from '../services/queueService';

const { width } = Dimensions.get('window');

// Cross-platform responsive helper functions
const pixelRatio = PixelRatio.get();
const fontScale = PixelRatio.getFontScale();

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

const normalizeFont = (size: number) => {
  const normalized = normalize(size);
  const scaledSize = normalized * Math.min(fontScale, 1.3);
  return Math.round(scaledSize);
};

const wp = (percentage: number) => normalize((width * percentage) / 100);

const isVerySmallDevice = width < 320;
const isSmallDevice = width >= 320 && width < 375;
const isMediumDevice = width >= 375 && width < 414;
const isLargeDevice = width >= 414 && width < 480;

const isAndroid = Platform.OS === 'android';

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

interface WaitingProps {
  onCustomerCalled?: (customer: { name: string; number: string; service: string; queueId: number }) => void;
  isServing?: boolean;
}

export default function WaitingComponent({ onCustomerCalled, isServing = false }: WaitingProps) {
  const [waitingCustomers, setWaitingCustomers] = useState<QueueItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Fetch waiting customers from queue
  const fetchWaitingCustomers = async () => {
    try {
      const allQueue = await queueService.getAllQueue();
      // Filter only waiting customers
      const waiting = allQueue.filter(item => item.status === 'waiting');
      setWaitingCustomers(waiting);
    } catch (error) {
      console.error('Error fetching waiting customers:', error);
      Alert.alert('Error', 'Failed to load waiting customers');
    } finally {
      setLoading(false);
    }
  };

  // Fetch on mount
  useEffect(() => {
    fetchWaitingCustomers();
  }, []);

  // Update current time every second for live wait time calculation
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Calculate wait time from created_at
  const calculateWaitTime = (createdAt: string): string => {
    const created = new Date(createdAt);
    const diffMs = currentTime.getTime() - created.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) {
      return 'Just now';
    } else if (diffMins < 60) {
      return `${diffMins}m`;
    } else {
      const hours = Math.floor(diffMins / 60);
      const mins = diffMins % 60;
      return `${hours}h ${mins}m`;
    }
  };

  const handleCallNext = async (customer: QueueItem) => {
    // Check if already serving
    if (isServing) {
      Alert.alert('Already Serving', 'Please complete, cancel, hold, or forward the current service before calling another customer.');
      return;
    }

    try {
      // Update queue status to serving
      await queueService.updateQueueStatus(customer.id, 'serving');
      
      // Notify parent component
      if (onCustomerCalled) {
        onCustomerCalled({
          name: customer.customer_name,
          number: customer.service_number || `${customer.service_type}-${customer.id}`,
          service: customer.service_type,
          queueId: customer.id,
        });
      }
      
      // Refresh the list
      fetchWaitingCustomers();
      
      Alert.alert('Calling Customer', `Calling ${customer.service_number || customer.customer_name}`);
    } catch (error) {
      console.error('Error calling customer:', error);
      Alert.alert('Error', 'Failed to call customer. Please try again.');
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#d97706" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  if (waitingCustomers.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="people-outline" size={fontSize(wp(15))} color="#cbd5e1" />
        <Text style={styles.emptyText}>No customers waiting</Text>
        <Text style={styles.emptySubText}>Waiting customers will appear here</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.servicesContainer} showsVerticalScrollIndicator={false}>
      {waitingCustomers.map((customer) => (
        <View key={customer.id} style={styles.serviceCard}>
          {/* Customer Header */}
          <View style={styles.serviceHeaderSection}>
            <View style={styles.serviceTitleContainer}>
              <Text style={styles.serviceName}>
                {customer.service_number || customer.customer_name}
              </Text>
              <View style={styles.serviceBadge}>
                <Text style={styles.serviceBadgeText}>
                  Wait: {calculateWaitTime(customer.created_at)}
                </Text>
              </View>
            </View>
          </View>
          
          {/* Customer Stats */}
          <View style={styles.statsSection}>
            <View style={styles.statCard}>
              <Ionicons name="business" size={fontSize(wp(3.5))} color="#1d4ed8" />
              <Text style={styles.statNumber}>{customer.service_type}</Text>
              <Text style={styles.statLabel}>Service</Text>
            </View>
            <View style={styles.statCard}>
              <Ionicons 
                name={customer.priority === 'priority' ? 'star' : 'people'} 
                size={fontSize(wp(3.5))} 
                color={customer.priority === 'priority' ? '#dc2626' : '#d97706'} 
              />
              <Text style={[
                styles.statNumber,
                customer.priority === 'priority' && { color: '#dc2626' }
              ]}>
                {customer.priority === 'priority' ? 'PRIORITY' : 'REGULAR'}
              </Text>
              <Text style={styles.statLabel}>Type</Text>
            </View>
          </View>
          
          {/* Action Buttons */}
          <View style={styles.actionSection}>
            <TouchableOpacity 
              style={styles.primaryActionBtn}
              onPress={() => handleCallNext(customer)}
            >
              <Text style={styles.actionBtnText}>Call Next</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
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
    backgroundColor: '#f8fafc',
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
  servicesContainer: {
    flex: 1,
    paddingHorizontal: spacing(3),
    paddingBottom: spacing(2),
    backgroundColor: '#f8fafc',
  },
  serviceCard: {
    backgroundColor: '#ffffffff',
    marginBottom: spacing(7),
    borderRadius: spacing(5),
    padding: spacing(4),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 6,
    borderLeftWidth: 3,
    borderLeftColor: '#d97706',
    borderColor: '#000',
  },
  serviceHeaderSection: {
    marginBottom: spacing(3),
  },
  serviceTitleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  serviceName: {
    fontSize: fontSize(wp(4.5)),
    fontWeight: '700',
    color: '#d97706',
    flex: 1,
  },
  serviceBadge: {
    backgroundColor: '#d97706',
    paddingHorizontal: spacing(2.5),
    paddingVertical: spacing(1),
    borderRadius: spacing(2),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  serviceBadgeText: {
    color: '#fff',
    fontSize: fontSize(wp(2.5)),
    fontWeight: '600',
  },
  statsSection: {
    flexDirection: 'row',
    gap: spacing(3),
    marginBottom: spacing(3),
  },
  statCard: {
    flex: 1,
    backgroundColor: '#f8fafc',
    paddingVertical: spacing(2),
    paddingHorizontal: spacing(2),
    borderRadius: spacing(3),
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
    borderWidth: 1,
    borderColor: 'rgba(217, 119, 6, 0.1)',
  },
  statNumber: {
    fontSize: fontSize(wp(3.5)),
    fontWeight: '700',
    color: '#d97706',
    marginVertical: spacing(0.5),
  },
  statLabel: {
    fontSize: fontSize(wp(2)),
    fontWeight: '500',
    color: '#64748b',
  },
  actionSection: {
    flexDirection: 'row',
    gap: spacing(2),
  },
  primaryActionBtn: {
    flex: 1,
    backgroundColor: '#1d4ed8',
    paddingVertical: spacing(2.5),
    paddingHorizontal: spacing(2),
    borderRadius: spacing(3),
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: spacing(1),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  actionBtnText: {
    color: '#fff',
    fontSize: fontSize(wp(3.5)),
    padding: 5,
    fontWeight: '600',
  },
});
