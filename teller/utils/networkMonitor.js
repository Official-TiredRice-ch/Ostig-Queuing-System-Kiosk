// Network Monitor - Automatically handles network changes
import { NetInfo } from '@react-native-community/netinfo';
import apiConfig, { refreshServerConnection } from '../config/api';

class NetworkMonitor {
  constructor() {
    this.isMonitoring = false;
    this.lastNetworkState = null;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 3;
  }

  // Start monitoring network changes
  startMonitoring() {
    if (this.isMonitoring) return;
    
    console.log('🌐 Starting network monitoring...');
    this.isMonitoring = true;

    // Listen for network state changes
    this.unsubscribe = NetInfo.addEventListener(state => {
      this.handleNetworkChange(state);
    });

    // Initial network check
    NetInfo.fetch().then(state => {
      this.lastNetworkState = state;
      console.log('📡 Initial network state:', {
        connected: state.isConnected,
        type: state.type,
        details: state.details
      });
    });
  }

  // Stop monitoring
  stopMonitoring() {
    if (this.unsubscribe) {
      this.unsubscribe();
      this.isMonitoring = false;
      console.log('🛑 Network monitoring stopped');
    }
  }

  // Handle network changes
  async handleNetworkChange(networkState) {
    console.log('🔄 Network change detected:', {
      connected: networkState.isConnected,
      type: networkState.type,
      wasConnected: this.lastNetworkState?.isConnected
    });

    // If we just connected to a network
    if (networkState.isConnected && !this.lastNetworkState?.isConnected) {
      console.log('✅ Network connected - rediscovering server...');
      await this.rediscoverServer();
    }
    
    // If network type changed (WiFi switch)
    else if (
      networkState.isConnected && 
      this.lastNetworkState?.isConnected &&
      (networkState.type !== this.lastNetworkState?.type ||
       networkState.details?.ssid !== this.lastNetworkState?.details?.ssid)
    ) {
      console.log('🔄 Network changed - rediscovering server...');
      await this.rediscoverServer();
    }

    this.lastNetworkState = networkState;
  }

  // Rediscover server with retry logic
  async rediscoverServer() {
    try {
      console.log('🔍 Auto-rediscovering backend server...');
      const newUrl = await refreshServerConnection();
      console.log('✅ Server rediscovered:', newUrl);
      this.reconnectAttempts = 0;
      
      // Notify app about successful reconnection
      this.notifyReconnection(true, newUrl);
      
    } catch (error) {
      console.error('❌ Server rediscovery failed:', error.message);
      this.reconnectAttempts++;
      
      // Retry with exponential backoff
      if (this.reconnectAttempts < this.maxReconnectAttempts) {
        const delay = Math.pow(2, this.reconnectAttempts) * 1000; // 2s, 4s, 8s
        console.log(`🔄 Retrying in ${delay/1000}s... (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
        
        setTimeout(() => {
          this.rediscoverServer();
        }, delay);
      } else {
        console.error('❌ Max reconnection attempts reached');
        this.notifyReconnection(false, null);
      }
    }
  }

  // Notify app components about reconnection status
  notifyReconnection(success, serverUrl) {
    // You can emit custom events here or use a state management solution
    if (global.networkReconnectionCallback) {
      global.networkReconnectionCallback(success, serverUrl);
    }
  }

  // Manual server check (call this when API calls fail)
  async checkServerConnection() {
    console.log('🧪 Manual server connection check...');
    return await this.rediscoverServer();
  }
}

// Export singleton instance
export default new NetworkMonitor();