import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  FlatList,
  Platform,
} from 'react-native';
import { io, Socket } from 'socket.io-client';

const { width, height } = Dimensions.get('window');

interface QueueItem {
  id: number;
  ticket_number: string;
  service_name: string;
  teller_name: string;
  counter_number: string;
  status: string;
  created_at: string;
}

interface TVDashboardProps {
  serverUrl?: string;
}

export default function TVDashboard({ serverUrl = 'http://192.168.1.100:3000' }: TVDashboardProps) {
  const [currentServing, setCurrentServing] = useState<QueueItem | null>(null);
  const [waitingQueue, setWaitingQueue] = useState<QueueItem[]>([]);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const socket: Socket = io(serverUrl);

    socket.on('connect', () => {
      console.log('Connected to server');
    });

    socket.on('queue-update', (data) => {
      if (data.serving) {
        setCurrentServing(data.serving);
      }
      if (data.waiting) {
        setWaitingQueue(data.waiting.slice(0, 5));
      }
    });

    socket.on('ticket-called', (ticket) => {
      setCurrentServing(ticket);
    });

    return () => {
      socket.disconnect();
    };
  }, [serverUrl]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Queue Management System</Text>
        <Text style={styles.headerTime}>{formatTime(currentTime)}</Text>
      </View>

      {/* Main Content */}
      <View style={styles.mainContent}>
        {/* Now Serving Section */}
        <View style={styles.servingSection}>
          <Text style={styles.sectionTitle}>NOW SERVING</Text>
          {currentServing ? (
            <View style={styles.servingCard}>
              <Text style={styles.ticketNumber}>{currentServing.ticket_number}</Text>
              <View style={styles.servingDetails}>
                <Text style={styles.serviceName}>{currentServing.service_name}</Text>
                <View style={styles.counterInfo}>
                  <Text style={styles.counterLabel}>Counter:</Text>
                  <Text style={styles.counterNumber}>{currentServing.counter_number}</Text>
                </View>
                <Text style={styles.tellerName}>Teller: {currentServing.teller_name}</Text>
              </View>
            </View>
          ) : (
            <View style={styles.servingCard}>
              <Text style={styles.noTicket}>No ticket being served</Text>
            </View>
          )}
        </View>

        {/* Waiting Queue Section */}
        <View style={styles.queueSection}>
          <Text style={styles.sectionTitle}>WAITING QUEUE</Text>
          <FlatList
            data={waitingQueue}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item, index }) => (
              <View style={styles.queueItem}>
                <Text style={styles.queueNumber}>{index + 1}</Text>
                <Text style={styles.queueTicket}>{item.ticket_number}</Text>
                <Text style={styles.queueService}>{item.service_name}</Text>
              </View>
            )}
            ListEmptyComponent={
              <Text style={styles.emptyQueue}>No tickets in queue</Text>
            }
          />
        </View>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>Please wait for your ticket number to be called</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: width,
    height: height,
    backgroundColor: '#283593',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 60,
    paddingVertical: 30,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  headerTitle: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  headerTime: {
    fontSize: 36,
    color: '#ffffff',
    fontWeight: '600',
  },
  mainContent: {
    flex: 1,
    flexDirection: 'row',
    padding: 40,
    gap: 40,
  },
  servingSection: {
    flex: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 30,
    padding: 40,
  },
  sectionTitle: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#1a237e',
    marginBottom: 30,
    textAlign: 'center',
  },
  servingCard: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 40,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  ticketNumber: {
    fontSize: 120,
    fontWeight: 'bold',
    color: '#1a237e',
    marginBottom: 30,
  },
  servingDetails: {
    alignItems: 'center',
    gap: 15,
  },
  serviceName: {
    fontSize: 42,
    fontWeight: '600',
    color: '#283593',
  },
  counterInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
    marginTop: 20,
  },
  counterLabel: {
    fontSize: 36,
    color: '#666',
  },
  counterNumber: {
    fontSize: 72,
    fontWeight: 'bold',
    color: '#ff6f00',
  },
  tellerName: {
    fontSize: 32,
    color: '#666',
    marginTop: 10,
  },
  noTicket: {
    fontSize: 48,
    color: '#999',
    textAlign: 'center',
  },
  queueSection: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 30,
    padding: 40,
  },
  queueItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 15,
    padding: 25,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  queueNumber: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1a237e',
    width: 60,
  },
  queueTicket: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#283593',
    flex: 1,
  },
  queueService: {
    fontSize: 28,
    color: '#666',
    flex: 2,
  },
  emptyQueue: {
    fontSize: 32,
    color: '#999',
    textAlign: 'center',
    marginTop: 40,
  },
  footer: {
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    paddingVertical: 25,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 32,
    color: '#ffffff',
    fontWeight: '500',
  },
});
