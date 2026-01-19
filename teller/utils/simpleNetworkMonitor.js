// Simple Network Monitor - Uses new auto-discovery
import { rediscoverServer, getBaseUrl } from '../config/api';

class SimpleNetworkMonitor {
  constructor() {
    this.isMonitoring = false;
    this.lastServerCheck = null;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 2;
    this.checkInterval = null;
    this.isReconnecting = false;
    this.consecutiveFailures = 0;
  }

  startMonitoring() {
    if (this.isMonitoring) return;
    
    console.log('🌐 Starting network monitoring...');
    this.isMonitoring = true;

    // Check server every 30 seconds
    this.checkInterval = setInterval(() => {
      if (!this.isReconnecting) {
        this.checkServerConnectivity();
      }
    }, 30000);

    // Initial check
    setTimeout(() => {
      this.checkServerConnectivity();
    }, 2000);
  }

  stopMonitoring() {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
    this.isMonitoring = false;
    this.isReconnecting = false;
    console.log('🛑 Network monitoring stopped');
  }

  async checkServerConnectivity() {
    if (this.isReconnecting) return;

    try {
      // Check network first
      const hasNetwork = await this.testNetworkConnectivity();
      if (!hasNetwork) {
        if (this.lastServerCheck !== false) {
          console.log('📡 No network connectivity');
          this.lastServerCheck = false;
          this.consecutiveFailures++;
        }
        return;
      }

      // Get current server URL
      const serverUrl = await getBaseUrl();
      
      // Test connection
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000);
      
      const response = await fetch(`${serverUrl}/api/queue`, {
        method: 'HEAD',
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId);
      
      if (response.ok) {
        if (this.consecutiveFailures > 0) {
          console.log('✅ Server connectivity restored');
          this.notifyReconnection(true, serverUrl);
        }
        this.lastServerCheck = true;
        this.reconnectAttempts = 0;
        this.consecutiveFailures = 0;
      } else {
        throw new Error('Server error');
      }
      
    } catch (error) {
      this.consecutiveFailures++;
      
      if (this.consecutiveFailures >= 2 && this.lastServerCheck !== false) {
        console.log(`📡 Server issues detected (${this.consecutiveFailures} failures)`);
        this.lastServerCheck = false;
        
        const hasNetwork = await this.testNetworkConnectivity();
        if (!hasNetwork) {
          console.log('❌ No network - not rediscovering');
          this.notifyReconnection(false, null);
          return;
        }
        
        setTimeout(() => {
          if (this.consecutiveFailures >= 3) {
            this.rediscoverServer();
          }
        }, 5000);
      }
    }
  }

  async testNetworkConnectivity() {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2000);
      
      const response = await fetch('https://www.google.com/favicon.ico', {
        method: 'HEAD',
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId);
      return response.ok;
    } catch (error) {
      return false;
    }
  }

  async rediscoverServer() {
    if (this.isReconnecting) {
      console.log('🔄 Already rediscovering...');
      return;
    }
    
    this.isReconnecting = true;
    
    try {
      console.log('🔍 Rediscovering server...');
      const newUrl = await rediscoverServer();
      console.log('✅ Server rediscovered:', newUrl);
      
      // Test it
      const testResponse = await fetch(`${newUrl}/api/queue`, {
        method: 'HEAD',
        timeout: 3000
      });
      
      if (testResponse.ok) {
        console.log('✅ Rediscovered server works');
        this.reconnectAttempts = 0;
        this.consecutiveFailures = 0;
        this.lastServerCheck = true;
        this.isReconnecting = false;
        this.notifyReconnection(true, newUrl);
        return newUrl;
      }
      
    } catch (error) {
      console.error('❌ Rediscovery failed:', error.message);
      this.reconnectAttempts++;
      
      if (this.reconnectAttempts < this.maxReconnectAttempts) {
        const delay = Math.pow(3, this.reconnectAttempts) * 2000;
        console.log(`🔄 Retry in ${delay/1000}s...`);
        
        setTimeout(() => {
          this.isReconnecting = false;
          this.rediscoverServer();
        }, delay);
      } else {
        console.error('❌ Max attempts reached');
        this.isReconnecting = false;
        this.notifyReconnection(false, null);
      }
      
      throw error;
    }
  }

  notifyReconnection(success, serverUrl) {
    if (global.networkReconnectionCallback) {
      global.networkReconnectionCallback(success, serverUrl);
    }
  }

  async checkServerConnection() {
    console.log('🧪 Manual connection check...');
    
    const hasNetwork = await this.testNetworkConnectivity();
    if (!hasNetwork) {
      console.log('❌ No network');
      throw new Error('No internet connection');
    }
    
    this.consecutiveFailures = 0;
    this.reconnectAttempts = 0;
    return await this.rediscoverServer();
  }

  async forceCheck() {
    this.consecutiveFailures = 0;
    await this.checkServerConnectivity();
  }

  reset() {
    this.consecutiveFailures = 0;
    this.reconnectAttempts = 0;
    this.isReconnecting = false;
    this.lastServerCheck = null;
  }
}

export default new SimpleNetworkMonitor();
