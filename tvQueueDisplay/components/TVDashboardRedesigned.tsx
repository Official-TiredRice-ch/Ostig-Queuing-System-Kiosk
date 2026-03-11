import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  Animated,
} from 'react-native';
import { API_CONFIG, initializeAPI } from '../config/api';
import queueService, { QueueTicket } from '../services/queueService';
import audioAnnouncementService from '../services/audioAnnouncementService';

const { width, height } = Dimensions.get('window');

// Responsive scaling functions
const scale = (size: number) => (width / 1920) * size;
const verticalScale = (size: number) => (height / 1080) * size;
const moderateScale = (size: number, factor = 0.5) => size + (scale(size) - size) * factor;

export default function TVDashboardRedesigned() {
  const [currentServing, setCurrentServing] = useState<QueueTicket | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isConnected, setIsConnected] = useState(false);
  const pulseAnim = new Animated.Value(1);
  const lastAnnouncedKey = useRef<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Audio announcement function
  const announceTicket = useCallback(async (ticket: QueueTicket) => {
    try {
      console.log('Starting audio announcement for:', ticket.service_ticket);
      
      if (!ticket.service_ticket) {
        console.error('No ticket number provided');
        return;
      }
      
      const tellerMatch = ticket.service_by?.match(/\d+/);
      const tellerNumber = tellerMatch ? tellerMatch[0] : ticket.service_by || 'the counter';
      
      console.log('Announcing:', ticket.service_ticket, 'to Teller', tellerNumber);
      setIsSpeaking(true);
      
      const success = await audioAnnouncementService.announceTicket(
        ticket.service_ticket,
        tellerNumber
      );
      
      if (success) {
        console.log('Audio announcement started');
        setTimeout(() => {
          setIsSpeaking(false);
          console.log('Audio announcement completed');
        }, 10000);
      } else {
        console.log('Audio announcement failed to start');
        setIsSpeaking(false);
      }
    } catch (error) {
      console.error('Error announcing ticket:', error);
      setIsSpeaking(false);
    }
  }, []);

  // Monitor for announcements
  useEffect(() => {
    console.log('Checking serving data:', {
      hasServing: !!currentServing,
      ticket: currentServing?.service_ticket,
      is_calling: currentServing?.is_calling,
      servingId: currentServing?.id
    });
    
    if (currentServing && currentServing.service_ticket && currentServing.is_calling === 'call') {
      const ticketId = currentServing.service_ticket;
      const servingId = currentServing.id;
      const announcementKey = `${ticketId}-${servingId}-${currentServing.is_calling}`;
      
      if (announcementKey !== lastAnnouncedKey.current) {
        console.log('New announcement detected:', ticketId);
        lastAnnouncedKey.current = announcementKey;
        announceTicket(currentServing);
        
        setTimeout(() => {
          console.log('Marking as announced after delay:', currentServing.id);
          queueService.markAsAnnounced(currentServing.id);
        }, 5000);
      }
    }
  }, [currentServing, announceTicket]);

  // Initialize audio
  useEffect(() => {
    const initAudio = async () => {
      try {
        console.log('Initializing audio...');
        await audioAnnouncementService.initialize();
        console.log('Audio initialized successfully');
      } catch (error) {
        console.error('Audio initialization failed:', error);
      }
    };
    
    initAudio();
  }, []);

  // Initialize API
  useEffect(() => {
    const initAPI = async () => {
      try {
        console.log('Initializing API...');
        await initializeAPI();
        console.log('API initialized successfully');
      } catch (error) {
        console.error('API initialization failed:', error);
      }
    };
    
    initAPI();
  }, []);

  // Pulse animation
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  // Fetch queue data
  const fetchQueueData = useCallback(async () => {
    try {
      const serving = await queueService.getCurrentServing();
      setCurrentServing(serving);
      setIsConnected(true);
    } catch (error) {
      console.error('Error fetching queue data:', error);
      setIsConnected(false);
    }
  }, []);

  // Initial fetch and periodic refresh
  useEffect(() => {
    fetchQueueData();
    const interval = setInterval(fetchQueueData, API_CONFIG.REFRESH_INTERVAL);
    return () => clearInterval(interval);
  }, [fetchQueueData]);

  // Clock update
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, API_CONFIG.TIME_UPDATE_INTERVAL);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-PH', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-PH', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerDate}>{formatDate(currentTime)}</Text>
        </View>
        <View style={styles.timeContainer}>
          <Text style={styles.headerTime}>{formatTime(currentTime)}</Text>
          <View style={[styles.statusDot, isConnected && styles.statusConnected]} />
        </View>
      </View>

      {/* Main Content - Top and Bottom Sections */}
      <View style={styles.mainContent}>
        {/* Top Row - Info Box and Advertisement */}
        <View style={styles.topRow}>
          {/* Small Info Box */}
          <View style={styles.infoBox}>
            {isSpeaking && (
              <View style={styles.liveBadge}>
                <View style={styles.liveIndicator} />
                <Text style={styles.liveText}>LIVE</Text>
              </View>
            )}
          </View>

          {/* Advertisement Area */}
          <View style={styles.advertisementSection}>
            <Text style={styles.adPlaceholder}>ADVERTISEMENT EXAMPLE</Text>
          </View>
        </View>

        {/* Bottom Row - Now Serving Card (Centered) */}
        <View style={styles.bottomRow}>
          <View style={styles.servingSection}>
            <Text style={styles.nowServingLabel}>NOW SERVING</Text>
            
            {currentServing ? (
              <Animated.View 
                style={[
                  styles.servingCard,
                  { transform: [{ scale: pulseAnim }] }
                ]}
              >
                <Text style={styles.ticketNumber}>{currentServing.service_ticket || 'N/A'}</Text>
                <View style={styles.divider} />
                <View style={styles.tellerInfo}>
                  <Text style={styles.tellerLabel}>Teller:</Text>
                  <Text style={styles.tellerNumber}>{currentServing.service_by || 'N/A'}</Text>
                </View>
              </Animated.View>
            ) : (
              <View style={styles.servingCard}>
                <Text style={styles.noTicket}>Waiting for next ticket...</Text>
              </View>
            )}
          </View>
        </View>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Please listen for your number and proceed to the assigned counter. Thank you for trusting Rose Pharmacy!
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: width,
    height: height,
    backgroundColor: '#203a43',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: scale(40),
    paddingVertical: verticalScale(15),
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    borderBottomWidth: 2,
    borderBottomColor: '#4fc3f7',
  },
  headerDate: {
    fontSize: moderateScale(18),
    fontWeight: 'bold',
    color: '#ffffff',
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(10),
  },
  headerTime: {
    fontSize: moderateScale(24),
    color: '#ffffff',
    fontWeight: '700',
  },
  statusDot: {
    width: scale(12),
    height: scale(12),
    borderRadius: scale(6),
    backgroundColor: '#f44336',
  },
  statusConnected: {
    backgroundColor: '#4caf50',
  },
  mainContent: {
    flex: 1,
    padding: scale(25),
  },
  topRow: {
    flexDirection: 'row',
    height: '50%',
    gap: scale(25),
    marginBottom: scale(25),
  },
  infoBox: {
    width: scale(250),
    backgroundColor: 'rgba(255, 255, 255, 0.98)',
    borderRadius: scale(20),
    padding: scale(20),
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  advertisementSection: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: scale(20),
    borderWidth: 2,
    borderColor: '#4fc3f7',
  },
  adPlaceholder: {
    fontSize: moderateScale(32),
    color: '#4fc3f7',
    fontWeight: 'bold',
  },
  bottomRow: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  servingSection: {
    width: '60%',
    height: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.98)',
    borderRadius: scale(20),
    padding: scale(30),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  nowServingLabel: {
    fontSize: moderateScale(24),
    fontWeight: 'bold',
    color: '#f44336',
    textAlign: 'center',
    marginBottom: verticalScale(15),
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f44336',
    paddingHorizontal: scale(15),
    paddingVertical: verticalScale(8),
    borderRadius: scale(12),
    gap: scale(8),
  },
  liveIndicator: {
    width: scale(10),
    height: scale(10),
    borderRadius: scale(5),
    backgroundColor: '#ffffff',
  },
  liveText: {
    color: '#ffffff',
    fontSize: moderateScale(14),
    fontWeight: 'bold',
  },
  servingCard: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: scale(15),
    padding: scale(40),
    borderWidth: 3,
    borderColor: '#4fc3f7',
  },
  ticketNumber: {
    fontSize: moderateScale(120),
    fontWeight: 'bold',
    color: '#0f2027',
    textShadowColor: 'rgba(79, 195, 247, 0.3)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  divider: {
    width: '80%',
    height: 4,
    backgroundColor: '#4fc3f7',
    marginVertical: verticalScale(30),
    borderRadius: 2,
  },
  tellerInfo: {
    alignItems: 'center',
    gap: verticalScale(10),
  },
  tellerLabel: {
    fontSize: moderateScale(24),
    color: '#666',
    fontWeight: '600',
  },
  tellerNumber: {
    fontSize: moderateScale(60),
    fontWeight: 'bold',
    color: '#ff6f00',
    textShadowColor: 'rgba(255, 111, 0, 0.2)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  noTicket: {
    fontSize: moderateScale(32),
    color: '#999',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  footer: {
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    paddingVertical: verticalScale(15),
    paddingHorizontal: scale(40),
    alignItems: 'center',
    borderTopWidth: 2,
    borderTopColor: '#4fc3f7',
  },
  footerText: {
    fontSize: moderateScale(18),
    color: '#ffffff',
    fontWeight: '600',
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
});
