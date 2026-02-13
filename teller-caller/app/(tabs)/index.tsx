import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Alert,
  PixelRatio,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import * as NavigationBar from 'expo-navigation-bar';

// Import components
import ServicesComponent from '../../components/services';
import HeldComponent from '../../components/held';
import ForwardedComponent from '../../components/forwarded';
import WaitingComponent from '../../components/waiting';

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

const minTouchTarget = isAndroid ? normalize(48) : normalize(44);

interface ServiceData {
  name: string;
  last: string;
  regCount: number;
  priCount: number;
}

interface CustomerData {
  id: string;
  number: string;
  service: string;
  waitTime: string;
}

interface HeldCustomer {
  id: string;
  number: string;
  service: string;
  waitTime: string;
}

type ViewMode = 'services' | 'held' | 'forwarded' | 'waiting';

export default function HomeScreen() {
  const [counter] = useState(1);
  const [held] = useState(2);
  const [forwarded] = useState(1);
  const [waiting] = useState(4);
  const [isStarted, setIsStarted] = useState(false);
  const [duration] = useState('00:00');
  const [currentView, setCurrentView] = useState<ViewMode>('services');

  const [services] = useState<ServiceData[]>([
    { name: 'CASHIER', last: 'C3', regCount: 2, priCount: 0 },
    { name: 'LABORATORY', last: 'PL9', regCount: 0, priCount: 0 },
    { name: 'OPD', last: 'O4', regCount: 2, priCount: 0 },
  ]);

  const [heldCustomers] = useState<CustomerData[]>([
    { id: '1', number: 'L6', service: 'LABORATORY', waitTime: '5 min' },
    { id: '2', number: 'O4', service: 'OPD', waitTime: '3 min' },
  ]);

  const [forwardedCustomers] = useState<CustomerData[]>([
    { id: '1', number: 'C2', service: 'CASHIER', waitTime: '2 min' },
  ]);

  const [waitingCustomers] = useState<CustomerData[]>([
    { id: '1', number: 'C4', service: 'CASHIER', waitTime: '1 min' },
    { id: '2', number: 'L7', service: 'LABORATORY', waitTime: '4 min' },
    { id: '3', number: 'O5', service: 'OPD', waitTime: '6 min' },
    { id: '4', number: 'C5', service: 'CASHIER', waitTime: '2 min' },
  ]);

  // Ensure navigation bar stays hidden
  useEffect(() => {
    if (Platform.OS === 'android') {
      NavigationBar.setVisibilityAsync('hidden');
    }
  }, []);

  const handleStatusCardPress = (type: ViewMode) => {
    if (currentView === type) {
      // If already viewing this type, go back to services
      setCurrentView('services');
    } else {
      // Switch to the selected view
      setCurrentView(type);
    }
  };

  const handleStart = () => {
    setIsStarted(!isStarted);
    Alert.alert(isStarted ? 'Stopped' : 'Started', `Teller service ${isStarted ? 'stopped' : 'started'}`);
  };

  const handlePause = () => {
    Alert.alert('Paused', 'Service paused');
  };

  const handleNext = () => {
    Alert.alert('Next', 'Calling next customer');
  };

  const handleCancel = () => {
    Alert.alert('Cancel', 'Current call cancelled');
  };

  const handleComplete = () => {
    Alert.alert('Complete', 'Service completed');
  };

  const handleRegularCall = (serviceName: string) => {
    Alert.alert('Regular Call', `Calling regular customer for ${serviceName}`);
  };

  const handlePriorityCall = (serviceName: string) => {
    Alert.alert('Priority Call', `Calling priority customer for ${serviceName}`);
  };

  const renderMainContent = () => {
    switch (currentView) {
      case 'held':
        return <HeldComponent customers={heldCustomers} />;
      case 'forwarded':
        return <ForwardedComponent customers={forwardedCustomers} />;
      case 'waiting':
        return <WaitingComponent customers={waitingCustomers} />;
      default:
        return <ServicesComponent services={services} />;
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar style="dark" backgroundColor="#1e40af" />
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={styles.tellerIcon}>
              <Text style={styles.tellerIconText}>T</Text>
            </View>
            <View>
              <Text style={styles.headerTitle}>teller</Text>
              <Text style={styles.headerSubtitle}>Counter {counter}</Text>
            </View>
          </View>
          <View style={styles.headerCenter}>
            <Text style={styles.dashboardTitle}>Dashboard</Text>
          </View>
        </View>

        {/* Status Cards */}
        <View style={styles.statusContainer}>
          <TouchableOpacity 
            style={[
              styles.statusCard, 
              styles.heldCard,
              currentView === 'held' && styles.activeCard,
              currentView === 'held' && styles.activeHeldCard
            ]}
            onPress={() => handleStatusCardPress('held')}
          >
            <View style={styles.statusIcon}>
              <Ionicons name="hand-left-outline" size={fontSize(wp(4.5))} color="#fff" />
            </View>
            <Text style={styles.statusLabel}>Held</Text>
            <Text style={styles.statusNumber}>{held}</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[
              styles.statusCard, 
              styles.forwardedCard,
              currentView === 'forwarded' && styles.activeCard,
              currentView === 'forwarded' && styles.activeForwardedCard
            ]}
            onPress={() => handleStatusCardPress('forwarded')}
          >
            <View style={styles.statusIcon}>
              <Ionicons name="arrow-forward-outline" size={fontSize(wp(4.5))} color="#fff" />
            </View>
            <Text style={styles.statusLabel}>Forwarded</Text>
            <Text style={styles.statusNumber}>{forwarded}</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[
              styles.statusCard, 
              styles.waitingCard,
              currentView === 'waiting' && styles.activeCard,
              currentView === 'waiting' && styles.activeWaitingCard
            ]}
            onPress={() => handleStatusCardPress('waiting')}
          >
            <View style={styles.statusIcon}>
              <Ionicons name="people-outline" size={fontSize(wp(4.5))} color="#fff" />
            </View>
            <Text style={styles.statusLabel}>Waiting</Text>
            <Text style={styles.statusNumber}>{waiting}</Text>
          </TouchableOpacity>
          <View style={[styles.statusCard, styles.autoCallCard]}>
            <View style={styles.statusIcon}>
              <Ionicons name="repeat-outline" size={fontSize(wp(4.5))} color="#fff" />
            </View>
            <Text style={styles.statusLabel}>Auto Call</Text>
            <Text style={styles.statusNumber}>ON</Text>
          </View>
        </View>

        {/* Main Content Area */}
        <View style={styles.mainContent}>
          {renderMainContent()}
        </View>

        {/* Bottom Status */}
        <View style={styles.bottomStatus}>
          <View style={styles.statusItem}>
            <Ionicons name="play-circle-outline" size={fontSize(wp(4))} color="#1d4ed8" />
            <Text style={styles.statusText}>Start: --</Text>
          </View>
          <View style={styles.statusItem}>
            <Ionicons name="time-outline" size={fontSize(wp(4))} color="#1d4ed8" />
            <Text style={styles.statusText}>Duration: {duration}</Text>
          </View>
          <View style={styles.statusItem}>
            <Ionicons name="checkmark-circle-outline" size={fontSize(wp(4))} color="#059669" />
            <Text style={styles.statusText}>Ready to serve</Text>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionContainer}>
          <TouchableOpacity 
            style={[styles.actionButton, styles.startButton, isStarted && styles.stopButton]}
            onPress={handleStart}
          >
            <Ionicons 
              name={isStarted ? "refresh" : "play"} 
              size={fontSize(wp(5))} 
              color="#fff" 
            />
            <Text style={styles.actionButtonText}>{isStarted ? 'Stop' : 'Start'}</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.actionButton, styles.pauseButton]}
            onPress={handlePause}
          >
            <Ionicons name="pause" size={fontSize(wp(5))} color="#fff" />
            <Text style={styles.actionButtonText}>Pause</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.actionButton, styles.nextButton]}
            onPress={handleNext}
          >
            <Ionicons name="play-forward" size={fontSize(wp(5))} color="#fff" />
            <Text style={styles.actionButtonText}>Next</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.actionButton, styles.cancelButton]}
            onPress={handleCancel}
          >
            <Ionicons name="close" size={fontSize(wp(5))} color="#fff" />
            <Text style={styles.actionButtonText}>Cancel</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.actionButton, styles.completeButton]}
            onPress={handleComplete}
          >
            <Ionicons name="checkmark" size={fontSize(wp(5))} color="#fff" />
            <Text style={styles.actionButtonText}>Complete</Text>
          </TouchableOpacity>
        </View>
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
  header: {
    backgroundColor: '#1e40af',
    paddingHorizontal: spacing(4),
    paddingVertical: spacing(2.5),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: hp(8),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  tellerIcon: {
    width: adaptiveSize(wp(8), wp(9), wp(10), wp(11), wp(8)),
    height: adaptiveSize(wp(8), wp(9), wp(10), wp(11), wp(8)),
    backgroundColor: '#1d4ed8',
    borderRadius: spacing(3),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing(3),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 5,
  },
  tellerIconText: {
    color: '#fff',
    fontSize: fontSize(wp(4.5)),
    fontWeight: 'bold',
  },
  headerTitle: {
    color: '#fff',
    fontSize: fontSize(wp(4)),
    fontWeight: 'bold',
  },
  headerSubtitle: {
    color: '#9ca3af',
    fontSize: fontSize(wp(2.8)),
    marginTop: hp(0.2),
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  dashboardTitle: {
    color: '#fff',
    fontSize: fontSize(wp(4.5)),
    fontWeight: 'bold',
  },
  statusContainer: {
    flexDirection: 'row',
    paddingHorizontal: spacing(4),
    paddingVertical: spacing(3),
    gap: spacing(2),
    flexWrap: isVerySmallDevice ? 'wrap' : 'nowrap',
    backgroundColor: '#f8fafc',
  },
  statusCard: {
    flex: isVerySmallDevice ? 0 : 1,
    width: isVerySmallDevice ? '48%' : 'auto',
    paddingVertical: spacing(3),
    paddingHorizontal: spacing(2),
    borderRadius: spacing(4),
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: minTouchTarget * 1.6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 5,
    gap: spacing(1),
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  activeCard: {
    borderWidth: 3,
    borderColor: '#fc0000ff',
    shadowOpacity: 0.2,
    elevation: 8,
    transform: [{ scale: 1.02 }],
  },
  activeHeldCard: {
    backgroundColor: '#4f46e5', // Red when held is active
  },
  activeForwardedCard: {
    backgroundColor: '#7c3aed', // Purple when forwarded is active
  },
  activeWaitingCard: {
    backgroundColor: '#d97706', // Orange when waiting is active
  },
  statusIcon: {
    marginBottom: spacing(0.5),
  },
  heldCard: {
    backgroundColor: '#4f46e5',
  },
  forwardedCard: {
    backgroundColor: '#7c3aed',
  },
  waitingCard: {
    backgroundColor: '#d97706',
  },
  autoCallCard: {
    backgroundColor: '#059669',
  },
  statusLabel: {
    color: '#fff',
    fontSize: fontSize(wp(2.2)),
    fontWeight: '600',
    textAlign: 'center',
  },
  statusNumber: {
    color: '#fff',
    fontSize: fontSize(wp(3.5)),
    fontWeight: 'bold',
    textAlign: 'center',
  },
  mainContent: {
    flex: 1,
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
  bottomStatus: {
    backgroundColor: '#ffffff',
    paddingVertical: spacing(3),
    paddingHorizontal: spacing(4),
    flexDirection: isVerySmallDevice ? 'column' : 'row',
    justifyContent: 'space-between',
    alignItems: isVerySmallDevice ? 'flex-start' : 'center',
    gap: isVerySmallDevice ? spacing(2) : spacing(3),
    minHeight: minTouchTarget * 1.3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 4,
    borderTopWidth: 1,
    borderTopColor: 'rgba(59, 130, 246, 0.1)',
  },
  statusItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(1.5),
  },
  statusText: {
    fontSize: fontSize(wp(2.8)),
    color: '#4b5563',
    fontWeight: '500',
  },
  actionContainer: {
    flexDirection: 'row',
    paddingHorizontal: spacing(4),
    paddingVertical: spacing(3),
    gap: spacing(2.5),
    backgroundColor: '#ffffff',
    paddingBottom: Platform.OS === 'ios' ? spacing(6) : spacing(4),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(59, 130, 246, 0.15)',
  },
  actionButton: {
    flex: 1,
    paddingVertical: spacing(2.5),
    borderRadius: spacing(4),
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: minTouchTarget * 1.4,
    flexDirection: 'column',
    gap: spacing(1.5),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
    position: 'relative',
    overflow: 'hidden',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: fontSize(wp(2.2)),
    fontWeight: '600',
    textAlign: 'center',
  },
  startButton: {
    backgroundColor: '#1d4ed8',
  },
  stopButton: {
    backgroundColor: '#4b5563',
  },
  pauseButton: {
    backgroundColor: '#d97706',
  },
  nextButton: {
    backgroundColor: '#4b5563',
  },
  cancelButton: {
    backgroundColor: '#dc2626',
  },
  completeButton: {
    backgroundColor: '#059669',
  },
});