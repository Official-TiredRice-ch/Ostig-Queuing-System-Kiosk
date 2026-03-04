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
import * as NavigationBar from 'expo-navigation-bar';

// Import components
import ServicesComponent from '../../components/services';
import HeldComponent from '../../components/held';
import ForwardedComponent from '../../components/forwarded';
import WaitingComponent from '../../components/waiting';
import ForwardModal from '../../components/ForwardModal';
import { servingService } from '../../services/servingService';
import { heldService } from '../../services/heldService';
import { queueService } from '../../services/queueService';
import { forwardService } from '../../services/forwardService';
import { useAuth } from '../../contexts/AuthContext';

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
  const { teller, isAuthenticated } = useAuth(); // Get teller data from auth context
  const [counter] = useState(1);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      // Alert.alert('Session Expired', 'Please log in again.');
      // Navigation will be handled by _layout.tsx
    }
  }, [isAuthenticated]);
  const [held, setHeld] = useState(0); // Changed to state that will be updated
  const [forwarded, setForwarded] = useState(0); // Changed to state that will be updated
  const [waiting, setWaiting] = useState(0); // Changed to state that will be updated
  const [autoCallEnabled, setAutoCallEnabled] = useState(false); // Auto call state
  const [isStarted, setIsStarted] = useState(false);
  const [currentView, setCurrentView] = useState<ViewMode>('services');
  const [showForwardModal, setShowForwardModal] = useState(false); // Forward modal state
  const [heldCustomerToForward, setHeldCustomerToForward] = useState<any>(null); // Held customer for forwarding
  
  // Serving status state
  const [isServing, setIsServing] = useState(false);
  const [currentCustomer, setCurrentCustomer] = useState<{
    name: string;
    number: string;
    service: string;
  } | null>(null);
  
  // Serving tracking - simplified
  const [servingId, setServingId] = useState<number | null>(null);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [duration, setDuration] = useState<string>('00:00');
  const [startTimeDisplay, setStartTimeDisplay] = useState<string>('--');
  const [callCount, setCallCount] = useState<number>(0);

  const [services] = useState<ServiceData[]>([
    // Services data is now fetched directly by ServicesComponent from the queue API
    // This array is kept for backward compatibility but not used
  ]);

  const [heldCustomers] = useState<CustomerData[]>([
    { id: '1', number: 'L6', service: 'LABORATORY', waitTime: '5 min' },
    { id: '2', number: 'O4', service: 'OPD', waitTime: '3 min' },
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
  
  // Fetch held count for the logged-in teller
  const fetchHeldCount = async () => {
    if (!teller?.id) return;
    
    try {
      const heldData = await heldService.getAllHeld(teller.id);
      // Filter to only count records for this teller
      const filteredData = heldData.filter(item => item.helder_by_id === teller.id);
      setHeld(filteredData.length);
    } catch (error) {
      console.error('Error fetching held count:', error);
    }
  };
  
  // Fetch waiting count from queue
  const fetchWaitingCount = async () => {
    try {
      const allQueue = await queueService.getAllQueue();
      const waitingCount = allQueue.filter(item => item.status === 'waiting').length;
      setWaiting(waitingCount);
    } catch (error) {
      console.error('Error fetching waiting count:', error);
    }
  };
  
  // Fetch forwarded count from forward service (filtered by teller name)
  const fetchForwardedCount = async () => {
    if (!teller?.name) return;
    
    try {
      const allForwarded = await forwardService.getAllForward(teller.name);
      setForwarded(allForwarded.length);
    } catch (error) {
      console.error('Error fetching forwarded count:', error);
    }
  };
  
  // Fetch held count on mount and when teller changes
  useEffect(() => {
    fetchHeldCount();
    fetchWaitingCount();
    fetchForwardedCount();
  }, [teller?.id]);
  
  // Auto-refresh counts every 10 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      fetchHeldCount();
      fetchWaitingCount();
      fetchForwardedCount();
    }, 10000); // Refresh every 10 seconds
    
    return () => clearInterval(interval);
  }, [teller?.id]);
  
  // Refresh held count when switching to held view
  useEffect(() => {
    if (currentView === 'held') {
      fetchHeldCount();
    } else if (currentView === 'waiting') {
      fetchWaitingCount();
    } else if (currentView === 'forwarded') {
      fetchForwardedCount();
    }
  }, [currentView]);
  
  // Timer effect for duration tracking
  useEffect(() => {
    if (isServing && startTime) {
      // Update duration every second
      const interval = setInterval(() => {
        const now = new Date();
        const diffSeconds = Math.floor((now.getTime() - startTime.getTime()) / 1000);
        const mins = Math.floor(diffSeconds / 60);
        const secs = diffSeconds % 60;
        const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
        
        setDuration(formatted);
      }, 1000);
      
      // Also update immediately
      setDuration('00:00');
      
      return () => {
        clearInterval(interval);
      };
    } else {
      setDuration('00:00');
    }
  }, [isServing, startTime]);

  const handleStatusCardPress = (type: ViewMode) => {
    if (currentView === type) {
      // If already viewing this type, go back to services
      setCurrentView('services');
    } else {
      // Switch to the selected view
      setCurrentView(type);
    }
  };

  const handleStart = async () => {
    if (!isServing || !servingId) {
      Alert.alert('No Active Service', 'Please call a customer first from the Services tab.');
      return;
    }

    try {
      if (!isStarted) {
        // First call - set is_calling to 'call' to trigger TV announcement
        await servingService.updateIsCalling(servingId, 'call');
        
        // Increment call count
        const newCallCount = callCount + 1;
        setCallCount(newCallCount);
        
        // Update serving record with new call count
        await servingService.updateCallRecord(servingId, newCallCount);
        
        setIsStarted(true);
        Alert.alert('Calling', `Calling customer ${currentCustomer?.number || ''}\nCall count: ${newCallCount}\n🔊 TV will announce this ticket`);
      } else {
        // ReCall - set is_calling to 'called' to stop TV announcements
        await servingService.updateIsCalling(servingId, 'called');
        
        // Increment call count
        const newCallCount = callCount + 1;
        setCallCount(newCallCount);
        
        // Update serving record with new call count
        await servingService.updateCallRecord(servingId, newCallCount);
        
        Alert.alert('ReCalling', `ReCalling customer ${currentCustomer?.number || ''}\nCall count: ${newCallCount}\n🔇 TV announcement stopped`);
      }
    } catch (error) {
      console.error('Error updating call record:', error);
      Alert.alert('Error', 'Failed to record call. Please try again.');
    }
  };

  const handlePause = async () => {
    if (!isServing || !servingId || !currentCustomer) {
      Alert.alert('No Active Service', 'There is no customer being served currently.');
      return;
    }

    try {
      // Calculate waiting time (duration so far)
      const now = new Date();
      const waitingTimeSeconds = startTime ? Math.floor((now.getTime() - startTime.getTime()) / 1000) : 0;
      const waitingTimeFormatted = `${Math.floor(waitingTimeSeconds / 60)}m ${waitingTimeSeconds % 60}s`;
      
      // Create held service record with serving_id and helder_by_id
      await heldService.createHeld({
        serving_id: servingId,
        held_by: teller?.name || 'Teller', // Use teller name from auth context
        helder_by_id: teller?.id, // Store the teller ID
        service_name: currentCustomer.service,
        service_ticket: currentCustomer.number,
        waiting_time: waitingTimeFormatted,
      });
      
      // Refresh held count
      fetchHeldCount();
      
      // Reset serving states
      setIsServing(false);
      setCurrentCustomer(null);
      setServingId(null);
      setStartTime(null);
      setStartTimeDisplay('--');
      setDuration('00:00');
      setCallCount(0);
      setIsStarted(false);
      
      Alert.alert('Service Held', `Customer ${currentCustomer.number} has been held by ${teller?.name || 'Teller'}.\nWaiting time: ${waitingTimeFormatted}`);
    } catch (error) {
      console.error('Error holding service:', error);
      Alert.alert('Error', 'Failed to hold service. Please try again.');
    }
  };

  const handleForward = () => {
    if (!isServing || !currentCustomer) {
      Alert.alert('No Active Service', 'There is no customer being served currently.');
      return;
    }
    
    setShowForwardModal(true);
  };

  const handleForwardSubmit = async (tellerName: string, message: string) => {
    try {
      // Check if forwarding from held or from active serving
      if (heldCustomerToForward) {
        // Forwarding from held
        await forwardService.createForward({
          forward_by: teller?.name || 'Teller',
          service_id: heldCustomerToForward.serving_id,
          service_ticket: heldCustomerToForward.service_ticket,
          service_type: heldCustomerToForward.service_name,
          message: message,
          group_by: tellerName,
          waiting_time: heldCustomerToForward.waiting_time,
        });
        
        // Update serving status to forwarded
        await servingService.updateServingStatus(heldCustomerToForward.serving_id, 'forwarded');
        
        // Delete the held record
        await heldService.deleteHeld(heldCustomerToForward.id);
        
        // Refresh held count
        fetchHeldCount();
        
        // Clear held customer
        setHeldCustomerToForward(null);
        
        Alert.alert('Service Forwarded', `Customer ${heldCustomerToForward.service_ticket} has been forwarded to ${tellerName}.`);
      } else if (isServing && servingId && currentCustomer && startTime) {
        // Forwarding from active serving
        const now = new Date();
        const waitingTimeSeconds = Math.floor((now.getTime() - startTime.getTime()) / 1000);
        const waitingTimeFormatted = `${Math.floor(waitingTimeSeconds / 60)}m ${waitingTimeSeconds % 60}s`;
        
        await forwardService.createForward({
          forward_by: teller?.name || 'Teller',
          service_id: servingId,
          service_ticket: currentCustomer.number,
          service_type: currentCustomer.service,
          message: message,
          group_by: tellerName,
          waiting_time: waitingTimeFormatted,
        });
        
        // Update serving status to forwarded
        await servingService.updateServingStatus(servingId, 'forwarded');
        
        // Reset serving states
        setIsServing(false);
        setCurrentCustomer(null);
        setServingId(null);
        setStartTime(null);
        setStartTimeDisplay('--');
        setDuration('00:00');
        setCallCount(0);
        setIsStarted(false);
        
        Alert.alert('Service Forwarded', `Customer ${currentCustomer.number} has been forwarded to ${tellerName}.`);
      }
    } catch (error) {
      console.error('Error forwarding service:', error);
      Alert.alert('Error', 'Failed to forward service. Please try again.');
    }
  };

  const handleCancel = async () => {
    if (!isServing || !servingId || !startTime) {
      Alert.alert('No Active Service', 'There is no customer being served currently.');
      return;
    }

    // Show confirmation dialog
    Alert.alert(
      'Cancel Service',
      `Are you sure you want to cancel service for ${currentCustomer?.number || 'this customer'}?`,
      [
        {
          text: 'No',
          style: 'cancel'
        },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            try {
              // Calculate duration
              const now = new Date();
              const durationInSeconds = Math.floor((now.getTime() - startTime.getTime()) / 1000);
              
              // Update serving record to cancelled with duration and call count
              await servingService.cancelServing(servingId, durationInSeconds, callCount);
              
              // Reset all states
              setIsServing(false);
              setCurrentCustomer(null);
              setServingId(null);
              setStartTime(null);
              setStartTimeDisplay('--');
              setDuration('00:00');
              setCallCount(0);
              setIsStarted(false);
              
              Alert.alert('Service Cancelled', `Service cancelled.\nDuration: ${Math.floor(durationInSeconds / 60)}m ${durationInSeconds % 60}s\nCalls made: ${callCount}`);
            } catch (error) {
              console.error('Error cancelling service:', error);
              Alert.alert('Error', 'Failed to cancel service. Please try again.');
            }
          }
        }
      ]
    );
  };

  const handleComplete = async () => {
    if (!isServing || !servingId || !startTime) {
      Alert.alert('No Active Service', 'There is no customer being served currently.');
      return;
    }

    try {
      // Calculate duration
      const now = new Date();
      const durationInSeconds = Math.floor((now.getTime() - startTime.getTime()) / 1000);
      
      // Update serving record to completed with duration and call count
      await servingService.completeServing(servingId, durationInSeconds, callCount);
      
      // Reset all states
      setIsServing(false);
      setCurrentCustomer(null);
      setServingId(null);
      setStartTime(null);
      setStartTimeDisplay('--');
      setDuration('00:00');
      setCallCount(0);
      setIsStarted(false);
      
      Alert.alert('Service Completed', `Service completed successfully!\nDuration: ${Math.floor(durationInSeconds / 60)}m ${durationInSeconds % 60}s\nCalls made: ${callCount}`);
    } catch (error) {
      console.error('Error completing service:', error);
      Alert.alert('Error', 'Failed to complete service. Please try again.');
    }
  };

  const handleAutoCall = async () => {
    if (isServing) {
      Alert.alert('Already Serving', 'Please complete, cancel, hold, or forward the current service before calling another customer.');
      return;
    }

    try {
      const nextCustomer = await queueService.autoCallNext();
      
      if (!nextCustomer) {
        Alert.alert('No Customers', 'No customers waiting in queue.');
        return;
      }

      // Set start time FIRST before any async operations
      const now = new Date();
      const timeString = now.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit', 
        hour12: true 
      });
      
      // Update UI states IMMEDIATELY
      setStartTimeDisplay(timeString);
      setDuration('00:00');
      setIsServing(true);
      setCurrentCustomer({
        name: nextCustomer.customer_name,
        number: nextCustomer.service_number || `${nextCustomer.service_type}-${nextCustomer.id}`,
        service: nextCustomer.service_type,
      });
      setStartTime(now);
      setCallCount(0);
      setIsStarted(false);
      
      // Then create serving record in background
      try {
        const serving = await servingService.createServing({
          service_by: teller?.name || 'Teller',
          service_type: nextCustomer.service_type,
          service_ticket: nextCustomer.service_number || `${nextCustomer.service_type}-${nextCustomer.id}`,
        });
        
        setServingId(serving.id);
      } catch (error) {
        console.error('Error creating serving record:', error);
      }
      
      Alert.alert(
        'Auto Call', 
        `Calling ${nextCustomer.priority === 'priority' ? 'PRIORITY' : 'REGULAR'} customer\n${nextCustomer.service_number || nextCustomer.customer_name}\nService: ${nextCustomer.service_type}`
      );
    } catch (error: any) {
      console.error('Error auto calling customer:', error);
      const errorMessage = error.message || 'Failed to auto call customer. Please try again.';
      Alert.alert('Error', errorMessage);
    }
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
        return (
          <HeldComponent 
            onCustomerResumed={async (customer) => {
              // Check if already serving
              if (isServing) {
                Alert.alert('Already Serving', 'Please complete, cancel, hold, or forward the current service before resuming another customer.');
                return;
              }
              
              // Set start time FIRST before any async operations
              const now = new Date();
              const timeString = now.toLocaleTimeString('en-US', { 
                hour: '2-digit', 
                minute: '2-digit', 
                hour12: true 
              });
              
              // Update UI states IMMEDIATELY
              setStartTimeDisplay(timeString);
              setDuration('00:00');
              setIsServing(true);
              setCurrentCustomer(customer);
              setStartTime(now);
              setCallCount(0);
              setIsStarted(false);
              setServingId(customer.servingId);
              
              // Refresh held count
              fetchHeldCount();
              
              // Switch back to services view
              setCurrentView('services');
            }}
            onCustomerForwarded={(customer) => {
              setHeldCustomerToForward(customer);
              setShowForwardModal(true);
            }}
          />
        );
      case 'forwarded':
        return (
          <ForwardedComponent 
            tellerName={teller?.name}
            isServing={isServing}
            onCountUpdate={(count) => setForwarded(count)}
            onCustomerCalled={async (customer) => {
              // Check if already serving
              if (isServing) {
                Alert.alert('Already Serving', 'Please complete, cancel, hold, or forward the current service before calling another customer.');
                return;
              }
              
              // Set start time FIRST before any async operations
              const now = new Date();
              const timeString = now.toLocaleTimeString('en-US', { 
                hour: '2-digit', 
                minute: '2-digit', 
                hour12: true 
              });
              
              // Update UI states IMMEDIATELY
              setStartTimeDisplay(timeString);
              setDuration('00:00');
              setIsServing(true);
              setCurrentCustomer(customer);
              setStartTime(now);
              setCallCount(0);
              setIsStarted(false);
              
              // Then create serving record in background
              try {
                const serving = await servingService.createServing({
                  service_by: teller?.name || 'Teller',
                  service_type: customer.service,
                  service_ticket: customer.number,
                });
                
                setServingId(serving.id);
              } catch (error) {
                console.error('Error creating serving record:', error);
              }
              
              // Refresh forwarded count
              fetchForwardedCount();
              
              // Switch back to services view
              setCurrentView('services');
            }}
          />
        );
      case 'waiting':
        return (
          <WaitingComponent 
            isServing={isServing}
            onCustomerCalled={async (customer) => {
              // Check if already serving
              if (isServing) {
                Alert.alert('Already Serving', 'Please complete, cancel, hold, or forward the current service before calling another customer.');
                return;
              }
              
              // Set start time FIRST before any async operations
              const now = new Date();
              const timeString = now.toLocaleTimeString('en-US', { 
                hour: '2-digit', 
                minute: '2-digit', 
                hour12: true 
              });
              
              // Update UI states IMMEDIATELY
              setStartTimeDisplay(timeString);
              setDuration('00:00');
              setIsServing(true);
              setCurrentCustomer(customer);
              setStartTime(now);
              setCallCount(0);
              setIsStarted(false);
              
              // Then create serving record in background
              try {
                const serving = await servingService.createServing({
                  service_by: teller?.name || 'Teller',
                  service_type: customer.service,
                  service_ticket: customer.number,
                });
                
                setServingId(serving.id);
              } catch (error) {
                console.error('Error creating serving record:', error);
              }
              
              // Refresh waiting count
              fetchWaitingCount();
              
              // Switch back to services view
              setCurrentView('services');
            }}
          />
        );
      default:
        return (
          <ServicesComponent 
            isServing={isServing}
            onCustomerCalled={async (customer) => {
              // Check if already serving
              if (isServing) {
                Alert.alert('Already Serving', 'Please complete, cancel, hold, or forward the current service before calling another customer.');
                return;
              }
              
              // Set start time FIRST before any async operations
              const now = new Date();
              const timeString = now.toLocaleTimeString('en-US', { 
                hour: '2-digit', 
                minute: '2-digit', 
                hour12: true 
              });
              
              // Update UI states IMMEDIATELY
              setStartTimeDisplay(timeString);
              setDuration('00:00');
              setIsServing(true);
              setCurrentCustomer(customer);
              setStartTime(now);
              setCallCount(0);
              setIsStarted(false);
              
              // Then create serving record in background
              try {
                const serving = await servingService.createServing({
                  service_by: 'Teller',
                  service_type: customer.service,
                  service_ticket: customer.number,
                });
                
                setServingId(serving.id);
              } catch (error) {
                console.error('Error creating serving record:', error);
              }
            }}
            onServiceCompleted={async () => {
              try {
                if (servingId && startTime) {
                  const now = new Date();
                  const durationInSeconds = Math.floor((now.getTime() - startTime.getTime()) / 1000);
                  
                  await servingService.completeServing(servingId, durationInSeconds, callCount);
                }
                
                // Reset ALL states
                setIsServing(false);
                setCurrentCustomer(null);
                setServingId(null);
                setStartTime(null);
                setStartTimeDisplay('--');
                setDuration('00:00');
                setCallCount(0);
                setIsStarted(false);
              } catch (error) {
                console.error('Error completing serving record:', error);
                Alert.alert('Error', 'Failed to complete serving record');
              }
            }}
          />
        );
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <View style={styles.container}>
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
          <TouchableOpacity 
            style={[styles.statusCard, styles.autoCallCard]}
            onPress={handleAutoCall}
          >
            <View style={styles.statusIcon}>
              <Ionicons name="repeat-outline" size={fontSize(wp(4.5))} color="#fff" />
            </View>
            <Text style={styles.statusLabel}>Auto Call</Text>
            <Text style={styles.statusNumber}>{autoCallEnabled ? 'ON' : 'TAP'}</Text>
          </TouchableOpacity>
        </View>

        {/* Main Content Area */}
        <View style={styles.mainContent}>
          {renderMainContent()}
        </View>

        {/* Bottom Status */}
        <View style={styles.bottomStatus}>
          <View style={styles.statusItem}>
            <Ionicons name="play-circle-outline" size={fontSize(wp(4))} color="#1d4ed8" />
            <Text style={styles.statusText}>Start: {startTimeDisplay}</Text>
          </View>
          <View style={styles.statusItem}>
            <Ionicons name="time-outline" size={fontSize(wp(4))} color="#1d4ed8" />
            <Text style={styles.statusText}>Duration: {duration}</Text>
          </View>
          <View style={styles.statusItem}>
            {isServing ? (
              <>
                <Ionicons name="person-outline" size={fontSize(wp(4))} color="#d97706" />
                <Text style={[styles.statusText, { color: '#d97706' }]}>
                  Serving: {currentCustomer?.number || 'N/A'}
                </Text>
              </>
            ) : (
              <>
                <Ionicons name="checkmark-circle-outline" size={fontSize(wp(4))} color="#059669" />
                <Text style={styles.statusText}>Ready to serve</Text>
              </>
            )}
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionContainer}>
          <TouchableOpacity 
            style={[styles.actionButton, styles.startButton, isStarted && styles.stopButton]}
            onPress={handleStart}
          >
            <Ionicons 
              name={isStarted ? "refresh" : "call-outline"} 
              size={fontSize(wp(5))} 
              color="#fff" 
            />
            <Text style={styles.actionButtonText}>{isStarted ? 'ReCall' : 'Call'}</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.actionButton, styles.pauseButton]}
            onPress={handlePause}
          >
            <Ionicons name="hand-left-outline" size={fontSize(wp(5))} color="#fff" />
            <Text style={styles.actionButtonText}>Held</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.actionButton, styles.nextButton]}
            onPress={handleForward}
          >
            <Ionicons name="play-forward" size={fontSize(wp(5))} color="#fff" />
            <Text style={styles.actionButtonText}>Forward</Text>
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

      {/* Forward Modal */}
      <ForwardModal
        visible={showForwardModal}
        onClose={() => {
          setShowForwardModal(false);
          setHeldCustomerToForward(null);
        }}
        onForward={handleForwardSubmit}
        customerNumber={heldCustomerToForward?.service_ticket || currentCustomer?.number || ''}
        waitingTime={heldCustomerToForward?.waiting_time || duration}
        currentTellerName={teller?.name}
      />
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