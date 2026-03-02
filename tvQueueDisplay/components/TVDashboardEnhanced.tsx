import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  FlatList,
  Animated,
} from 'react-native';
import * as Speech from 'expo-speech';
import { API_CONFIG, initializeAPI } from '../config/api';
import queueService, { QueueTicket } from '../services/queueService';

const { width, height } = Dimensions.get('window');

export default function TVDashboardEnhanced() {
  const [currentServing, setCurrentServing] = useState<QueueTicket | null>(null);
  const [waitingQueue, setWaitingQueue] = useState<QueueTicket[]>([]);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isConnected, setIsConnected] = useState(false);
  const pulseAnim = new Animated.Value(1);
  const lastAnnouncedTicket = useRef<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Text-to-speech announcement function
  const announceTicket = useCallback(async (ticket: QueueTicket) => {
    try {
      // Stop any ongoing speech
      await Speech.stop();
      
      // Extract teller number from service_by (e.g., "Teller 1" -> "1")
      const tellerMatch = ticket.service_by?.match(/\d+/);
      const tellerNumber = tellerMatch ? tellerMatch[0] : ticket.service_by || 'the counter';
      
      // Create announcement message
      const message = `Now serving ticket number ${ticket.service_ticket}. Please go to Teller ${tellerNumber}.`;
      
      console.log('📢 Announcing:', message);
      setIsSpeaking(true);
      
      // Speak the announcement
      await Speech.speak(message, {
        language: 'en-US',
        pitch: 1.0,
        rate: 0.85, // Slightly slower for clarity
        volume: 1.0,
        onDone: () => {
          console.log('✅ Announcement completed');
          setIsSpeaking(false);
        },
        onError: (error) => {
          console.error('❌ Speech error:', error);
          setIsSpeaking(false);
        },
      });
    } catch (error) {
      console.error('Error announcing ticket:', error);
      setIsSpeaking(false);
    }
  }, []);

  // Monitor for new serving tickets and announce them
  useEffect(() => {
    if (currentServing && currentServing.service_ticket) {
      const ticketId = currentServing.service_ticket;
      
      // Only announce if this is a new ticket (different from last announced)
      if (ticketId !== lastAnnouncedTicket.current) {
        console.log('🎫 New ticket detected:', ticketId);
        lastAnnouncedTicket.current = ticketId;
        announceTicket(currentServing);
      }
    }
  }, [currentServing, announceTicket]);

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
    paddingHorizontal: 60,
    paddingVertical: 35,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    borderBottomWidth: 3,
    borderBottomColor: '#4fc3f7',
  },
  headerTitle: {
    fontSize: 52,
    fontWeight: 'bold',
    color: '#ffffff',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  headerDate: {
    fontSize: 24,
    color: '#b3e5fc',
    marginTop: 5,
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },
  headerTime: {
    fontSize: 42,
    color: '#ffffff',
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  statusDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#f44336',
  },
  statusConnected: {
    backgroundColor: '#4caf50',
  },
  mainContent: {
    flex: 1,
    flexDirection: 'row',
    padding: 50,
    gap: 50,
  },
  servingSection: {
    flex: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.98)',
    borderRadius: 35,
    padding: 45,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 35,
  },
  sectionTitle: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#0f2027',
    letterSpacing: 2,
  },
  badgeContainer: {
    flexDirection: 'row',
    gap: 15,
    alignItems: 'center',
  },
  speakingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ff6f00',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  speakingText: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f44336',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    gap: 10,
  },
  liveIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#ffffff',
  },
  liveText: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  servingCard: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 25,
    padding: 50,
    borderWidth: 4,
    borderColor: '#4fc3f7',
  },
  ticketNumber: {
    fontSize: 140,
    fontWeight: 'bold',
    color: '#0f2027',
    textShadowColor: 'rgba(79, 195, 247, 0.3)',
    textShadowOffset: { width: 4, height: 4 },
    textShadowRadius: 8,
  },
  divider: {
    width: '80%',
    height: 4,
    backgroundColor: '#4fc3f7',
    marginVertical: 30,
    borderRadius: 2,
  },
  servingDetails: {
    alignItems: 'center',
    gap: 20,
  },
  serviceName: {
    fontSize: 46,
    fontWeight: '700',
    color: '#2c5364',
    textAlign: 'center',
  },
  counterInfo: {
    alignItems: 'center',
    marginTop: 25,
    gap: 10,
  },
  counterLabel: {
    fontSize: 32,
    color: '#666',
    fontWeight: '600',
  },
  counterNumber: {
    fontSize: 90,
    fontWeight: 'bold',
    color: '#ff6f00',
    textShadowColor: 'rgba(255, 111, 0, 0.2)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  tellerName: {
    fontSize: 34,
    color: '#666',
    marginTop: 15,
  },
  noTicket: {
    fontSize: 48,
    color: '#999',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  queueSection: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.98)',
    borderRadius: 35,
    padding: 45,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 12,
  },
  queueCount: {
    backgroundColor: '#4fc3f7',
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  queueCountText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  queueItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f5f5f5',
    borderRadius: 20,
    padding: 30,
    marginBottom: 18,
    borderLeftWidth: 8,
    borderLeftColor: '#4fc3f7',
  },
  queueItemNext: {
    backgroundColor: '#fff3e0',
    borderLeftColor: '#ff6f00',
    borderWidth: 3,
    borderColor: '#ff6f00',
  },
  queueInfo: {
    flex: 1,
  },
  queueTicket: {
    fontSize: 52,
    fontWeight: 'bold',
    color: '#0f2027',
    marginBottom: 8,
    letterSpacing: 2,
  },
  queueService: {
    fontSize: 28,
    color: '#666',
  },
  nextBadge: {
    backgroundColor: '#ff6f00',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 15,
  },
  nextText: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: 'bold',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyQueue: {
    fontSize: 34,
    color: '#999',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  footer: {
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    paddingVertical: 28,
    alignItems: 'center',
    borderTopWidth: 3,
    borderTopColor: '#4fc3f7',
  },
  footerText: {
    fontSize: 34,
    color: '#ffffff',
    fontWeight: '600',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
});
