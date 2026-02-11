import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

const { width, height } = Dimensions.get('window');

// Responsive helper functions
const wp = (percentage: number) => (width * percentage) / 100;
const hp = (percentage: number) => (height * percentage) / 100;
const isSmallDevice = width < 375;
const isMediumDevice = width >= 375 && width < 414;
const isLargeDevice = width >= 414;

interface QueueItem {
  id: number;
  number: string;
  service: string;
  status: 'waiting' | 'serving' | 'completed';
  timestamp: string;
}

export default function HomeScreen() {
  const [currentNumber, setCurrentNumber] = useState('001');
  const [counter, setCounter] = useState(1);
  const [queue, setQueue] = useState<QueueItem[]>([
    { id: 1, number: '001', service: 'CASHIER', status: 'serving', timestamp: '10:30 AM' },
    { id: 2, number: '002', service: 'CASHIER', status: 'waiting', timestamp: '10:32 AM' },
    { id: 3, number: '003', service: 'CASHIER', status: 'waiting', timestamp: '10:35 AM' },
  ]);

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', style: 'destructive', onPress: () => router.replace('/login') },
      ]
    );
  };

  const callNext = () => {
    const nextInQueue = queue.find(item => item.status === 'waiting');
    if (nextInQueue) {
      setCurrentNumber(nextInQueue.number);
      setQueue(prev => prev.map(item => 
        item.id === nextInQueue.id 
          ? { ...item, status: 'serving' }
          : item.status === 'serving' 
            ? { ...item, status: 'completed' }
            : item
      ));
    }
  };

  const repeatCall = () => {
    // Simulate repeat call functionality
    Alert.alert('Calling', `Calling number ${currentNumber} again`);
  };

  return (
    <>
      <StatusBar style="light" backgroundColor="#1f2937" />
      <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.headerTitle}>Teller Caller</Text>
          <Text style={styles.headerSubtitle}>Counter: {counter}</Text>
        </View>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Current Number Display */}
      <View style={styles.currentNumberContainer}>
        <Text style={styles.currentNumberLabel}>Now Serving</Text>
        <Text style={styles.currentNumber}>{currentNumber}</Text>
        <Text style={styles.serviceType}>CASHIER</Text>
      </View>

      {/* Queue Status Cards */}
      <View style={styles.statusContainer}>
        <View style={[styles.statusCard, { backgroundColor: '#10b981' }]}>
          <Text style={styles.statusNumber}>
            {queue.filter(item => item.status === 'serving').length}
          </Text>
          <Text style={styles.statusLabel}>SERVING</Text>
        </View>
        
        <View style={[styles.statusCard, { backgroundColor: '#f59e0b' }]}>
          <Text style={styles.statusNumber}>
            {queue.filter(item => item.status === 'waiting').length}
          </Text>
          <Text style={styles.statusLabel}>WAITING</Text>
        </View>
        
        <View style={[styles.statusCard, { backgroundColor: '#3b82f6' }]}>
          <Text style={styles.statusNumber}>
            {queue.filter(item => item.status === 'completed').length}
          </Text>
          <Text style={styles.statusLabel}>COMPLETED</Text>
        </View>
      </View>

      {/* Queue List */}
      <View style={styles.queueContainer}>
        <Text style={styles.queueTitle}>Queue Status</Text>
        <ScrollView style={styles.queueList}>
          {queue.map((item) => (
            <View key={item.id} style={[
              styles.queueItem,
              item.status === 'serving' && styles.servingItem,
              item.status === 'completed' && styles.completedItem,
            ]}>
              <View style={styles.queueItemLeft}>
                <Text style={[
                  styles.queueNumber,
                  item.status === 'serving' && styles.servingText,
                  item.status === 'completed' && styles.completedText,
                ]}>
                  {item.number}
                </Text>
                <Text style={[
                  styles.queueService,
                  item.status === 'completed' && styles.completedText,
                ]}>
                  {item.service}
                </Text>
              </View>
              <View style={styles.queueItemRight}>
                <Text style={[
                  styles.queueTime,
                  item.status === 'completed' && styles.completedText,
                ]}>
                  {item.timestamp}
                </Text>
                <View style={[
                  styles.statusBadge,
                  item.status === 'serving' && styles.servingBadge,
                  item.status === 'waiting' && styles.waitingBadge,
                  item.status === 'completed' && styles.completedBadge,
                ]}>
                  <Text style={styles.statusBadgeText}>
                    {item.status.toUpperCase()}
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </ScrollView>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionContainer}>
        <TouchableOpacity style={styles.callButton} onPress={callNext}>
          <Ionicons name="megaphone" size={24} color="#fff" />
          <Text style={styles.callButtonText}>Call Next</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.repeatButton} onPress={repeatCall}>
          <Ionicons name="refresh" size={24} color="#fff" />
          <Text style={styles.repeatButtonText}>Repeat Call</Text>
        </TouchableOpacity>
      </View>
    </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    backgroundColor: '#1f2937',
    paddingTop: hp(6),
    paddingHorizontal: wp(5),
    paddingBottom: hp(2.5),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLeft: {
    flex: 1,
  },
  headerTitle: {
    fontSize: isSmallDevice ? wp(5.5) : isMediumDevice ? wp(5.2) : wp(5),
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: isSmallDevice ? wp(3.8) : wp(3.5),
    color: '#9ca3af',
    marginTop: hp(0.5),
  },
  logoutButton: {
    padding: wp(2),
  },
  currentNumberContainer: {
    backgroundColor: '#fff',
    margin: wp(5),
    padding: wp(6),
    borderRadius: wp(5),
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  currentNumberLabel: {
    fontSize: isSmallDevice ? wp(4.2) : wp(4),
    color: '#6b7280',
    marginBottom: hp(1),
  },
  currentNumber: {
    fontSize: isSmallDevice ? wp(16) : isMediumDevice ? wp(15) : wp(14),
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: hp(1),
  },
  serviceType: {
    fontSize: isSmallDevice ? wp(4.5) : wp(4.2),
    color: '#3b82f6',
    fontWeight: '600',
  },
  statusContainer: {
    flexDirection: 'row',
    paddingHorizontal: wp(5),
    gap: wp(3),
    marginBottom: hp(2.5),
  },
  statusCard: {
    flex: 1,
    padding: wp(4),
    borderRadius: wp(4),
    alignItems: 'center',
    minHeight: hp(10),
    justifyContent: 'center',
  },
  statusNumber: {
    fontSize: isSmallDevice ? wp(7) : isMediumDevice ? wp(6.5) : wp(6),
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: hp(0.5),
  },
  statusLabel: {
    fontSize: isSmallDevice ? wp(3) : wp(2.8),
    color: '#fff',
    fontWeight: '600',
    textAlign: 'center',
  },
  queueContainer: {
    flex: 1,
    backgroundColor: '#fff',
    marginHorizontal: wp(5),
    borderRadius: wp(5),
    padding: wp(5),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
    minHeight: hp(25),
  },
  queueTitle: {
    fontSize: isSmallDevice ? wp(4.5) : wp(4.2),
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: hp(2),
  },
  queueList: {
    flex: 1,
  },
  queueItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: hp(1.8),
    paddingHorizontal: wp(4),
    marginBottom: hp(1.2),
    backgroundColor: '#f9fafb',
    borderRadius: wp(3),
    borderLeftWidth: 4,
    borderLeftColor: '#e5e7eb',
    minHeight: hp(7),
  },
  servingItem: {
    backgroundColor: '#ecfdf5',
    borderLeftColor: '#10b981',
  },
  completedItem: {
    backgroundColor: '#f3f4f6',
    borderLeftColor: '#9ca3af',
  },
  queueItemLeft: {
    flex: 1,
  },
  queueNumber: {
    fontSize: isSmallDevice ? wp(4.5) : wp(4.2),
    fontWeight: 'bold',
    color: '#1f2937',
  },
  servingText: {
    color: '#10b981',
  },
  completedText: {
    color: '#9ca3af',
  },
  queueService: {
    fontSize: isSmallDevice ? wp(3.2) : wp(3),
    color: '#6b7280',
    marginTop: hp(0.3),
  },
  queueItemRight: {
    alignItems: 'flex-end',
  },
  queueTime: {
    fontSize: isSmallDevice ? wp(2.8) : wp(2.6),
    color: '#9ca3af',
    marginBottom: hp(0.6),
  },
  statusBadge: {
    paddingHorizontal: wp(2),
    paddingVertical: hp(0.5),
    borderRadius: wp(1.5),
  },
  servingBadge: {
    backgroundColor: '#10b981',
  },
  waitingBadge: {
    backgroundColor: '#f59e0b',
  },
  completedBadge: {
    backgroundColor: '#9ca3af',
  },
  statusBadgeText: {
    fontSize: isSmallDevice ? wp(2.2) : wp(2),
    color: '#fff',
    fontWeight: '600',
  },
  actionContainer: {
    flexDirection: 'row',
    paddingHorizontal: wp(5),
    paddingVertical: hp(2.5),
    gap: wp(4),
  },
  callButton: {
    flex: 1,
    backgroundColor: '#10b981',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: hp(1.8),
    borderRadius: wp(3),
    gap: wp(2),
    minHeight: hp(6),
  },
  callButtonText: {
    color: '#fff',
    fontSize: isSmallDevice ? wp(3.8) : wp(3.5),
    fontWeight: '600',
  },
  repeatButton: {
    flex: 1,
    backgroundColor: '#3b82f6',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: hp(1.8),
    borderRadius: wp(3),
    gap: wp(2),
    minHeight: hp(6),
  },
  repeatButtonText: {
    color: '#fff',
    fontSize: isSmallDevice ? wp(3.8) : wp(3.5),
    fontWeight: '600',
  },
});