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
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { queueService, ServiceData as QueueServiceData, QueueItem } from '../services/queueService';
import { servingService } from '../services/servingService';
import { useAuth } from '../contexts/AuthContext';

const { width, height } = Dimensions.get('window');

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
const hp = (percentage: number) => normalize((height * percentage) / 100);

const isVerySmallDevice = width < 320;
const isSmallDevice = width >= 320 && width < 375;
const isMediumDevice = width >= 375 && width < 414;
const isLargeDevice = width >= 414 && width < 480;
const isTablet = width >= 480;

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

interface ServiceData {
  name: string;
  last: string;
  regCount: number;
  priCount: number;
}

interface ServicesProps {
  services?: ServiceData[];
  onCustomerCalled?: (customer: { name: string; number: string; service: string }) => void;
  onServiceCompleted?: () => void;
  isServing?: boolean; // Add isServing prop
}

export default function ServicesComponent({ 
  services: propServices, 
  onCustomerCalled,
  onServiceCompleted,
  isServing = false, // Default to false
}: ServicesProps) {
  const [services, setServices] = useState<ServiceData[]>(propServices || []);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const { teller } = useAuth();

  // Fetch queue data from backend
  const fetchQueueData = async () => {
    try {
      setLoading(true);
      const servicesData = await queueService.getServicesData();
      setServices(servicesData);
    } catch (error) {
      console.error('Error fetching queue data:', error);
      Alert.alert('Error', 'Failed to load queue data. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  // Refresh data
  const onRefresh = async () => {
    setRefreshing(true);
    await fetchQueueData();
    setRefreshing(false);
  };

  // Load data on component mount
  useEffect(() => {
    fetchQueueData();
  }, []);

  const handleRegularCall = async (serviceName: string) => {
    // Check if already serving
    if (isServing) {
      Alert.alert('Already Serving', 'Please complete, cancel, hold, or forward the current service before calling another customer.');
      return;
    }

    try {
      setLoading(true);
      const customer = await queueService.callNextRegular(serviceName);
      
      if (customer) {
        // Create serving record to trigger TTS announcement
        try {
          await servingService.createServing({
            service_by: teller?.name || 'Teller',
            service_type: customer.service_type,
            service_ticket: customer.service_number || `${customer.service_type}-${customer.id}`,
          });
        } catch (error) {
          console.error('Error creating serving record:', error);
        }

        // Notify parent component that customer is being served
        if (onCustomerCalled) {
          onCustomerCalled({
            name: customer.customer_name,
            number: customer.service_number || 'N/A',
            service: customer.service_type
          });
        }
        
        Alert.alert(
          'Customer Called', 
          `Now serving: ${customer.customer_name}\nTicket: ${customer.service_number || 'N/A'}\nService: ${serviceName}`,
          [
            {
              text: 'Complete Service',
              onPress: async () => {
                await queueService.updateQueueStatus(customer.id, 'completed');
                if (onServiceCompleted) {
                  onServiceCompleted();
                }
                await fetchQueueData(); // Refresh data
              }
            },
            {
              text: 'OK',
              onPress: () => fetchQueueData() // Refresh data
            }
          ]
        );
      } else {
        Alert.alert('No Customers', `No regular customers waiting for ${serviceName}`);
      }
    } catch (error) {
      console.error('Error calling regular customer:', error);
      Alert.alert('Error', 'Failed to call customer. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePriorityCall = async (serviceName: string) => {
    // Check if already serving
    if (isServing) {
      Alert.alert('Already Serving', 'Please complete, cancel, hold, or forward the current service before calling another customer.');
      return;
    }

    try {
      setLoading(true);
      const customer = await queueService.callNextPriority(serviceName);
      
      if (customer) {
        // Create serving record to trigger TTS announcement
        try {
          await servingService.createServing({
            service_by: teller?.name || 'Teller',
            service_type: customer.service_type,
            service_ticket: customer.service_number || `${customer.service_type}-${customer.id}`,
          });
        } catch (error) {
          console.error('Error creating serving record:', error);
        }

        // Notify parent component that customer is being served
        if (onCustomerCalled) {
          onCustomerCalled({
            name: customer.customer_name,
            number: customer.service_number || 'N/A',
            service: customer.service_type
          });
        }
        
        Alert.alert(
          'Priority Customer Called', 
          `Now serving: ${customer.customer_name}\nTicket: ${customer.service_number || 'N/A'}\nService: ${serviceName}`,
          [
            {
              text: 'Complete Service',
              onPress: async () => {
                await queueService.updateQueueStatus(customer.id, 'completed');
                if (onServiceCompleted) {
                  onServiceCompleted();
                }
                await fetchQueueData(); // Refresh data
              }
            },
            {
              text: 'OK',
              onPress: () => fetchQueueData() // Refresh data
            }
          ]
        );
      } else {
        Alert.alert('No Priority Customers', `No priority customers waiting for ${serviceName}`);
      }
    } catch (error) {
      console.error('Error calling priority customer:', error);
      Alert.alert('Error', 'Failed to call customer. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView 
      style={styles.servicesContainer} 
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {loading && services.length === 0 && (
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading queue data...</Text>
        </View>
      )}
      
      {services.length === 0 && !loading && (
        <View style={styles.emptyContainer}>
          <Ionicons name="people-outline" size={fontSize(wp(8))} color="#64748b" />
          <Text style={styles.emptyText}>No services available</Text>
          <Text style={styles.emptySubText}>Queue data will appear here when customers join</Text>
        </View>
      )}

      {services.map((service, index) => (
        <View key={index} style={styles.serviceCard}>
          {/* Service Header */}
          <View style={styles.serviceHeaderSection}>
            <View style={styles.serviceTitleContainer}>
              <Text style={styles.serviceName}>{service.name}</Text>
              <View style={styles.serviceBadge}>
                <Text style={styles.serviceBadgeText}>Last Ticket: {service.last}</Text>
              </View>
            </View>
          </View>
          
          {/* Service Stats */}
          <View style={styles.statsSection}>
            <View style={styles.statCard}>
              <Ionicons name="people" size={fontSize(wp(3.5))} color="#1d4ed8" />
              <Text style={styles.statNumber}>{service.regCount}</Text>
              <Text style={styles.statLabel}>Regular</Text>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="people" size={fontSize(wp(3.5))} color="#bb190eff" />
              <Text style={styles.statNumber}>{service.priCount}</Text>
              <Text style={styles.statLabel}>Priority</Text>
            </View>
          </View>
          
          {/* Action Buttons */}
          <View style={styles.actionSection}>
            <TouchableOpacity 
              style={[styles.primaryActionBtn, loading && styles.disabledBtn]}
              onPress={() => handleRegularCall(service.name)}
              disabled={loading}
            >
              <Text style={styles.actionBtnText}>
                {loading ? 'Loading...' : 'Call Regular'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.secondaryActionBtn, loading && styles.disabledBtn]}
              onPress={() => handlePriorityCall(service.name)}
              disabled={loading}
            >
              <Text style={styles.actionBtnText}>
                {loading ? 'Loading...' : 'Call Priority'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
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
    borderLeftColor: '#1d4ed8',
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
    color: '#1e40af',
    flex: 1,
  },
  serviceBadge: {
    backgroundColor: '#d8321cff',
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
    borderColor: 'rgba(29, 78, 216, 0.1)',
  },
  statNumber: {
    fontSize: fontSize(wp(3.5)),
    fontWeight: '700',
    color: '#1e40af',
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
  secondaryActionBtn: {
    flex: 1,
    backgroundColor: '#a11818ff',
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing(10),
  },
  loadingText: {
    fontSize: fontSize(wp(4)),
    color: '#64748b',
    fontWeight: '500',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing(10),
  },
  emptyText: {
    fontSize: fontSize(wp(4.5)),
    color: '#64748b',
    fontWeight: '600',
    marginTop: spacing(2),
  },
  emptySubText: {
    fontSize: fontSize(wp(3)),
    color: '#94a3b8',
    textAlign: 'center',
    marginTop: spacing(1),
    paddingHorizontal: spacing(4),
  },
  disabledBtn: {
    opacity: 0.6,
  },
});