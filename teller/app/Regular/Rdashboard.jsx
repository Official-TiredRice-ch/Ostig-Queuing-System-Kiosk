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
import apiService from '../../services/api';



const { width, height } = Dimensions.get('window');

export default class Rdashboard extends Component {

  constructor(props) {
  super(props);

  this.floatAnim = new Animated.Value(0);
  this.rotateAnim = new Animated.Value(0);

  this.state = {
    modalVisible: false,
    currentTicket: '',
    currentDateTime: '',
    isGeneratingTicket: false,
    todayStats: {},
  };
}




  componentDidMount() {
    Animated.loop(
      Animated.sequence([
        Animated.timing(this.floatAnim, {
          toValue: 1,
          duration: 4000,
          useNativeDriver: true,
        }),
        Animated.timing(this.floatAnim, {
          toValue: 0,
          duration: 4000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    Animated.loop(
      Animated.timing(this.rotateAnim, {
        toValue: 1,
        duration: 12000,
        useNativeDriver: true,
      })
    ).start();

    // Load today's ticket statistics
    this.loadTodayStats();
  }

  async loadTodayStats() {
    try {
      const stats = await apiService.getTodayTicketStats();
      this.setState({ todayStats: stats.services || {} });
      console.log('📊 Today\'s ticket stats:', stats);
    } catch (error) {
      console.log('⚠️ Could not load today\'s stats:', error.message);
    }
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
  
  if (this.state.isGeneratingTicket) {
    console.log('🔄 Already generating ticket, please wait...');
    return;
  }
  
  this.setState({ isGeneratingTicket: true });
  
  try {
    console.log('� Generating smart ticket for:', title);
    
    // Get the next ticket number from the database
    const ticketInfo = await apiService.getNextTicketNumber(code);
    console.log('🔢 Next ticket info:', ticketInfo);
    
    const ticketNumber = ticketInfo.ticketNumber;
    
    // Save to database via API
    const saveResult = await apiService.addToQueue({
      customer_name: 'Walk-in Customer',
      service_type: title,
      service_number: ticketNumber,
      priority: 'regular'
    });

    console.log('✅ Ticket saved to database:', saveResult);
    
    // Update local stats
    this.setState(prevState => {
      const newStats = { ...prevState.todayStats };
      if (!newStats[code]) {
        newStats[code] = { count: 0, lastNumber: 0 };
      }
      newStats[code].count += 1;
      newStats[code].lastNumber = ticketInfo.nextNumber;
      
      const now = new Date();
      return {
        todayStats: newStats,
        currentTicket: ticketNumber,
        currentDateTime: now.toLocaleString(),
        modalVisible: true,
        isGeneratingTicket: false,
      };
    });
    
  } catch (error) {
    console.error('❌ Error generating smart ticket:', error);
    
    // Fallback: try to get ticket info and show ticket anyway
    try {
      const fallbackTicket = await apiService.getNextTicketNumber(code);
      const now = new Date();
      
      this.setState({
        currentTicket: fallbackTicket.ticketNumber,
        currentDateTime: now.toLocaleString(),
        modalVisible: true,
        isGeneratingTicket: false,
      });
      
      console.log('⚠️ Showed ticket despite error:', fallbackTicket.ticketNumber);
    } catch (fallbackError) {
      console.error('❌ Fallback also failed:', fallbackError);
      this.setState({ isGeneratingTicket: false });
    }
  }
}

renderServiceButton(title, icon) {
  const code = this.getServiceCode(title);
  const todayCount = this.state.todayStats[code]?.count || 0;
  const lastNumber = this.state.todayStats[code]?.lastNumber || 0;
  const nextNumber = lastNumber + 1;
  
  return (
    <TouchableOpacity
      style={[
        styles.serviceCard,
        this.state.isGeneratingTicket
      ]}
      activeOpacity={0.85}
      onPress={() => this.handleServicePress(title)}
      disabled={this.state.isGeneratingTicket}
    >
      <View style={styles.iconContainer}>
        <Text style={styles.serviceIcon}>{icon}</Text>
      </View>
      <Text style={styles.serviceTitle}>{title}</Text>
      
      {/* Show next ticket number and today's count */}
      <View style={styles.ticketInfo}>
      </View>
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
              <Text style={styles.title}>Regular Queue</Text>
              <Text style={styles.subtitle}>Select your service</Text>

              <TouchableOpacity
                style={styles.backButton}
                onPress={() => router.push('/')}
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
              © {new Date().getFullYear()} Open Space Technologies Inc.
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
                onPress={() => {
                  this.setState({ modalVisible: false });
                  // Navigate back to index (root)
                  setTimeout(() => {
                    router.push('/');
                  }, 300); // Small delay for smooth animation
                }}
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
    backgroundColor: '#0a3696',
  },

  background: {
    ...StyleSheet.absoluteFillObject,
  },

  bgCircleLarge: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: 'rgba(255,255,255,0.05)',
    top: '10%',
    left: '-20%',
  },

  bgCircleSmall: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(255,255,255,0.04)',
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
    position: 'absolute',
    right: 0,
    top: 100,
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
    backgroundColor: '#1e4fbf',
    borderRadius: 20,
    padding: 20,
    margin: 8,
    alignItems: 'center',
    elevation: 5,
  },

  serviceCardDisabled: {
    opacity: 0.6,
    backgroundColor: '#666',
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
    marginBottom: 8,
  },

  ticketInfo: {
    alignItems: 'center',
  },

  nextTicketText: {
    color: '#FFD700',
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 2,
  },

  todayCountText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 10,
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
    color: '#0a3696',
    marginBottom: 10,
    },

    dateText: {
    fontSize: 14,
    color: '#555',
    marginBottom: 20,
    },

    closeButton: {
    backgroundColor: '#0a3696',
    paddingHorizontal: 30,
    paddingVertical: 10,
    borderRadius: 25,
    },

    closeButtonText: {
    color: '#fff',
    fontWeight: '600',
    },
});
