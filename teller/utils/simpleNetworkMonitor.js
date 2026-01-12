// Simple Network Monitor - Less aggressive, more reliable
import { refreshServerConnection } from '../config/api';

class SimpleNetworkMonitor {
  constructor() {
    this.isMonitoring = false;
    this.lastServerCheck = null;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 2; // Reduced from 3
    this.checkInterval = null;
    this.isReconnecting = false;
    this.consecutiveFailures = 0;
  }

  // Start monitoring with less frequent checks
  startMonitoring() {
    if (this.isMonitoring) return;
    
    console.log('🌐 Starting gentle network monitoring...');
    this.isMonitoring = true;

    // Check server connectivity every 30 seconds (increased from 15)
    this.checkInterval = setInterval(() => {
      if (!this.isReconnecting) {
        this.checkServerConnectivity();
      }
    }, 30000);

    // Initial check after a delay
    setTimeout(() => {
      this.checkServerConnectivity();
    }, 2000);
  }

  // Stop monitoring
  stopMonitoring() {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
    
    this.isMonitoring = false;
    this.isReconnecting = false;
    console.log('🛑 Network monitoring stopped');
  }

  // Gentler server connectivity check with real network validation
  async checkServerConnectivity() {
    if (this.isReconnecting) return;

    try {
      // First check if we have any network connectivity at all
      const networkTest = await this.testNetworkConnectivity();
      if (!networkTest) {
        if (this.lastServerCheck !== false) {
          console.log('📡 No network connectivity detected');
          this.lastServerCheck = false;
          this.consecutiveFailures++;
        }
        return;
      }

      // Try current server with shorter timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000);
      
      const response = await fetch('http://localhost:3000/api/queue', {
        method: 'HEAD',
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId);
      
      if (response.ok) {
        // Server is reachable
        if (this.consecutiveFailures > 0) {
          console.log('✅ Server connectivity restored');
          this.notifyReconnection(true, 'http://localhost:3000');
        }
        this.lastServerCheck = true;
        this.reconnectAttempts = 0;
        this.consecutiveFailures = 0;
      } else {
        throw new Error('Server responded with error');
      }
      
    } catch (error) {
      this.consecutiveFailures++;
      
      // Only trigger rediscovery after multiple failures to avoid false alarms
      if (this.consecutiveFailures >= 2 && this.lastServerCheck !== false) {
        console.log(`📡 Server connectivity issues detected (${this.consecutiveFailures} failures)`);
        this.lastServerCheck = false;
        
        // Check if it's a network issue or server issue
        const hasNetwork = await this.testNetworkConnectivity();
        if (!hasNetwork) {
          console.log('❌ No network connectivity - not attempting rediscovery');
          this.notifyReconnection(false, null);
          return;
        }
        
        // Don't immediately rediscover, wait a bit
        setTimeout(() => {
          if (this.consecutiveFailures >= 3) {
            this.rediscoverServer();
          }
        }, 5000);
      }
    }
  }

  // Test basic network connectivity
  async testNetworkConnectivity() {
    try {
      // Try to reach a reliable external service
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2000);
      
      const response = await fetch('https://www.google.com/favicon.ico', {
        method: 'HEAD',
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId);
      return response.ok;
    } catch (error) {
      console.log('🌐 Network connectivity test failed:', error.message);
      return false;
    }
  }

  // More conservative rediscovery
  async rediscoverServer() {
    if (this.isReconnecting) {
      console.log('🔄 Rediscovery already in progress, skipping...');
      return;
    }
    
    this.isReconnecting = true;
    
    try {
      console.log('🔍 Attempting server rediscovery...');
      const newUrl = await refreshServerConnection();
      console.log('✅ Server rediscovered:', newUrl);
      
      // Test the discovered server immediately
      try {
        const testResponse = await fetch(`${newUrl}/api/queue`, {
          method: 'HEAD',
          timeout: 3000
        });
        
        if (testResponse.ok) {
          console.log('✅ Rediscovered server test passed');
          this.reconnectAttempts = 0;
          this.consecutiveFailures = 0;
          this.lastServerCheck = true;
          this.isReconnecting = false;
          
          // Notify app about successful reconnection
          this.notifyReconnection(true, newUrl);
          return newUrl;
        } else {
          throw new Error('Rediscovered server test failed');
        }
      } catch (testError) {
        console.log('⚠️ Rediscovered server test failed:', testError.message);
        // Still return the URL, but don't mark as fully successful
        this.isReconnecting = false;
        return newUrl;
      }
      
    } catch (error) {
      console.error('❌ Server rediscovery failed:', error.message);
      this.reconnectAttempts++;
      
      // More conservative retry with longer delays
      if (this.reconnectAttempts < this.maxReconnectAttempts) {
        const delay = Math.pow(3, this.reconnectAttempts) * 2000; // 6s, 18s
        console.log(`🔄 Will retry rediscovery in ${delay/1000}s... (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
        
        setTimeout(() => {
          this.isReconnecting = false;
          this.rediscoverServer();
        }, delay);
      } else {
        console.error('❌ Max reconnection attempts reached, stopping auto-retry');
        this.isReconnecting = false;
        this.notifyReconnection(false, null);
      }
      
      throw error;
    }
  }

  // Notify app components about reconnection status
  notifyReconnection(success, serverUrl) {
    if (global.networkReconnectionCallback) {
      global.networkReconnectionCallback(success, serverUrl);
    }
  }

  // Manual server check with network validation
  async checkServerConnection() {
    console.log('🧪 Manual server connection check...');
    
    // First check network connectivity
    const hasNetwork = await this.testNetworkConnectivity();
    if (!hasNetwork) {
      console.log('❌ No network connectivity for manual check');
      throw new Error('No internet connection');
    }
    
    this.consecutiveFailures = 0; // Reset failure count for manual checks
    this.reconnectAttempts = 0; // Reset retry count for manual checks
    return await this.rediscoverServer();
  }

  // Force immediate server check
  async forceCheck() {
    this.consecutiveFailures = 0;
    await this.checkServerConnectivity();
  }

  // Reset monitoring state
  reset() {
    this.consecutiveFailures = 0;
    this.reconnectAttempts = 0;
    this.isReconnecting = false;
    this.lastServerCheck = null;
  }
}

// Export singleton instance
export default new SimpleNetworkMonitor();