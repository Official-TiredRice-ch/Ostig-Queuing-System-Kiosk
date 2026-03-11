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

// Responsive scaling functions - improved for all screen sizes
const scale = (size: number) => (width / 1920) * size; // Based on 1920px width (Full HD)
const verticalScale = (size: number) => (height / 1080) * size; // Based on 1080px height
const moderateScale = (size: number, factor = 0.5) => size + (scale(size) - size) * factor;

// Use percentage-based sizing for better flexibility
const wp = (percentage: number) => (width * percentage) / 100;
const hp = (percentage: number) => (height * percentage) / 100;

// Sample advertisements - you can customize these later
const ADVERTISEMENTS = [
  {
    id: 1,
    title: "Special Promo!",
    subtitle: "Get 20% OFF on selected items",
    description: "Valid until end of month",
    bgColor: '#ff6f00',
    icon: '🎉',
  },
  {
    id: 2,
    title: "New Services Available",
    subtitle: "Fast & Convenient Processing",
    description: "Ask our staff for more details",
    bgColor: '#4fc3f7',
    icon: '✨',
  },
  {
    id: 3,
    title: "Thank You!",
    subtitle: "For choosing our services",
    description: "We appreciate your trust",
    bgColor: '#66bb6a',
    icon: '💙',
  },
];

