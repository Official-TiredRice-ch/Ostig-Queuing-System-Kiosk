import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  FlatList,
  Animated,
} from 'react-native';
import { API_CONFIG, initializeAPI } from '../config/api';
import queueService, { QueueTicket } from '../services/queueService';
import audioAnnouncementService from '../services/audioAnnouncementService';

const { width, height } = Dimensions.get('window');

// Responsive scaling functions
const scale = (size: number) => (width / 1920) * size; // Based on 1920px width (Full HD)
const verticalScale = (size: number) => (height / 1080) * size; // Based on 1080px height
const moderateScale = (size: number, factor = 0.5) => size + (scale(size) - size) * factor;

export default function TVDashboardEnhanced() {
  const [currentServing, setCurrentServing] = useState<QueueTicket | null>(null);
  const [waitingQueue, setWaitingQueue] = useState<QueueTicket[]>([]);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isConnected, setIsConnected] = useState(false);
  const pulseAnim = new Animated.Value(1);
  const lastAnnouncedKey = useRef<string | null>(null); // Changed to track ticket+timestamp
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Audio announcement function using web TTS
  const announceTicket = useCallback(async (ticket: QueueTicket) => {
      try {
        console.log('Starting audio announcement for:', ticket.service_ticket);

        // Validate ticket data
        if (!ticket.service_ticket) {
          console.error('No ticket number provided');
          return;
        }

        // Extract teller number from service_by (e.g., "Teller 1" -> "1")
        const tellerMatch = ticket.service_by?.match(/\d+/);
        const tellerNumber = tellerMatch ? tellerMatch[0] : ticket.service_by || 'the counter';

        console.log('Announcing:', ticket.service_ticket, 'to Teller', tellerNumber);
        setIsSpeaking(true);

        // Use audio announcement service
        const success = await audioAnnouncementService.announceTicket(
          ticket.service_ticket,
          tellerNumber
        );

        if (success) {
          console.log('Audio announcement started');
          // Set speaking to false after 10 seconds (estimated announcement duration)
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
    }, [])

  // Monitor for new serving tickets and announce them
  useEffect(() => {
    console.log('🔍 Checking serving data:', {
      hasServing: !!currentServing,
      ticket: currentServing?.service_ticket,
      is_calling: currentServing?.is_calling,
      servingId: currentServing?.id
    });
    
    if (currentServing && currentServing.service_ticket && currentServing.is_calling === 'call') {
      const ticketId = currentServing.service_ticket;
      const servingId = currentServing.id;
      
      // Create a unique key combining ticket ID and serving record ID
      // This allows re-announcing the same ticket if is_calling is set back to 'call'
      const announcementKey = `${ticketId}-${servingId}-${currentServing.is_calling}`;
      
      console.log('🎯 Announcement check:', {
        announcementKey,
        lastKey: lastAnnouncedKey.current,
        willAnnounce: announcementKey !== lastAnnouncedKey.current
      });
      
      // Only announce if this is a new announcement (different key from last announced)
      if (announcementKey !== lastAnnouncedKey.current) {
        console.log('🎫 New announcement detected:', ticketId, 'is_calling:', currentServing.is_calling);
        lastAnnouncedKey.current = announcementKey;
        
        // Announce immediately
        announceTicket(currentServing);
        
        // Mark as announced after speech completes (5 seconds delay to ensure speech finishes)
        setTimeout(() => {
          console.log('✅ Marking as announced after delay:', currentServing.id);
          queueService.markAsAnnounced(currentServing.id);
        }, 5000); // Wait 5 seconds to ensure speech completes
      }
    } else {
      console.log('⏭️ Skipping announcement:', {
        reason: !currentServing ? 'No serving data' :
                !currentServing.service_ticket ? 'No ticket number' :
                currentServing.is_calling !== 'call' ? `is_calling is ${currentServing.is_calling}` :
                'Unknown'
      });
    }
  }, [currentServing, announceTicket]);

  // Initialize audio on mount
  useEffect(() => {
    const initAudio = async () => {
      try {
        console.log('🚀 TV: Initializing audio...');
        await audioAnnouncementService.initialize();
        console.log('✅ TV: Audio initialized successfully');
      } catch (error) {
        console.error('❌ TV: Audio initialization failed:', error);
      }
    };
    
    initAudio();
  }, []);

  // Initialize API on mount
  useEffect(() => {
    const initAPI = async () => {
      try {
        console.log('🚀 TV: Initializing API...');
        await initializeAPI();
        console.log('✅ TV: API initialized successfully');
      } catch (error) {
        console.error('❌ TV: API initialization failed:', error);
      }
    };
    
    initAPI();
  }, []);

  // Pulse animation for now serving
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
      const [serving, waiting] = await Promise.all([
        queueService.getCurrentServing(),
        queueService.getWaitingQueue(),
      ]);
      
      setCurrentServing(serving);
      setWaitingQueue(waiting.slice(0, 6));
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
          <Text style={styles.headerTitle}>Queue Management System</Text>
          <Text style={styles.headerDate}>{formatDate(currentTime)}</Text>
        </View>
        <View style={styles.timeContainer}>
          <Text style={styles.headerTime}>{formatTime(currentTime)}</Text>
          <View style={[styles.statusDot, isConnected && styles.statusConnected]} />
        </View>
      </View>

      {/* Main Content */}
      <View style={styles.mainContent}>
        {/* Now Serving Section */}
        <View style={styles.servingSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>NOW SERVING</Text>
            <View style={styles.badgeContainer}>
              {isSpeaking && (
                <View style={styles.speakingBadge}>
                  <Text style={styles.speakingText}>🔊 ANNOUNCING</Text>
                </View>
              )}
              <View style={styles.liveBadge}>
                <View style={styles.liveIndicator} />
                <Text style={styles.liveText}>LIVE</Text>
              </View>
            </View>
          </View>
          
          {currentServing ? (
            <Animated.View 
              style={[
                styles.servingCard,
                { transform: [{ scale: pulseAnim }] }
              ]}
            >
              <Text style={styles.ticketNumber}>{currentServing.service_ticket || 'N/A'}</Text>
              <View style={styles.divider} />
              <View style={styles.servingDetails}>
                <Text style={styles.serviceName}>{currentServing.service_type}</Text>
                <View style={styles.counterInfo}>
                  <Text style={styles.counterLabel}>TELLER</Text>
                  <Text style={styles.counterNumber}>{currentServing.service_by || 'N/A'}</Text>
                </View>
              </View>
            </Animated.View>
          ) : (
            <View style={styles.servingCard}>
              <Text style={styles.noTicket}>Waiting for next ticket...</Text>
            </View>
          )}
        </View>

        {/* Waiting Queue Section */}
        <View style={styles.queueSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>WAITING QUEUE</Text>
            <View style={styles.queueCount}>
              <Text style={styles.queueCountText}>{waitingQueue.length}</Text>
            </View>
          </View>
          
          <FlatList
            data={waitingQueue}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item, index }) => (
              <View style={[
                styles.queueItem,
                index === 0 && styles.queueItemNext
              ]}>
                <View style={styles.queueInfo}>
                  <Text style={styles.queueTicket}>{item.service_number || 'N/A'}</Text>
                  <Text style={styles.queueService}>{item.service_type}</Text>
                </View>
                {index === 0 && (
                  <View style={styles.nextBadge}>
                    <Text style={styles.nextText}>NEXT</Text>
                  </View>
                )}
              </View>
            )}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyQueue}>No tickets in queue</Text>
              </View>
            }
            showsVerticalScrollIndicator={false}
          />
        </View>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          🔔 Please listen for your ticket number • Thank you for your patience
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
    paddingVertical: verticalScale(20),
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    borderBottomWidth: 2,
    borderBottomColor: '#4fc3f7',
  },
  headerTitle: {
    fontSize: moderateScale(32),
    fontWeight: 'bold',
    color: '#ffffff',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  headerDate: {
    fontSize: moderateScale(34),
    color: '#b3e5fc',
    fontWeight: 'bold',
    marginTop: 3,
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(10),
  },
  headerTime: {
    fontSize: moderateScale(38),
    color: '#ffffff',
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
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
    flexDirection: 'row',
    padding: scale(25),
    gap: scale(25),
  },
  servingSection: {
    flex: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.98)',
    borderRadius: scale(20),
    padding: scale(25),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: verticalScale(20),
  },
  sectionTitle: {
    fontSize: moderateScale(24),
    fontWeight: 'bold',
    color: '#0f2027',
    letterSpacing: 1,
  },
  badgeContainer: {
    flexDirection: 'row',
    gap: scale(10),
    alignItems: 'center',
  },
  speakingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ff6f00',
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(6),
    borderRadius: scale(12),
  },
  speakingText: {
    color: '#ffffff',
    fontSize: moderateScale(12),
    fontWeight: 'bold',
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f44336',
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(6),
    borderRadius: scale(12),
    gap: scale(6),
  },
  liveIndicator: {
    width: scale(8),
    height: scale(8),
    borderRadius: scale(4),
    backgroundColor: '#ffffff',
  },
  liveText: {
    color: '#ffffff',
    fontSize: moderateScale(12),
    fontWeight: 'bold',
  },
  servingCard: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: scale(15),
    padding: scale(25),
    borderWidth: 3,
    borderColor: '#4fc3f7',
  },
  ticketNumber: {
    fontSize: moderateScale(80),
    fontWeight: 'bold',
    color: '#0f2027',
    textShadowColor: 'rgba(79, 195, 247, 0.3)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  divider: {
    width: '80%',
    height: 3,
    backgroundColor: '#4fc3f7',
    marginVertical: verticalScale(15),
    borderRadius: 2,
  },
  servingDetails: {
    alignItems: 'center',
    gap: verticalScale(10),
  },
  serviceName: {
    fontSize: moderateScale(28),
    fontWeight: '700',
    color: '#2c5364',
    textAlign: 'center',
  },
  counterInfo: {
    alignItems: 'center',
    marginTop: verticalScale(12),
    gap: verticalScale(6),
  },
  counterLabel: {
    fontSize: moderateScale(18),
    color: '#666',
    fontWeight: '600',
  },
  counterNumber: {
    fontSize: moderateScale(50),
    fontWeight: 'bold',
    color: '#ff6f00',
    textShadowColor: 'rgba(255, 111, 0, 0.2)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  tellerName: {
    fontSize: moderateScale(20),
    color: '#666',
    marginTop: verticalScale(8),
  },
  noTicket: {
    fontSize: moderateScale(28),
    color: '#999',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  queueSection: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.98)',
    borderRadius: scale(20),
    padding: scale(25),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  queueCount: {
    backgroundColor: '#4fc3f7',
    width: scale(40),
    height: scale(40),
    borderRadius: scale(20),
    justifyContent: 'center',
    alignItems: 'center',
  },
  queueCountText: {
    fontSize: moderateScale(20),
    fontWeight: 'bold',
    color: '#ffffff',
  },
  queueItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f5f5f5',
    borderRadius: scale(12),
    padding: scale(15),
    marginBottom: verticalScale(10),
    borderLeftWidth: 4,
    borderLeftColor: '#4fc3f7',
  },
  queueItemNext: {
    backgroundColor: '#fff3e0',
    borderLeftColor: '#ff6f00',
    borderWidth: 2,
    borderColor: '#ff6f00',
  },
  queueInfo: {
    flex: 1,
  },
  queueTicket: {
    fontSize: moderateScale(32),
    fontWeight: 'bold',
    color: '#0f2027',
    marginBottom: verticalScale(4),
    letterSpacing: 1,
  },
  queueService: {
    fontSize: moderateScale(16),
    color: '#666',
  },
  nextBadge: {
    backgroundColor: '#ff6f00',
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(4),
    borderRadius: scale(10),
  },
  nextText: {
    color: '#ffffff',
    fontSize: moderateScale(14),
    fontWeight: 'bold',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: verticalScale(40),
  },
  emptyQueue: {
    fontSize: moderateScale(20),
    color: '#999',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  footer: {
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    paddingVertical: verticalScale(15),
    alignItems: 'center',
    borderTopWidth: 2,
    borderTopColor: '#4fc3f7',
  },
  footerText: {
    fontSize: moderateScale(50),
    color: '#ffffff',
    fontWeight: '600',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
});
