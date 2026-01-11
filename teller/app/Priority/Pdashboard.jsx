import React, { Component } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Dimensions,
  Animated,
  Modal,
} from 'react-native';
import { router } from 'expo-router';
import { getAPIEndpoints, refreshServerConnection } from '../../config/api';

const { width, height } = Dimensions.get('window');

export default class Pdashboard extends Component {
  constructor(props) {
    super(props);

    this.floatAnim = new Animated.Value(0);
    this.rotateAnim = new Animated.Value(0);

    this.state = {
      modalVisible: false,
      currentTicket: '',
      currentDateTime: '',
      counters: {
        T: 0,
        SL: 0,
        V: 0,
        NA: 0,
        MDS: 0,
        PU: 0,
      },
    };
  }

  componentDidMount() {
    Animated.loop(
      Animated.sequence([
        Animated.timing(this.floatAnim, {
          toValue: 1,
          duration: 6000,
          useNativeDriver: true,
        }),
        Animated.timing(this.floatAnim, {
          toValue: 0,
          duration: 6000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    Animated.loop(
      Animated.timing(this.rotateAnim, {
        toValue: 1,
        duration: 10000,
        useNativeDriver: true,
      })
    ).start();
  }

  getServiceCode(title) {
    switch (title) {
      case 'Teller':
        return 'T';
      case 'Salary Loan':
        return 'SL';
      case 'Verification':
        return 'V';
      case 'New Account':
        return 'NA';
      case 'MDS':
        return 'MDS';
      case 'Passbook Updating':
        return 'PU';
      default:
        return '';
    }
  }

  async handleServicePress(title) {
    const code = this.getServiceCode(title);

    try {
      console.log('🎫 Generating priority ticket for:', title);
      
      // Get current API endpoints (auto-discovers server if needed)
      const endpoints = await getAPIEndpoints();
      console.log('🌐 Using server:', endpoints.QUEUE);
      
      // Save to database via API
      const response = await fetch(endpoints.QUEUE, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          customer_name: 'Priority Customer',
          service_type: title,
          service_number: `PR-${code}-${this.state.counters[code] + 1}`,
          priority: 'priority'
        }),
      });

      console.log('📡 Response status:', response.status);

      if (response.ok) {
        const result = await response.json();
        console.log('✅ Priority ticket saved:', result);
        
        this.setState(prevState => {
          const newCount = prevState.counters[code] + 1;
          const now = new Date();

          return {
            counters: {
              ...prevState.counters,
              [code]: newCount,
            },
            currentTicket: `PR-${code}-${newCount}`,
            currentDateTime: now.toLocaleString(),
            modalVisible: true,
          };
        });
      } else {
        const errorText = await response.text();
        console.error('❌ Failed to save priority ticket. Status:', response.status, 'Error:', errorText);
        
        // Try to refresh server connection and retry once
        try {
          console.log('🔄 Refreshing server connection...');
          await refreshServerConnection();
          const newEndpoints = await getAPIEndpoints();
          
          const retryResponse = await fetch(newEndpoints.QUEUE, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              customer_name: 'Priority Customer',
              service_type: title,
              service_number: `PR-${code}-${this.state.counters[code] + 1}`,
              priority: 'priority'
            }),
          });
          
          if (retryResponse.ok) {
            console.log('✅ Retry successful');
          }
        } catch (retryError) {
          console.log('🔄 Retry failed, showing ticket anyway');
        }
        
        // Still show the ticket even if database save fails
        this.setState(prevState => {
          const newCount = prevState.counters[code] + 1;
          const now = new Date();

          return {
            counters: {
              ...prevState.counters,
              [code]: newCount,
            },
            currentTicket: `PR-${code}-${newCount}`,
            currentDateTime: now.toLocaleString(),
            modalVisible: true,
          };
        });
      }
    } catch (error) {
      console.error('❌ Error saving priority ticket:', error);
      
      // Still show the ticket even if there's an error
      this.setState(prevState => {
        const newCount = prevState.counters[code] + 1;
        const now = new Date();

        return {
          counters: {
            ...prevState.counters,
            [code]: newCount,
          },
          currentTicket: `PR-${code}-${newCount}`,
          currentDateTime: now.toLocaleString(),
          modalVisible: true,
        };
      });
    }
  }

  renderServiceButton(title, icon) {
    return (
      <TouchableOpacity
        style={styles.serviceCard}
        activeOpacity={0.85}
        onPress={() => this.handleServicePress(title)}
      >
        <View style={styles.iconContainer}>
          <Text style={styles.serviceIcon}>{icon}</Text>
        </View>
        <Text style={styles.serviceTitle}>{title}</Text>
      </TouchableOpacity>
    );
  }

  render() {
    const floatY = this.floatAnim.interpolate({
      inputRange: [0, 1],
      outputRange: [-10, 10],
    });

    const rotate = this.rotateAnim.interpolate({
      inputRange: [0, 1],
      outputRange: ['0deg', '360deg'],
    });

    return (
      <SafeAreaView style={styles.safeArea}>
        {/* Animated Background */}
        <View style={styles.background}>
          <Animated.View
            style={[
              styles.bgCircleLarge,
              { transform: [{ translateY: floatY }, { rotate }] },
            ]}
          />
          <Animated.View
            style={[
              styles.bgCircleSmall,
              { transform: [{ translateY: Animated.multiply(floatY, -1) }] },
            ]}
          />
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.title}>Priority Queue</Text>
              <Text style={styles.subtitle}>Select your service</Text>

              <TouchableOpacity
                style={styles.backButton}
                onPress={() => router.back()}
                activeOpacity={0.8}
              >
                <Text style={styles.backButtonText}>← Back</Text>
              </TouchableOpacity>
            </View>

            {/* Services */}
            <View style={styles.servicesGrid}>
              {this.renderServiceButton('Teller', '🏦')}
              {this.renderServiceButton('Salary Loan', '💰')}
              {this.renderServiceButton('Verification', '✅')}
              {this.renderServiceButton('New Account', '📝')}
              {this.renderServiceButton('MDS', '📊')}
              {this.renderServiceButton('Passbook Updating', '📖')}
            </View>

            {/* Info */}
            <View style={styles.infoCard}>
              <Text style={styles.infoIcon}>ℹ️</Text>
              <Text style={styles.infoText}>
                Please select your service to get a queue number
              </Text>
            </View>

            <Text style={styles.footerText}>
              {new Date().getFullYear()} Open Space Technologies Inc.
            </Text>
          </View>
        </ScrollView>

        <Modal
          transparent
          animationType="fade"
          visible={this.state.modalVisible}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalCard}>
              <Text style={styles.ticketText}>
                {this.state.currentTicket}
              </Text>

              <Text style={styles.dateText}>
                {this.state.currentDateTime}
              </Text>

              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => this.setState({ modalVisible: false })}
              >
                <Text style={styles.closeButtonText}>OK</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    );
  }
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#8B0000', // Priority dark red background
  },

  background: {
    ...StyleSheet.absoluteFillObject,
  },

  bgCircleLarge: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: 'rgba(255,255,255,0.20)',
    top: '10%',
    left: '-20%',
  },

  bgCircleSmall: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(255,255,255,0.20)',
    bottom: '15%',
    right: '-10%',
  },

  scrollContent: {
    paddingBottom: 30,
  },

  container: {
    paddingHorizontal: 20,
    paddingTop: 80,
  },

  header: {
    alignItems: 'center',
    marginBottom: 90,
  },

  backButton: {
    left: 130,
    top: 69,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },

  backButtonText: {
    color: '#fff',
    fontWeight: '600',
  },

  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
  },

  subtitle: {
    fontSize: 18,
    color: 'rgba(255,255,255,0.85)',
  },

  servicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },

  serviceCard: {
    width: '45%',
    backgroundColor: '#ad344cff', // Priority crimson red
    borderRadius: 20,
    padding: 20,
    margin: 8,
    alignItems: 'center',
    elevation: 5,
  },

  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },

  serviceIcon: {
    fontSize: 24,
  },

  serviceTitle: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },

  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 15,
    padding: 20,
    marginTop: 25,
  },

  infoIcon: {
    fontSize: 20,
    marginRight: 12,
  },

  infoText: {
    color: '#fff',
    flex: 1,
  },

  footerText: {
    textAlign: 'center',
    color: 'rgba(255,255,255,0.6)',
    marginTop: 25,
    fontSize: 12,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  modalCard: {
    width: '80%',
    backgroundColor: '#fff',
    borderRadius: 20,
    paddingVertical: 30,
    paddingHorizontal: 20,
    alignItems: 'center',
  },

  ticketText: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#8B0000', // Priority dark red
    marginBottom: 10,
  },

  dateText: {
    fontSize: 14,
    color: '#555',
    marginBottom: 20,
  },

  closeButton: {
    backgroundColor: '#8B0000', // Priority dark red
    paddingHorizontal: 30,
    paddingVertical: 10,
    borderRadius: 25,
  },

  closeButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
});