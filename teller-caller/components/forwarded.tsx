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
import { forwardService, ForwardServiceRecord } from '../services/forwardService';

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

interface ForwardedProps {
  onCountUpdate?: (count: number) => void;
  tellerName?: string; // Add teller name prop
  isServing?: boolean; // Add isServing prop for double-serving check
  onCustomerCalled?: (customer: { name: string; number: string; service: string; forwardId: number }) => void;
}

export default function ForwardedComponent({ onCountUpdate, tellerName, isServing = false, onCustomerCalled }: ForwardedProps) {
  const [forwardedServices, setForwardedServices] = useState<ForwardServiceRecord[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch forwarded services from database (filtered by teller name)
  const fetchForwardedServices = async () => {
    try {
      // Only fetch forwards where group_by matches the teller's name
      const data = await forwardService.getAllForward(tellerName);
      setForwardedServices(data);
      
      // Update count in parent
      if (onCountUpdate) {
        onCountUpdate(data.length);
      }
    } catch (error) {
      console.error('Error fetching forwarded services:', error);
      Alert.alert('Error', 'Failed to load forwarded services');
    } finally {
      setLoading(false);
    }
  };

  // Fetch on mount and when teller name changes
  useEffect(() => {
    if (tellerName) {
      fetchForwardedServices();
    }
  }, [tellerName]);

  const handleCallCustomer = async (customer: ForwardServiceRecord) => {
    // Check if already serving
    if (isServing) {
      Alert.alert('Already Serving', 'Please complete, cancel, hold, or forward the current service before calling another customer.');
      return;
    }

    try {
      // Delete the forward record
      await forwardService.deleteForward(customer.id);
      
      // Notify parent component to start serving
      if (onCustomerCalled) {
        onCustomerCalled({
          name: customer.service_ticket,
          number: customer.service_ticket,
          service: customer.service_type,
          forwardId: customer.id,
        });
      }
      
      // Refresh the list
      fetchForwardedServices();
      
      Alert.alert('Calling Customer', `Now serving forwarded customer ${customer.service_ticket}`);
    } catch (error) {
      console.error('Error calling forwarded customer:', error);
      Alert.alert('Error', 'Failed to call customer. Please try again.');
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#7c3aed" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  if (forwardedServices.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="arrow-forward-outline" size={fontSize(wp(15))} color="#cbd5e1" />
        <Text style={styles.emptyText}>No forwarded services</Text>
        <Text style={styles.emptySubText}>Forwarded services will appear here</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.servicesContainer} showsVerticalScrollIndicator={false}>
      {forwardedServices.map((customer) => (
        <View key={customer.id} style={styles.serviceCard}>
          {/* Customer Header */}
          <View style={styles.serviceHeaderSection}>
            <View style={styles.serviceTitleContainer}>
              <Text style={styles.serviceName}>{customer.service_ticket}</Text>
              <View style={styles.serviceBadge}>
                <Text style={styles.serviceBadgeText}>Wait: {customer.waiting_time || 'N/A'}</Text>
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
              <Ionicons name="arrow-forward" size={fontSize(wp(3.5))} color="#7c3aed" />
              <Text style={styles.statNumber}>{customer.forward_by}</Text>
              <Text style={styles.statLabel}>Forwarded By</Text>
            </View>
          </View>
          
          {/* Message Section */}
          {customer.message && (
            <View style={styles.messageSection}>
              <Ionicons name="chatbox-outline" size={fontSize(wp(3))} color="#64748b" />
              <Text style={styles.messageText}>Message: {customer.message}</Text>
            </View>
          )}
          
          {/* Forwarded To Section */}
          <View style={styles.forwardedToSection}>
            <Ionicons name="person-outline" size={fontSize(wp(3))} color="#7c3aed" />
            <Text style={styles.forwardedToText}>Forwarded to: {customer.group_by}</Text>
          </View>
          
          {/* Action Buttons */}
          <View style={styles.actionSection}>
            <TouchableOpacity 
              style={styles.primaryActionBtn}
              onPress={() => handleCallCustomer(customer)}
            >
              <Text style={styles.actionBtnText}>Call Customer</Text>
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
    borderLeftColor: '#7c3aed', // Purple for forwarded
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
    color: '#7c3aed', // Purple for forwarded
    flex: 1,
  },
  serviceBadge: {
    backgroundColor: '#7c3aed', // Purple for forwarded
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
    borderColor: 'rgba(124, 58, 237, 0.1)', // Purple border for forwarded
  },
  statNumber: {
    fontSize: fontSize(wp(3.5)),
    fontWeight: '700',
    color: '#7c3aed', // Purple for forwarded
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
    backgroundColor: '#1d4ed8', // Blue for call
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
  messageSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(1.5),
    backgroundColor: '#f1f5f9',
    padding: spacing(2),
    borderRadius: spacing(2),
    marginBottom: spacing(2),
  },
  messageText: {
    flex: 1,
    fontSize: fontSize(wp(3)),
    color: '#475569',
    fontStyle: 'italic',
  },
  forwardedToSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(1.5),
    backgroundColor: '#ede9fe',
    padding: spacing(2),
    borderRadius: spacing(2),
    marginBottom: spacing(2),
  },
  forwardedToText: {
    flex: 1,
    fontSize: fontSize(wp(3)),
    color: '#7c3aed',
    fontWeight: '600',
  },
});