export default function TVDashboardEnhanced() {
  const [currentServing, setCurrentServing] = useState<QueueTicket | null>(null);
  const [servingHistory, setServingHistory] = useState<QueueTicket[]>([]);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isConnected, setIsConnected] = useState(false);
  const pulseAnim = new Animated.Value(1);
  const lastAnnouncedKey = useRef<string | null>(null); // Changed to track ticket+timestamp
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [currentAdIndex, setCurrentAdIndex] = useState(0);
  const fadeAnim = useRef(new Animated.Value(1)).current;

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
      const serving = await queueService.getCurrentServing();
      const history = await queueService.getServingHistory(2); // Get last 2 served tickets
      
      console.log('📊 TV Dashboard - Current Serving:', serving);
      console.log('📊 TV Dashboard - History:', history);
      
      setCurrentServing(serving);
      setServingHistory(history);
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

  // Advertisement rotation with fade effect
  useEffect(() => {
    const adInterval = setInterval(() => {
      // Fade out
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }).start(() => {
        // Change ad
        setCurrentAdIndex((prev) => (prev + 1) % ADVERTISEMENTS.length);
        // Fade in
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }).start();
      });
    }, 5000); // Change ad every 5 seconds

    return () => clearInterval(adInterval);
  }, [fadeAnim]);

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
        {/* Large Advertisement Area - Takes most of the screen */}
        <Animated.View 
          style={[
            styles.advertisementSection,
            { 
              backgroundColor: ADVERTISEMENTS[currentAdIndex].bgColor,
              opacity: fadeAnim 
            }
          ]}
        >
          <View style={styles.adContent}>
            <Text style={styles.adIcon}>{ADVERTISEMENTS[currentAdIndex].icon}</Text>
            <Text style={styles.adTitle}>{ADVERTISEMENTS[currentAdIndex].title}</Text>
            <Text style={styles.adSubtitle}>{ADVERTISEMENTS[currentAdIndex].subtitle}</Text>
            <Text style={styles.adDescription}>{ADVERTISEMENTS[currentAdIndex].description}</Text>
            
            {/* Ad indicator dots */}
            <View style={styles.adIndicators}>
              {ADVERTISEMENTS.map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.adDot,
                    index === currentAdIndex && styles.adDotActive
                  ]}
                />
              ))}
            </View>
          </View>
        </Animated.View>

        {/* Compact Now Serving Section with 3 cards */}
        <View style={styles.servingContainer}>
          {/* Current Serving Card - White background with full details */}
          <View style={styles.servingSection}>
            <View style={styles.servingHeader}>
              <Text style={styles.nowServingLabel}>NOW SERVING</Text>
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
                <View style={styles.tellerSection}>          
                  <Text style={styles.tellerNumber} numberOfLines={1} adjustsFontSizeToFit>{currentServing.service_by || 'N/A'}</Text>
                </View>
                <View style={styles.verticalDivider} />
                <View style={styles.ticketNumberSection}>
                  <Text style={styles.ticketNumber} numberOfLines={1} adjustsFontSizeToFit>{currentServing.service_ticket || 'N/A'}</Text>
                </View>
              </Animated.View>
            ) : (
              <View style={styles.servingCard}>
                <Text style={styles.noTicket}>Waiting for next ticket...</Text>
              </View>
            )}
          </View>

          {/* History Cards - Clean white cards */}
          <View style={styles.historyCardsContainer}>
            {/* Previous Ticket #1 */}
            <View style={styles.historyCard}>
              <View style={styles.historyContent}>
                <Text style={styles.historyLabel}>Teller</Text>
                <Text style={styles.historyTeller} numberOfLines={1} adjustsFontSizeToFit>{servingHistory[0]?.service_by || '-'}</Text>
              </View>
              <View style={styles.historyDivider} />
              <View style={styles.historyTicketSection}>
                <Text style={styles.historyTicket} numberOfLines={1} adjustsFontSizeToFit>{servingHistory[0]?.service_ticket || '-'}</Text>
              </View>
            </View>

            {/* Previous Ticket #2 */}
            <View style={styles.historyCard}>
              <View style={styles.historyContent}>
                <Text style={styles.historyLabel}>Teller</Text>
                <Text style={styles.historyTeller} numberOfLines={1} adjustsFontSizeToFit>{servingHistory[1]?.service_by || '-'}</Text>
              </View>
              <View style={styles.historyDivider} />
              <View style={styles.historyTicketSection}>
                <Text style={styles.historyTicket} numberOfLines={1} adjustsFontSizeToFit>{servingHistory[1]?.service_ticket || '-'}</Text>
              </View>
            </View>
          </View>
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
    padding: wp(1.5),
    gap: wp(1),
  },
  advertisementSection: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: wp(1),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    overflow: 'hidden',
  },
  adContent: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: wp(2),
    width: '100%',
    height: '100%',
  },
  adIcon: {
    fontSize: wp(5),
    marginBottom: hp(2),
  },
  adTitle: {
    fontSize: wp(3),
    fontWeight: 'bold',
    color: '#ffffff',
    textAlign: 'center',
    marginBottom: hp(1.5),
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  adSubtitle: {
    fontSize: wp(2),
    fontWeight: '600',
    color: '#ffffff',
    textAlign: 'center',
    marginBottom: hp(1.2),
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  adDescription: {
    fontSize: wp(1.5),
    color: 'rgba(255, 255, 255, 0.95)',
    textAlign: 'center',
    marginTop: hp(0.8),
  },
  adIndicators: {
    flexDirection: 'row',
    gap: wp(0.6),
    marginTop: hp(3),
  },
  adDot: {
    width: wp(0.7),
    height: wp(0.7),
    borderRadius: wp(0.35),
    backgroundColor: 'rgba(14, 135, 216, 0.4)',
  },
  adDotActive: {
    backgroundColor: '#ffffff',
    width: wp(1.8),
  },
  servingContainer: {
    flexDirection: 'row',
    gap: wp(1),
    height: hp(20),
  },
  servingSection: {
    flex: 2.5,
    backgroundColor: 'rgba(255, 255, 255, 0.98)',
    borderRadius: wp(1),
    padding: wp(1.5),
    shadowColor: '#53abe6ff',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    overflow: 'visible',
  },
  servingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: hp(1.2),
    paddingBottom: hp(0.5),
  },
  nowServingLabel: {
    fontSize: wp(1.5),
    fontWeight: 'bold',
    color: '#f44336',
    letterSpacing: 1,
  },
  badgeContainer: {
    flexDirection: 'row',
    gap: wp(0.8),
    alignItems: 'center',
  },
  servingCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: wp(1),
    paddingVertical: hp(1.5),
    paddingHorizontal: wp(2.5),
    borderWidth: wp(0.2),
    borderColor: '#0099ff07',
    overflow: 'hidden',
  },
  historyCardsContainer: {
    flex: 1,
    gap: hp(1.5),
    justifyContent: 'space-between',
  },
  historyCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: wp(1),
    paddingVertical: hp(1.5),
    paddingHorizontal: wp(1.5),
    borderWidth: wp(0.2),
    borderColor: '#008cffff',
    overflow: 'hidden',
  },
  historyContent: {
    alignItems: 'flex-start',
    justifyContent: 'center',
    paddingRight: wp(1),
    minWidth: wp(7),
    maxWidth: wp(10),
  },
  historyLabel: {
    fontSize: wp(0.8),
    fontWeight: '500',
    color: '#4fc3f7',
    marginBottom: hp(0.3),
  },
  historyTeller: {
    fontSize: wp(1.8),
    fontWeight: 'bold',
    color: '#4fc3f7',
    flexShrink: 1,
  },
  historyDivider: {
    width: wp(0.15),
    height: '60%',
    backgroundColor: '#00ccffff',
    marginHorizontal: wp(1),
  },
  historyTicketSection: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: wp(1),
  },
  historyTicket: {
    fontSize: wp(3.5),
    fontWeight: 'bold',
    color: '#2c3e50',
    textAlign: 'center',
    flexShrink: 1,
  },
  tellerSection: {
    alignItems: 'flex-start',
    justifyContent: 'center',
    paddingRight: wp(1.5),
    minWidth: wp(8),
    maxWidth: wp(12),
  },
  tellerLabel: {
    fontSize: wp(1),
    fontWeight: '500',
    color: '#4fc3f7',
    marginBottom: hp(0.3),
  },
  tellerNumber: {
    fontSize: wp(2.2),
    fontWeight: 'bold',
    color: '#4fc3f7',
    flexShrink: 1,
  },
  tellerLabelSmall: {
    fontSize: moderateScale(12),
    fontWeight: '600',
    color: 'rgba(79, 195, 247, 0.8)',
    marginBottom: verticalScale(3),
  },
  tellerDividerSmall: {
    width: scale(40),
    height: 2,
    backgroundColor: 'rgba(79, 195, 247, 0.6)',
    marginVertical: verticalScale(3),
  },
  tellerNumberSmall: {
    fontSize: moderateScale(24),
    fontWeight: 'bold',
    color: 'rgba(79, 195, 247, 0.8)',
  },
  verticalDivider: {
    width: wp(0.15),
    height: '70%',
    backgroundColor: '#00a8f7ff',
    alignSelf: 'center',
    marginHorizontal: wp(1.5),
  },
  ticketNumberSection: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: wp(1),
  },
  ticketNumber: {
    fontSize: wp(4.5),
    fontWeight: 'bold',
    color: '#2c3e50',
    textAlign: 'center',
    includeFontPadding: false,
    textAlignVertical: 'center',
    flexShrink: 1,
  },
  ticketNumberSmall: {
    fontSize: moderateScale(36),
    fontWeight: 'bold',
    color: 'rgba(15, 32, 39, 0.7)',
  },
  noTicket: {
    fontSize: wp(2),
    color: '#666',
    textAlign: 'center',
    fontStyle: 'italic',
    fontWeight: '600',
  },
  noTicketSmall: {
    fontSize: moderateScale(16),
    color: 'rgba(153, 153, 153, 0.6)',
    textAlign: 'center',
    flex: 1,
  },
  speakingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ff6f00',
    paddingHorizontal: wp(0.8),
    paddingVertical: hp(0.6),
    borderRadius: wp(0.6),
  },
  speakingText: {
    color: '#ffffff',
    fontSize: wp(0.9),
    fontWeight: 'bold',
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f44336',
    paddingHorizontal: wp(0.8),
    paddingVertical: hp(0.6),
    borderRadius: wp(0.6),
    gap: wp(0.4),
  },
  liveIndicator: {
    width: wp(0.6),
    height: wp(0.6),
    borderRadius: wp(0.3),
    backgroundColor: '#ffffff',
  },
  liveText: {
    color: '#ffffff',
    fontSize: wp(0.9),
    fontWeight: 'bold',
  },
  footer: {
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    paddingVertical: hp(1.5),
    alignItems: 'center',
    borderTopWidth: 2,
    borderTopColor: '#4fc3f7',
  },
  footerText: {
    fontSize: wp(2.6),
    color: '#ffffff',
    fontWeight: '600',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
});
