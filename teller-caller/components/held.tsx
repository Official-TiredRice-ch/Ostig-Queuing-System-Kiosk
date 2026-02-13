import React from 'react';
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
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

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

interface HeldCustomer {
  id: string;
  number: string;
  service: string;
  waitTime: string;
}

interface HeldProps {
  customers: HeldCustomer[];
}

export default function HeldComponent({ customers }: HeldProps) {
  const handleForwardCustomer = (customer: HeldCustomer) => {
    Alert.alert('Forward', `Forwarding ${customer.number} from ${customer.service}`);
  };

  const handleResumeCustomer = (customer: HeldCustomer) => {
    Alert.alert('Resume', `Resuming service for ${customer.number} from ${customer.service}`);
  };

  return (
    <ScrollView style={styles.servicesContainer} showsVerticalScrollIndicator={false}>
      {customers.map((customer) => (
        <View key={customer.id} style={styles.serviceCard}>
          {/* Customer Header */}
          <View style={styles.serviceHeaderSection}>
            <View style={styles.serviceTitleContainer}>
              <Text style={styles.serviceName}>{customer.number}</Text>
              <View style={styles.serviceBadge}>
                <Text style={styles.serviceBadgeText}>Wait Time: {customer.waitTime}</Text>
              </View>
            </View>
          </View>
          
          {/* Customer Stats */}
          <View style={styles.statsSection}>
            <View style={styles.statCard}>
              <Ionicons name="business" size={fontSize(wp(3.5))} color="#1d4ed8" />
              <Text style={styles.statNumber}>{customer.service}</Text>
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
    borderLeftColor: '#dc2626', // Red for held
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
    color: '#dc2626', // Red for held
    flex: 1,
  },
  serviceBadge: {
    backgroundColor: '#dc2626', // Red for held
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
    borderColor: 'rgba(220, 38, 38, 0.1)', // Red border for held
  },
  statNumber: {
    fontSize: fontSize(wp(3.5)),
    fontWeight: '700',
    color: '#dc2626', // Red for held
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
    backgroundColor: '#6b7280', // Gray for forward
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
    backgroundColor: '#1d4ed8', // Blue for resume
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