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
import { useAuth } from '../contexts/AuthContext';
import { heldService, HeldServiceRecord } from '../services/heldService';
import { servingService } from '../services/servingService';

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

interface HeldProps {
  onCustomerResumed?: (customer: { name: string; number: string; service: string; servingId: number }) => void;
  onCustomerForwarded?: (customer: HeldServiceRecord) => void;
  isServing?: boolean; // Add isServing prop
}

export default function HeldComponent({ onCustomerResumed, onCustomerForwarded, isServing = false }: HeldProps) {
  const { teller } = useAuth();
  const [heldCustomers, setHeldCustomers] = useState<HeldServiceRecord[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch held services for the logged-in teller
  const fetchHeldServices = async () => {
    if (!teller?.id) {
      setLoading(false);
      return;
    }

    try {
      const data = await heldService.getAllHeld(teller.id);
      
      // Filter to only show records for this teller (client-side safety check)
      const filteredData = data.filter(item => item.helder_by_id === teller.id);
      
      setHeldCustomers(filteredData);
    } catch (error) {
      console.error('Error fetching held services:', error);
      Alert.alert('Error', 'Failed to load held services');
    } finally {
      setLoading(false);
    }
  };

  // Fetch on mount and when teller changes
  useEffect(() => {
    fetchHeldServices();
  }, [teller?.id]);

  const handleForwardCustomer = (customer: HeldServiceRecord) => {
    if (onCustomerForwarded) {
      onCustomerForwarded(customer);
    }
  };

  const handleResumeCustomer = async (customer: HeldServiceRecord) => {
    // Check if already serving
    if (isServing) {
      Alert.alert('Already Serving', 'Please complete, cancel, hold, or forward the current service before resuming another customer.');
      return;
    }
    
    try {
      // Delete the held record
      await heldService.deleteHeld(customer.id);
      
      // Update serving status back to 'serving' and set is_calling to 'call' for announcement
      await servingService.updateServingStatus(customer.serving_id, 'serving');
      await servingService.updateIsCalling(customer.serving_id, 'call');
      
      // Notify parent component to resume serving
      if (onCustomerResumed) {
        onCustomerResumed({
          name: customer.held_by,
          number: customer.service_ticket,
          service: customer.service_name,
          servingId: customer.serving_id,
        });
      }
      
      // Refresh the list
      fetchHeldServices();
      
      Alert.alert('Service Resumed', `Resuming service for ${customer.service_ticket}\n🔊 TV will announce this ticket`);
    } catch (error) {
      console.error('Error resuming service:', error);
      Alert.alert('Error', 'Failed to resume service. Please try again.');
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#dc2626" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  if (heldCustomers.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="hand-left-outline" size={fontSize(wp(15))} color="#cbd5e1" />
        <Text style={styles.emptyText}>No held services</Text>
        <Text style={styles.emptySubText}>Services you hold will appear here</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.servicesContainer} showsVerticalScrollIndicator={false}>
      {heldCustomers.map((customer) => (
        <View key={customer.id} style={styles.serviceCard}>
          {/* Customer Header */}
          <View style={styles.serviceHeaderSection}>
            <View style={styles.serviceTitleContainer}>
              <Text style={styles.serviceName}>{customer.service_ticket}</Text>
              <View style={styles.serviceBadge}>
                <Text style={styles.serviceBadgeText}>Wait Time: {customer.waiting_time || 'N/A'}</Text>
              </View>
            </View>
          </View>
          
          {/* Customer Stats */}
          <View style={styles.statsSection}>
            <View style={styles.statCard}>
              <Ionicons name="business" size={fontSize(wp(3.5))} color="#1d4ed8" />
              <Text style={styles.statNumber}>{customer.service_name}</Text>
              <Text style={styles.statLabel}>Service</Text>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="hand-left" size={fontSize(wp(3.5))} color="#dc2626" />
              <Text style={styles.statNumber}>HELD</Text>
              <Text style={styles.statLabel}>Status</Text>
            </View>
          </View>
          
          {/* Action Buttons */}
          <View style={styles.actionSection}>
            <TouchableOpacity 
              style={styles.primaryActionBtn}
              onPress={() => handleForwardCustomer(customer)}
            >
              <Text style={styles.actionBtnText}>Forward</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.secondaryActionBtn}
              onPress={() => handleResumeCustomer(customer)}
            >
              <Text style={styles.actionBtnText}>Resume</Text>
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
    borderLeftColor: '#dc2626',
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
    color: '#dc2626',
    flex: 1,
  },
  serviceBadge: {
    backgroundColor: '#dc2626',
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
    borderColor: 'rgba(220, 38, 38, 0.1)',
  },
  statNumber: {
    fontSize: fontSize(wp(3.5)),
    fontWeight: '700',
    color: '#dc2626',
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
    backgroundColor: '#6b7280',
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
